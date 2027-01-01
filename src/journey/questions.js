// Evidence notation: primary signal, supporting signal, two contextual signals.
// Absence of a signal is missing evidence. Lower weights reflect tradeoffs.
const keys = 'caqlispurjgt',
  K = [...keys],
  traits =
    'courage|ambition|curiosity|loyalty|integrity|strategic thinking|compassion|independence|resilience|creativity|leadership|adaptability'.split(
      '|',
    );
const trait = (k) => traits[keys.indexOf(k)],
  houses = ['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff'];
const profiles = ['cigrlp', 'asutrg', 'qjusti', 'lprigt'],
  motives =
    'achievement principles knowledge relationships security autonomy recognition protection exploration control'.split(
      ' ',
    ),
  drives = ['ar', 'ic', 'qs', 'lp', 'sr', 'ut', 'ag', 'pc', 'jq', 'gs'];
const desc = [
  'taking the first risk',
  'setting a higher goal',
  'following a question',
  'keeping faith with people',
  'holding a fair line',
  'thinking several moves ahead',
  'noticing another person’s needs',
  'making your own call',
  'returning after a setback',
  'imagining a different solution',
  'giving a group direction',
  'changing course',
];
const action = (k) => desc[keys.indexOf(k)],
  rank = (xs, f) => [...xs].sort((a, b) => f(b) - f(a)),
  mean = (a) => a.reduce((s, x) => s + x, 0) / a.length,
  obj = (a, f) => Object.fromEntries([...a].map((k, i) => [k, f(k, i)]));
const follow = [
  [
    'u',
    'What makes working alone attractive when you have the choice?',
    'uicr I trust my judgment.',
    'squr Dependencies make plans fragile.',
    'jqut I enjoy finding my own solution.',
    'giru I feel accountable for every detail.',
  ],
  [
    'p',
    'When you offer help, what are you hoping to protect?',
    'plri A bond that took years to build.',
    'icpg Someone’s right to a fair chance.',
    'tpsa Their future options.',
    'uqjp Their freedom to choose.',
  ],
  [
    's',
    'What makes a plan worth the work?',
    'asgt It lets me take on a bigger challenge.',
    'slpr People can rely on me.',
    'qjts It shows me what I missed.',
    'ucir I can act without waiting for permission.',
  ],
  [
    'c',
    'What makes a risk feel worth taking?',
    'ipcl Someone else would pay for my silence.',
    'qjtu I might discover something unexpected.',
    'acgr A rare opportunity to move ahead.',
    'rlcu I need to know I can face it.',
  ],
  [
    'q',
    'When something catches your interest, what keeps you there?',
    'jqut The chance to make something new.',
    'rasq I want to master it.',
    'pgql I want to explain it to someone.',
    'iqcs I need to check a claim for myself.',
  ],
  [
    'l',
    'When do you feel most bound to a promise?',
    'icul When breaking it would change how I see myself.',
    'plrt When someone has built plans around it.',
    'gsla When trust makes the next step possible.',
    'rjtl When it keeps a shared dream alive.',
  ],
  [
    'a',
    'What would make success feel real to you?',
    'agct An invitation to lead.',
    'rqui Mastering something in private.',
    'lpga Seeing my people thrive.',
    'ujas Being free to choose my next project.',
  ],
  [
    'r',
    'What usually brings you back for another attempt?',
    'rgla People are counting on me.',
    'qstj I finally see what went wrong.',
    'ucra I want to prove myself wrong.',
    'ipta The reason I started still matters.',
  ],
];
function question(row, id, trigger) {
  const [category, text, context, ...options] = row;
  const answers = options.map((v, i) => {
    const code = v.slice(0, 4),
      evidence = obj(code, (_, n) => [1, 0.73, 0.46, 0.27][n]);
    return {
      id: i,
      text: v.slice(5),
      code,
      evidence,
      reliability: trigger ? 0.95 : 0.8 + 0.05 * (id % 3),
      motivations: drives.map((pair) => mean([...pair].map((k) => evidence[k] || 0))),
      followups: follow.filter((f) => code.slice(0, 2).includes(f[0])).map((f) => f[0]),
    };
  });
  return {
    id,
    text,
    category,
    context,
    answers,
    trigger,
    coverage: [...new Set(answers.flatMap((a) => [...a.code]))],
    priority: 1 + (id % 5) * 0.015,
  };
}
const bank =
  `The unexpected discovery|You find a folder of notes left behind by someone who once worked on a project you admire. What draws you in first?|You have a little time alone with it, and nobody will know what you chose to inspect.|qusi The odd inconsistencies. You want to work out what really happened.|acgi The decisions that changed the project's direction—and who had the nerve to make them.|lpiq The names of people involved. You wonder what their experience was like.|sqji The small overlooked details that might unlock a larger pattern.
A difficult room|A group you care about is stuck in an uncomfortable disagreement. What do you tend to do?|Everyone has a point, but the conversation is going nowhere.|qjti Ask a question that reframes the issue and makes the assumptions visible.|plgi Find the person being talked over and make sure their view is heard.|cigl Name the tension directly, even if the room goes quiet.|stlp Look for the practical arrangement that lets everyone move forward.
The unfinished map|You are given a map with one region deliberately left blank. Your first reaction is to…|There is no deadline and no reward for filling it in.|jqui Imagine what could be there, then look for evidence to test the possibilities.|sqia Wonder who benefits from keeping it blank.|ctuq Feel an urge to go there and see for yourself.|plgi Ask who might be affected by what gets added to the map.
The quiet promise|You made a promise months ago. Keeping it now would cost you a meaningful opportunity. What weighs most?|The other person may never find out if you let it go.|itqu Whether the promise still serves the reason it was made.|ilpr The fact that someone trusted your word.|acut Whether you would regret not taking the opportunity.|tsjl Whether you can honour the promise and still find another route.
The unfamiliar craft|You are suddenly competent at something new, but not exceptional. What keeps you practising?|There is no audience, deadline, or external pressure.|qujs The pleasure of understanding its hidden structure.|arsu The possibility of becoming remarkably good at it.|urci The satisfaction of proving to yourself you can do it.|rtli The calm rhythm of improving a little each day.
The line in the sand|A respected person makes a decision you believe is quietly unfair. Challenging it could complicate your life.|You are not the person most directly affected.|qisc Gather enough context to challenge the reasoning precisely.|icgl Speak up because letting it pass would feel like complicity.|stga Choose the moment and approach that gives your challenge the greatest chance of changing things.|plti Check privately with the affected person about what support they actually want.
A door opens|You are offered a place in a promising venture, but the destination is unclear. What would you want to know first?|The people seem capable, and the opportunity may not come twice.|qjat What you could learn and what questions the venture might answer.|agsu How much influence you would have over its direction.|crua What the hardest part will be—and whether you can meet it.|lpgs Who else is relying on this, and how the group will treat one another.
The borrowed spotlight|A piece of work succeeds, but the public praise lands mostly on you. What feels most natural?|The team contribution was real, though your role was visible.|ilqg Clarify the contributions so the account is accurate.|asgt Accept the moment, then use the attention to open a bigger door.|glic Redirect the praise immediately to the people who earned it.|plta Enjoy the recognition, but privately make sure the team knows you see them.
The uncertain signal|You notice a pattern that might be important, but the evidence is incomplete. What is your instinct?|Acting too early could create noise; waiting could mean missing something.|qrsu Keep investigating until you can distinguish signal from coincidence.|tsua Quietly position yourself so you can respond whichever way turns out.|ctjq Test it in the real world, even if the test is imperfect.|lqpi Compare notes with someone whose judgement you trust.
The scarce resource|You can give one limited resource—time, money, or influence—to one of four causes. Which consideration guides you?|All four causes are worthwhile, but you can only choose one.|ipgl Which cause is most neglected and deserves a fair chance.|asrt Which investment could create the greatest long-term change.|pcgr Which cause addresses the most urgent harm right now.|qsia Which effort has a thoughtful plan and can demonstrate what works.
The private failure|You make a mistake that nobody else has noticed yet. What is the hardest part for you?|You can probably fix it before it becomes visible.|qisu Not knowing exactly why your judgement failed.|asug Losing momentum or control over the outcome.|cgrt Knowing you hesitated when you should have acted.|plir The possibility that someone else may bear the cost.
The changing rules|Halfway through a long project, the rules change. Your response is to…|The old plan is no longer the best route, but people are attached to it.|tsgq Rebuild the plan around the new information.|jqat Work out what the change makes possible that was not possible before.|ucga Push ahead with a bold alternative rather than wait for permission.|pltg Help the group adjust without leaving anyone stranded.
The honest mirror|Someone who knows you well gives you criticism that stings. What makes you most likely to take it seriously?|Their delivery is imperfect, but there may be something useful underneath.|qiut They can explain the reasoning and point to a pattern you missed.|arsg They are perceptive enough to see what you are trying to become.|ciru They are willing to say it plainly instead of protecting your feelings.|lpti You know they care about you beyond this one disagreement.
The unclaimed credit|You could quietly take credit for a useful idea that was never formally attributed to anyone. What stops or permits you?|There is no clear record, and the person who first mentioned it is absent.|iqrl You want the story of how the idea developed to be accurate.|astg You consider whether claiming it would help you make the idea real.|ciug You would rather state what happened openly, even if it costs you.|lips You think about the trust that would be damaged if the truth surfaced.
The final choice|At the end of a demanding year, which outcome would feel most deeply satisfying?|Imagine that nobody else will ever know what you achieved.|qujt Seeing how much your understanding of the world has expanded.|uasr Knowing you shaped your own path instead of accepting the one handed to you.|crig Remembering the moment you did the difficult thing you once feared.|lprg Knowing the people beside you are stronger because you showed up.
The night ferry|The last ferry has room for three of your four friends. How do you decide who waits?|The inn is an hour back up the hill.|uclr Stay behind and walk back alone.|iglt Draw lots, including yourself.|spgt Compare tomorrow’s obligations first.|jtlp Ask about a second crossing in exchange for work.
The lost hour|A clock can return one hour of yesterday. Which hour do you claim?|Only you will remember both versions.|prli A conversation I rushed through.|jaqt A chance to try a different ending.|cugi The moment I kept quiet.|sqar The hour before an expensive mistake.
The understudy|Your lead singer loses their voice just before the curtain rises. What now?|The audience has already paid.|gtlp Give the understudy a shorter set.|cjua Turn it into a singalong.|isrp Offer refunds and an open rehearsal.|ltrs Rearrange the music around the rest of the cast.
Two signatures|You can co-sign a friend’s lease. What would help you decide?|Their last business folded.|qsui A look at their new budget.|plcr Knowing where they would go otherwise.|trsg A way to share the risk with others.|iuls A limit I could explain to my family.
The apprentice|A promising apprentice keeps breaking small rules. What would you change first?|They do their best work after hours.|ugac Give them a whole project to own.|qipt Learn which rules are getting in the way.|iglr Agree on one boundary and hold it.|jtsa Test a new timetable for everyone.
The sealed room|A door appears in the library only when you are alone. What do you take on your second visit?|You have one evening before term ends.|qjus A notebook and a mirror.|culr A rope tied outside.|lgpt A friend who can wait nearby.|stqa A clock and a plan of the building.
The orchard|Your town inherits an orchard. Which proposal earns your vote?|The first harvest is five years away.|rlpg A shared kitchen for lean winters.|asgt A small export business to fund repairs.|qjrt A living collection of rare varieties.|icup Open paths, even if some fruit disappears.
The old rivalry|A former rival asks you to coach them for a position you once wanted. What do you offer?|You are no longer eligible.|iprq The feedback I wish I had received.|asug A joint practice session with their contacts.|ulci A frank explanation of why I need distance.|jtpg A mock interview from the panel’s perspective.
A false memory|A portrait recounts a family story differently from everyone you know. Where do you start?|A relative wants it covered up.|lptq Ask the relative what hurts.|qsiu Date the clothes and setting.|cigp Invite everyone to listen together.|jrtu Record both versions for the next generation.
The storm watch|A storm may cut power to the valley. What do you do with the last daylight?|The forecast is uncertain.|sgtl Organise a relay between houses.|prlc Visit the furthest cottage.|qujs Test a hand-built weather vane.|rits Check the shelter line by line.
Open invitation|You arrive alone at a dinner where everyone seems close. What draws you in?|You know only the host.|tpgq Helping in the kitchen.|uaqj A stranger sketching at the window.|cgta Starting a game for the whole table.|lirp Waiting to catch up with the host.
The glass bridge|A glass bridge cracks under your team. What is your first instruction?|You can still reach either bank.|gscr Move one at a time in my footsteps.|pqtl Tell me who is struggling to move.|usqi Stop while I check the supports.|jctg Spread the weight with our packs.
One silver coin|Your first invention earns exactly one coin. Where does it go?|It took a year to build.|aqjs Towards a better prototype.|lrpi To the person who lent me tools.|urgi Into a frame above my desk.|tsap Into testing who else might buy one.
Changing hands|You must hand over a club you founded. What do you leave behind?|Your successor has very different ideas.|qirs A record of what failed and why.|tglu A clean slate and my phone number.|slga Introductions to our most useful allies.|pjlr A letter for each returning member.
The erased name|A memorial leaves out a controversial figure. What do you suggest?|You have space for one additional line.|icug Restore the name in public.|qjip Link to testimonies from both sides.|plts Ask surviving relatives to choose the words.|sgri Agree on criteria for every name first.
The quiet week|An entire week unexpectedly opens up. What would feel like time well spent?|Nobody needs to know how you use it.|ujqt Getting lost in an unfamiliar city.|rasi Finishing a qualification I paused.|lpgt Bringing old friends back together.|cqru Trying something I have long avoided.
The last seed|An extinct plant leaves one viable seed. Who should hold it?|You are the deciding vote.|sqri A laboratory with a reliable record.|ilpg The community that protected its habitat.|cajq A grower trying a daring new method.|tjgs A partnership between rival gardens.
The second draft|Your editor wants a safer ending. How do you respond?|This is your first chance to publish.|juit Keep the ending and rewrite the opening.|aqst Test readers’ reactions to both.|curi Risk a delay and defend the original.|lpjg Ask what promise the story made its readers.
The empty chair|A colleague repeatedly misses meetings but delivers excellent work. What matters most?|Others have started complaining.|iglr Whether everyone gets the same latitude.|psqt What makes the meetings difficult for them.|augs Whether the work advances our goal.|jtul Whether a written exchange could replace meetings.
The broken charm|Your protection charm fails during a demonstration. What comes first after everyone is safe?|An examiner is watching.|cirg Explain my mistake to the audience.|qusr Recreate the failure in private.|rtac Ask to demonstrate a simpler version.|pilt Check on the volunteer’s confidence.
Half a truth|Your friend wants you to keep a surprise move secret from their flatmate. What do you say?|The rent is due soon.|licp I can keep quiet until Friday.|igcu I won’t help hide a shared expense.|tpsg Let’s work out how to tell them together.|squr How much notice does the lease require?
The impossible lesson|A child asks you to explain infinity. What do you reach for?|You have five minutes.|jqtp Two mirrors and a candle.|rqis A sequence of numbers that never ends.|pgql Their own idea of forever.|cutj A walk where each step halves the distance.
The prize|A prize offers either public recognition or a year of private support. What settles it?|Both are worth the same amount.|agcs Who might listen once my name is known.|ujrq The freedom to make something strange.|slpr How long my team can stay together.|itua Which offer comes with fewer obligations.
The rescue list|Your archive is flooding. What do you carry out first?|You have time for one shelf.|lpri Letters entrusted to me.|aqsu The only copy of a breakthrough.|igpc Records people need to prove ownership.|jtqr Unlabelled boxes nobody has studied.
A borrowed day|You may live one day through another person’s senses. Whose do you choose?|Their thoughts remain private.|qpta Someone who experiences sound as colour.|plqi Someone I often misunderstand.|agqs A negotiator on the day of a deal.|crut A climber near the summit.
The narrow lead|Your team leads by one point. What do you tell them during the break?|Your opponents have just changed tactics.|rgls Trust what we rehearsed.|tqjs Try the formation they have never seen.|acgu Push for a decisive lead.|plgt Say what you need from each other.
The damaged gift|A handmade gift arrives in pieces. What do you send back?|The maker lives far away.|iplc An honest note and thanks for the work.|jrtu A picture of how I rebuilt it.|sgiq A claim form and evidence for the courier.|lpqt A request to hear how it was made.`
    .split('\n')
    .map((v, i) => question(v.split('|'), i));
follow.forEach(([k, q, ...a]) =>
  bank.push(
    question(['A closer look', q, 'Choose the reason that comes closest.', ...a], bank.length, k),
  ),
);
const secondary = {
  'Risk tolerance': 'ctu',
  'Competitive orientation': 'acu',
  'Need for recognition': 'ag',
  'Social orientation': 'lgp',
  'Trust orientation': 'lp',
  'Emotional openness': 'ptc',
  'Conflict tolerance': 'ciu',
  'Need for control': 'gs',
  'Long-term orientation': 'sr',
  'Self-reliance': 'ur',
  'Protective instinct': 'plc',
  'Intellectual confidence': 'qu',
};
const motiveFit = [
    [1, 7, 6],
    [0, 9, 5],
    [2, 8, 5],
    [3, 7, 4],
  ],
  pairs = [
    ['ci', 'gp'],
    ['as', 'at'],
    ['qu', 'jq'],
    ['lr', 'pi'],
  ];

export {
  houses,
  rank,
  profiles,
  keys,
  bank,
  trait,
  action,
  mean,
  obj,
  drives,
  secondary,
  motiveFit,
  pairs,
  motives,
  K,
};
