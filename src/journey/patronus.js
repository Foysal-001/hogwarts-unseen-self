import { mean, rank } from './questions.js';

const forest =
  `Which memory could warm an empty room?|A kitchen full of voices|An open road at dawn|A hand holding mine|Finishing a climb alone
A frightened friend stops on a dark path. What do you do?|Wait beside them|Walk ahead to check|Make them laugh|Find a quieter route
When bad news settles in, what helps first?|A familiar routine|A long conversation|A physical challenge|A sudden change of scene
Which sound tells you that you are safe?|An old clock ticking|Footsteps I recognise|Rain against glass|Laughter down the hall
After a loss, where do you put your energy?|Keeping a tradition alive|Protecting those left behind|Starting over elsewhere|Making sense of it alone
What kind of hope lasts for you?|Something I can practise daily|A shared promise|A chance encounter|A horizon I can reach
Someone threatens a place you love. How do you respond?|Stand at the entrance|Get everyone out together|Watch for an opening|Create a diversion
What would you want a child to remember about you?|I made ordinary days fun|I stayed through hard times|I let them explore|I showed them how to stand firm
Where do you feel strongest?|Moving at my own pace|In the middle of a team|Keeping watch in silence|Drawing a friend out of sadness
What would you save from a vanished home?|A family ritual|A view from the roof|A story that still makes me laugh|The key in my pocket
What do you need from someone close when you go quiet?|Space to think|A gentle invitation|A plan we can follow|An excuse to go outside
What helps you act when you are afraid?|Someone needs me|I see a way around it|I remember surviving worse|I can bring others with me
How do you greet a rare day without worry?|Gather everyone for a meal|Go wandering alone|Stay somewhere peaceful|Try a new sport with friends
What do you do when a familiar refuge changes?|Build another with friends|Keep one small ritual|Look for a better place|Learn to enjoy what replaced it`
    .split('\n')
    .map((x) => x.split('|'));
const signals = [
  '8237 2412 9378 3889',
  '9388 3866 8513 4263',
  '4399 8246 2828 3212',
  '4399 8568 1276 9213',
  '8399 9968 2521 1297',
  '5489 9469 4212 2847',
  '4998 9867 1275 5612',
  '9515 9399 3233 6878',
  '2636 9827 1489 8314',
  '9389 2254 8215 3589',
  '1295 8345 8769 4612',
  '9978 3442 4689 9825',
  '9337 2212 3298 9812',
  '8746 5399 2332 4213',
].map((x) => x.split(' '));
const animals =
    'Stag Doe Wolf Fox Otter Hare Eagle Raven Horse Lynx Dolphin Cat Bear Swan Owl Panther Badger Elephant'.split(
      ' ',
    ),
  targets =
    '6767 7357 7777 4543 8424 3334 2765 4355 6636 2376 8624 2353 5888 7676 3397 2856 5579 8589'.split(
      ' ',
    );
function guardian(rows) {
  const v = [0, 1, 2, 3].map((k) => mean(rows.map(([i, j]) => +signals[i][j][k])));
  const dist = (i) =>
    v.reduce(
      (s, x, k) =>
        s + (x - ([5.3, 4.5, 5, 6.05][k] + 0.48 * (targets[i][k] - [5, 5, 5, 6][k]))) ** 2,
      0,
    );
  const order = rank(animals.keys(), (i) => -dist(i)),
    id = order[0],
    runner = order[1];
  const separation = dist(runner) - dist(id);
  let next = null;
  if (rows.length < 6) next = rows.length;
  else if (rows.length === 6 && separation < 1.15) next = 6;
  else if (rows.length === 7 && separation < 0.72) next = 7;
  return { id, v, next, separation };
}

export { guardian, animals, forest };
