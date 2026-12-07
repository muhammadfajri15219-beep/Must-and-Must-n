import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { GoogleGenAI } from '@google/genai';
import {
  ACTIVITY_8_SIGNS,
  BUZZER_QUESTIONS,
  CLASSROOM_RULES,
  CONSOLIDATION_CCQS,
  EXTRA_TRAFFIC_SIGNS,
  GAP_FILL_ITEMS,
  GRANDMA_STORY,
  ROAD_DASH_SCENARIOS,
  TRASHKETBALL_QUESTIONS,
  WORD_SEARCH_TARGETS,
} from '../src/data/lessonData';

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

type AccentCode = 'us' | 'gb';

function hashText(text: string): string {
  return crypto.createHash('sha256').update(text.trim()).digest('hex').slice(0, 12);
}

function collectAllPhrases(): string[] {
  const raw: string[] = [
    "You must obey traffic rules. We mustn't speed.",
    'We must stop at red and wear helmets on our bikes.',
    "We must stop at red, and we mustn't speed.",
    ...CLASSROOM_RULES.map((r) => r.audioText),
    ...CLASSROOM_RULES.map((r) => r.mustRule),
    ...CLASSROOM_RULES.map((r) => r.mustntRule),
    'Great job! Your squad pledged to speak English, raise hands, and stay calm in class.',
    'To keep everyone safe on the road, there are rules that people must follow.',
    "We must stop at red. We must wear helmets on our bikes. We mustn't speed.",
    "I must stop at the red traffic light. We mustn't be late for class. You must buy a ticket.",
    GRANDMA_STORY.paragraphs.join(' '),
    ...TRASHKETBALL_QUESTIONS.map((q) => q.statement),
    ...BUZZER_QUESTIONS.map((q) => q.sentence),
    ...BUZZER_QUESTIONS.map((q) => q.correctedSentence),
    ...GAP_FILL_ITEMS.flatMap((g) => [`${g.before} must ${g.after}`, `${g.before} mustn't ${g.after}`]),
    ...ACTIVITY_8_SIGNS.map((s) => s.suggestedAnswer),
    ...ACTIVITY_8_SIGNS.flatMap((s) => s.starterOptions),
    ...EXTRA_TRAFFIC_SIGNS.map((s) => s.sampleSentence),
    ...WORD_SEARCH_TARGETS.map((w) => w.word),
    ...CONSOLIDATION_CCQS.map((q) => q.question),
    ...ROAD_DASH_SCENARIOS.map((s) => s.situation),
    ...ROAD_DASH_SCENARIOS.map((s) => s.correctSentence),
  ];

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const item of raw) {
    const clean = item.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      unique.push(clean);
    }
  }
  return unique;
}

function isMultiSentence(text: string): boolean {
  const stripped = text.replace(/km\/h/gi, 'kmh').trim();
  const matches = stripped.match(/[.!?]+(?=\s|$)/g);
  return (matches?.length ?? 0) > 1 || stripped.length > 130;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function writeTempWavFromPayload(buf: Buffer, mimeType: string, wavPath: string): void {
  if (mimeType.toLowerCase().includes('l16') || mimeType.toLowerCase().includes('pcm')) {
    const ff = spawnSync(
      'ffmpeg',
      ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', 'pipe:0', wavPath],
      { input: buf }
    );
    if (ff.status !== 0) throw new Error(`PCM->WAV failed: ${ff.stderr?.toString()}`);
  } else {
    fs.writeFileSync(wavPath, buf);
  }
}

function getWavDuration(wavPath: string): number {
  const probe = spawnSync('ffmpeg', ['-i', wavPath], { encoding: 'utf8' });
  const m = probe.stderr.match(/Duration:\s+(\d+):(\d+):([\d.]+)/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

function detectSegments(wavPath: string, expectedCount: number): Array<[number, number]> | null {
  const duration = getWavDuration(wavPath);
  if (duration <= 0) return null;

  for (const minDur of [0.68, 0.72, 0.62, 0.78, 0.56, 0.48, 0.40, 0.34, 0.28]) {
    const det = spawnSync(
      'ffmpeg',
      ['-i', wavPath, '-af', `silencedetect=noise=-32dB:d=${minDur}`, '-f', 'null', '-'],
      { encoding: 'utf8' }
    );

    const silences: Array<{ start: number; end: number }> = [];
    let curStart: number | null = null;
    for (const line of det.stderr.split('\n')) {
      const s = line.match(/silence_start:\s*([\d.]+)/);
      if (s) curStart = Number(s[1]);
      const e = line.match(/silence_end:\s*([\d.]+)/);
      if (e && curStart !== null) {
        const endVal = Number(e[1]);
        if (curStart > 0.2 && endVal < duration - 0.1) {
          silences.push({ start: curStart, end: endVal });
        }
        curStart = null;
      }
    }

    if (silences.length === expectedCount - 1) {
      const segments: Array<[number, number]> = [];
      let segStart = 0;
      for (const sil of silences) {
        segments.push([Math.max(0, segStart - 0.04), sil.start + 0.06]);
        segStart = sil.end;
      }
      segments.push([Math.max(0, segStart - 0.04), duration]);
      return segments;
    }
  }
  return null;
}

function wavFileToMp3(wavPath: string, outFile: string, startSec?: number, endSec?: number): void {
  const args = ['-y', '-loglevel', 'error', '-i', wavPath];
  if (typeof startSec === 'number' && typeof endSec === 'number') {
    args.push('-ss', startSec.toFixed(3), '-to', endSec.toFixed(3));
  }
  args.push('-codec:a', 'libmp3lame', '-b:a', '64k', outFile);
  const ff = spawnSync('ffmpeg', args);
  if (ff.status !== 0) {
    throw new Error(`ffmpeg failed: ${ff.stderr?.toString()}`);
  }
}

async function call25Tts(promptText: string, accent: AccentCode): Promise<{ buf: Buffer; mimeType: string }> {
  const voiceName = accent === 'us' ? 'Kore' : 'Zephyr';

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await ttsAi.models.generateContent({
        model: 'gemini-2.5-flash-preview-tts',
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!part?.data) throw new Error('Empty audio payload');
      return { buf: Buffer.from(part.data, 'base64'), mimeType: part.mimeType ?? 'audio/L16' };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('per day') || msg.includes('17h')) {
        throw new Error('DAILY_QUOTA_REACHED');
      }
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        const retryMatch = msg.match(/retry in ([\d.]+)s/i);
        const waitSec = retryMatch ? Math.ceil(Number(retryMatch[1])) + 2 : 25;
        console.log(`RPM pause (${waitSec}s)...`);
        await sleep(waitSec * 1000);
        continue;
      }
      if (attempt < 3) {
        await sleep(1500 * attempt);
        continue;
      }
      throw err;
    }
  }
  throw new Error('Exceeded retries');
}

async function generateBatch(
  items: Array<{ text: string; outFile: string }>,
  accent: AccentCode
): Promise<void> {
  const pending = items.filter((i) => !fs.existsSync(i.outFile) || fs.statSync(i.outFile).size <= 500);
  if (pending.length === 0) return;

  const accentAdj = accent === 'us' ? 'American English' : 'British English';

  if (pending.length === 1) {
    const promptText = `Speak warmly, naturally, and expressively like a friendly ${accentAdj} ESL teacher:\n${pending[0].text}`;
    const { buf, mimeType } = await call25Tts(promptText, accent);
    const tmpWav = `/tmp/tts_single_${accent}_${Date.now()}.wav`;
    writeTempWavFromPayload(buf, mimeType, tmpWav);
    wavFileToMp3(tmpWav, pending[0].outFile);
    fs.unlinkSync(tmpWav);
    return;
  }

  const linesJoined = pending.map((p) => p.text).join('\n...\n...\n');
  const promptText = `Read each sentence warmly and naturally like a friendly ${accentAdj} ESL teacher. Pause silently for two seconds at each "..." divider, and never pause long inside a sentence:\n\n${linesJoined}`;

  const { buf, mimeType } = await call25Tts(promptText, accent);
  const tmpWav = `/tmp/tts_batch_${accent}_${Date.now()}.wav`;
  writeTempWavFromPayload(buf, mimeType, tmpWav);

  const segments = detectSegments(tmpWav, pending.length);
  if (!segments) {
    fs.unlinkSync(tmpWav);
    console.log(`Split mismatch for ${pending.length} (${accent}), halving...`);
    const mid = Math.ceil(pending.length / 2);
    await generateBatch(pending.slice(0, mid), accent);
    await generateBatch(pending.slice(mid), accent);
    return;
  }

  pending.forEach((item, idx) => {
    const [start, end] = segments[idx];
    wavFileToMp3(tmpWav, item.outFile, start, end);
  });
  fs.unlinkSync(tmpWav);
}

function writeVerifiedManifest(phrases: string[], usDir: string, gbDir: string): void {
  const usMap: Record<string, string> = {};
  const gbMap: Record<string, string> = {};
  let usVerified = 0;
  let gbVerified = 0;

  for (const text of phrases) {
    const id = hashText(text);
    const usExists = fs.existsSync(path.join(usDir, `${id}.mp3`)) && fs.statSync(path.join(usDir, `${id}.mp3`)).size > 500;
    const gbExists = fs.existsSync(path.join(gbDir, `${id}.mp3`)) && fs.statSync(path.join(gbDir, `${id}.mp3`)).size > 500;

    if (usExists) {
      usMap[text] = `/audio/us/${id}.mp3`;
      usVerified++;
    } else if (gbExists) {
      usMap[text] = `/audio/gb/${id}.mp3`;
    }

    if (gbExists) {
      gbMap[text] = `/audio/gb/${id}.mp3`;
      gbVerified++;
    } else if (usExists) {
      gbMap[text] = `/audio/us/${id}.mp3`;
    }
  }

  const manifestPath = path.resolve(process.cwd(), 'src/data/audioManifest.ts');
  fs.writeFileSync(
    manifestPath,
    `// Auto-generated static neural TTS audio manifest for Vercel CDN & offline playback
export const AUDIO_MANIFEST: {
  'en-US': Record<string, string>;
  'en-GB': Record<string, string>;
} = ${JSON.stringify({ 'en-US': usMap, 'en-GB': gbMap }, null, 2)};
`,
    'utf8'
  );
  console.log(`Manifest updated: ${usVerified}/${phrases.length} US verified, ${gbVerified}/${phrases.length} UK verified (0 broken URLs).`);
}

async function main() {
  const phrases = collectAllPhrases();
  const usDir = path.resolve(process.cwd(), 'public/audio/us');
  const gbDir = path.resolve(process.cwd(), 'public/audio/gb');
  fs.mkdirSync(usDir, { recursive: true });
  fs.mkdirSync(gbDir, { recursive: true });

  const singleItems: string[] = [];
  const multiItems: string[] = [];
  for (const p of phrases) {
    if (isMultiSentence(p)) multiItems.push(p);
    else singleItems.push(p);
  }

  const jobs: Array<{ items: Array<{ text: string; outFile: string }>; accent: AccentCode }> = [];
  const BATCH_SIZE = 15;

  for (const accent of ['us', 'gb'] as AccentCode[]) {
    const dir = accent === 'us' ? usDir : gbDir;
    const pendingSingle = singleItems
      .map((text) => ({ text, outFile: path.join(dir, `${hashText(text)}.mp3`) }))
      .filter((i) => !fs.existsSync(i.outFile) || fs.statSync(i.outFile).size <= 500);

    for (let i = 0; i < pendingSingle.length; i += BATCH_SIZE) {
      jobs.push({ accent, items: pendingSingle.slice(i, i + BATCH_SIZE) });
    }

    const pendingMulti = multiItems
      .map((text) => ({ text, outFile: path.join(dir, `${hashText(text)}.mp3`) }))
      .filter((i) => !fs.existsSync(i.outFile) || fs.statSync(i.outFile).size <= 500);

    for (const item of pendingMulti) {
      jobs.push({ accent, items: [item] });
    }
  }

  console.log(`Pending jobs: ${jobs.length}`);
  try {
    for (let i = 0; i < jobs.length; i++) {
      const job = jobs[i];
      console.log(`[${i + 1}/${jobs.length}] (${job.accent}) ${job.items.length} clip(s) via gemini-2.5-flash-preview-tts...`);
      await generateBatch(job.items, job.accent);
      writeVerifiedManifest(phrases, usDir, gbDir);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.log(`Stopped early cleanly: ${msg}`);
  }

  writeVerifiedManifest(phrases, usDir, gbDir);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
