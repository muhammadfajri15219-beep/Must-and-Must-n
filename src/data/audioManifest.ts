// Vite-bundled static neural TTS audio manifest (emitted directly into dist/assets/ for Vercel CDN)
const bundledAudio = import.meta.glob('../assets/audio/**/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function clip(accent: 'us' | 'gb', hash: string): string {
  const target = `../assets/audio/${accent}/${hash}.mp3`;
  const fallback = `../assets/audio/us/${hash}.mp3`;
  return bundledAudio[target] ?? bundledAudio[fallback] ?? '';
}

const PHRASE_HASHES: Record<string, string> = {
  "You must obey traffic rules. We mustn't speed.": '12fa3af67fb3',
  'We must stop at red and wear helmets on our bikes.': '153d7bd07793',
  "We must stop at red, and we mustn't speed.": '613c4ca06d9f',
  "Rule one: Speak full English. We must speak English all the time in class, and we mustn't use other languages during English activities.": '87a92c4ccd00',
  "Rule two: Raise your hand. You must raise your hand when you want to answer a question, and we mustn't shout out answers.": '521869e674ff',
  "Rule three: Stay calm and quiet. We must stay calm and quiet while inside the classroom, and we mustn't disturb our classmates.": '1c44a199c2c9',
  'We must speak English all the time in class.': '57e7d98f3ca3',
  'You must raise your hand when you want to answer a question.': '31fea08e72f6',
  'We must stay calm and quiet while inside the classroom.': 'c31f40c3788f',
  "We mustn't use other languages during English activities.": 'e745fe1f8b37',
  "We mustn't shout out answers without raising our hand.": '2957c6bf8639',
  "We mustn't run, shout, or disturb our classmates.": '3b7e963f7ec5',
  'Great job! Your squad pledged to speak English, raise hands, and stay calm in class.': '33fa7b363c7c',
  'To keep everyone safe on the road, there are rules that people must follow.': 'b47a28352b37',
  "We must stop at red. We must wear helmets on our bikes. We mustn't speed.": '9bc0bee0228e',
  "I must stop at the red traffic light. We mustn't be late for class. You must buy a ticket.": '22550f535f50',
  "After the incident, their grandma became more aware of her grandchildren. So, grandma told them some rules they needed to obey if they were on a trip. First, they must be careful and expect the unexpected. Also, they must stay together, whatever happens. Second, they must be aware of their surroundings by looking for familiar landmarks, like tall trees or colourful signs. Third, they mustn't talk to strangers and always be careful with strangers. The last one is that they must trust their instincts, if something doesn't feel right, they need to leave or reach out for help.": 'bfdb1b476700',
  'Grandma became more aware of her grandchildren.': 'a989e97c3b95',
  'Grandma told them to obey 5 rules.': 'ca569d8a11b2',
  "It's OK to be careless.": 'd69cdf34057b',
  'They can talk to any strangers and trust them.': '78d5639c16ff',
  "If something doesn't feel right, they need to ask for help.": '609aa7c23245',
  'You must follow the speed limit and drived safely.': '5f8d2b5cb97d',
  "We mustn't rode our bikes on the sidewalk.": '0d7be16221c0',
  "We mustn't to ignore the stop sign.": '1728bda28493',
  "You mustn't use your phone while crossing the road.": 'ff3357567b82',
  'We must wear helmets.': '93e3edfd5a83',
  'You must follow the speed limit and drive safely.': 'dd237b109b6c',
  "We mustn't ride our bikes on the sidewalk.": '52aaed30c909',
  "We mustn't ignore the stop sign.": 'ed5b585f4d12',
  'We must cross the road without looking both ways.': 'ae8407c5ff84',
  "We mustn't cross the road without looking both ways.": 'c647dd874b29',
  'You must stop at the red traffic light.': 'b86d033bb442',
  "You mustn't stop at the red traffic light.": '021a4162fad6',
  "We must play near the road, it's not safe.": 'c93982d71865',
  "We mustn't play near the road, it's not safe.": '269328d8d989',
  'You must wait for the pedestrian signal before crossing the street.': '055f2d41b3d3',
  "You mustn't wait for the pedestrian signal before crossing the street.": '932c3de09cae',
  'We must run across the crosswalk.': '4f4099b38cc7',
  "We mustn't run across the crosswalk.": '944b970ad9b1',
  'We must slow down and be careful because there are kids.': '6094b493707b',
  'We must stop completely at the sign.': '3a1b0f55f0c1',
  "We mustn't enter or cross this road.": '8d137b61feec',
  'We must be careful and watch for hazards ahead.': '61ff1d32c851',
  "We mustn't park here.": '9249d800f602',
  'We must slow down because there are kids.': '36d9e11f8f7d',
  'We must be careful near the school zone.': '8efeadddec18',
  "We mustn't speed when kids are crossing.": '41ccfef4e160',
  'We must stop at the stop sign.': '303cd33f2b4c',
  "We mustn't go straight without stopping.": 'bebabf8d1a80',
  "We mustn't enter this street.": 'f538107571e3',
  'We must be careful on this road.': 'bea312ab33d4',
  'We must watch out for danger ahead.': 'b75695620c01',
  "We mustn't drive carelessly.": 'c11461de432d',
  "We mustn't park our car here.": '4a451a543a14',
  "We mustn't leave our vehicle in this zone.": 'dc7cacf53159',
  'We must park in a legal parking space.': '2ca53a9a549c',
  'Drivers must follow the 30 km/h speed limit.': '0c6973854737',
  "You mustn't make a U-turn at this intersection.": 'b6456eb4d5fa',
  'Cyclists and riders must wear a helmet.': 'c9d335933cf5',
  'You must look both ways before crossing the crosswalk.': '0ba94dca191c',
  "Drivers mustn't honk near hospitals or schools.": 'bfb2578a11d0',
  'You must give way to oncoming vehicles.': '84ac5398da56',
  SIGNS: '2c1bfe134e57',
  RED: '65cbe1e19791',
  YELLOW: '975b2258fece',
  DRIVE: '42c4342ed5fd',
  TRAFFIC: '20463940d39b',
  STREET: '1255cd351cd9',
  GREEN: 'cd9fcbf0c0b4',
  '“You must obey the rules when you are in this class.” Does must here mean we need to always, sometimes, or never obey the rules?': 'd8f399aa8336',
  'Is this sentence correct? “Maria mustn’t to shout in the class.”': 'cde90358937a',
  'Which sentence correctly states a prohibition on the road?': 'adf05ba73d82',
  'If you want to express a mandatory safety rule, which modal verb should you choose?': '04e04b4833ff',
  'You reach a red STOP sign at a busy intersection.': 'f794680a674c',
  'There is a red Do Not Enter sign on a one-way street.': '4c9ada077166',
  'You are about to ride your bike to school.': 'f8f320cc2e27',
  'You see the yellow Children Crossing sign near a school.': 'e6be4760666e',
  'You missed a turn and see a No U-Turn sign.': '10b3626d54d2',
  'The sign says 30 km/h max, and cars are driving 70 km/h.': 'fb76a4d7f426',
  'You must stop completely.': 'd10f03758ee4',
  "We mustn't enter this road.": '903854e964b7',
  'We must wear a helmet.': '1920aafe2afe',
  'Drivers must slow down carefully.': 'f1af6493a576',
  "You mustn't make a U-turn here.": '91748ea6c3c9',
  "Drivers mustn't speed past 30.": 'c2dce2829ef9',
};

const usMap: Record<string, string> = {};
const gbMap: Record<string, string> = {};

for (const [phrase, hash] of Object.entries(PHRASE_HASHES)) {
  const usUrl = clip('us', hash);
  const gbUrl = clip('gb', hash);
  if (usUrl) usMap[phrase] = usUrl;
  if (gbUrl) gbMap[phrase] = gbUrl;
}

export const AUDIO_MANIFEST: {
  'en-US': Record<string, string>;
  'en-GB': Record<string, string>;
} = {
  'en-US': usMap,
  'en-GB': gbMap,
};
