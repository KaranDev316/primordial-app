// ===================== THE STORY IN EIGHT CHAPTERS =====================
// Words and picture names only, no logic. To add a picture: put the file in assets/images/,
// add its name and alt text to PICS, and add the name to sw.js so it is saved for offline play.

// Who can talk. face: the portrait. model: the 3D version. color: the name in the speech bubble.
const CAST = {
  pip: {
    name: 'Pip',
    face: 'cast_pip',
    model: 'pip',
    color: '#4fd6e0',
    about: 'Curious. Always asks the question you were about to ask. The name is handed down.',
  },
  murmur: {
    name: 'Murmur',
    face: 'cast_murmur',
    model: 'murmur',
    color: '#b9e6ea',
    about: 'The gossip. Knows everything first and gets half of it wrong.',
  },
  dot: {
    name: 'Dot',
    face: 'cast_twins',
    model: 'twins',
    color: '#7fe0c0',
    about: "Dash's twin, freshly divided. Copied without a single mistake, and proud of it.",
  },
  dash: {
    name: 'Dash',
    face: 'cast_twins',
    model: 'twins',
    color: '#ffc27a',
    about: "Dot's twin. The one with the copying mistake.",
  },
  grudge: {
    name: 'Grudge',
    face: 'cast_grudge',
    model: 'grudge',
    color: '#8db8d6',
    about: 'Old and scarred. Survived a virus and never stops mentioning it.',
  },
  ember: {
    name: 'Ember',
    face: 'cast_ember',
    model: 'ember',
    color: '#ff9a4d',
    about: 'The orange neighbor from another family. Generous with genes, short on patience.',
  },
  six: {
    name: 'Six',
    face: 'cast_six',
    model: 'six',
    color: '#c3adff',
    about: 'The phage. Six legs, no lines. It never speaks.',
  },
  mo: {
    name: 'Mo',
    face: 'cast_mo',
    model: 'mo',
    color: '#c79bff',
    about: 'A giant with a lot of room inside and not much energy.',
  },
  gulp: {
    name: 'Gulp',
    face: 'cast_gulp',
    model: 'gulp',
    color: '#ff7d8c',
    about: 'The hunter. One soft, giant cell that swallows other cells whole. It never speaks.',
  },
  sprig: {
    name: 'Sprig',
    face: 'cast_sprig',
    model: 'sprig',
    color: '#9be07a',
    about: 'One of the first plants on land. No leaves yet, and very little patience with the sun.',
  },
  bot: {
    name: 'Dr. Phage-Bot',
    face: 'cast_bot',
    color: '#c3adff',
    about: 'Your lab partner. A machine, so the two lenses are allowed.',
  },
};

// Every painted picture the game has: name, then what a person who can't see it should hear.
// The game asks for chN_world, chN_open, chN_gossip, chN_danger, chN_win, chN_loss and chN_next (N is 1 to 8),
// event_<twist>, gene_<gene>_a and _b, you_1 to you_4, map, daily and first_day.
// A name that is not listed here is simply not shown: the 3D world takes its place.
const PICS = {
  cast_pip:
    'Pip: a small, oval, see-through teal cell with one bright golden spark inside and a few short hairs.',
  cast_murmur:
    'Murmur: a large, round, pearly cell covered in long, waving hairs, with a cloud of tiny glowing dots around it.',
  cast_twins:
    'Dot and Dash: two mint-green cells, still joined at a narrow waist. The right one has an amber band inside.',
  cast_grudge:
    'Grudge: a dark blue-green cell with a thick, wrinkled skin, pale scars and a short row of violet beads inside.',
  cast_ember:
    'Ember: a rod-shaped, glowing orange cell with a ridged surface and a small bright ring of DNA inside.',
  cast_six:
    'Six: a phage with a six-sided, see-through head full of violet DNA, a ringed tail and six thin, jointed legs.',
  cast_mo:
    'Mo: a giant, see-through violet cell with soft, folded edges and a lot of empty space inside.',
  cast_gulp:
    'Gulp: a giant, dark red cell. The folds at its front are starting to open, with round shapes behind them.',
  cast_sprig:
    'Sprig: a small green plant on wet rock, with thin forking stems, round tips, root-like hairs and no leaves.',
  cast_bot:
    'Dr. Phage-Bot: a small lab robot shaped like a phage, with two round lenses in its head and six thin legs.',
  ch1_world:
    'A sunlit sea floor with pale sand and dark rocks. Light falls through clear blue water.',
  ch1_open:
    'Pale, see-through cells drift through tiny golden crumbs in a sunlit sea, over bare rock and sand.',
  ch1_danger: 'The same cells in dimmer, colder water. A single golden crumb is left.',
  ch1_win:
    'The same sea, bright again. Several cells glow golden from inside, and Pip is dividing in two.',
  ch1_gossip:
    'Hairy Murmur sends a cloud of tiny glowing dots toward small Pip, the twins and scarred old Grudge.',
  ch1_loss: 'Dark, still water. The cells are dull, empty skins. Only Pip still has a faint spark.',
  ch1_next:
    'Pip and a few other cells sink through dark water toward a red glow between black rocks.',
  ch2_world: 'A dark sea floor with tall black chimneys, glowing cracks and hot, smoking water.',
  ch2_open:
    'Teal cells drift on the left. On the right, close to two smoking chimneys, orange cells hang calmly in the heat.',
  ch2_gossip:
    'Hairy Murmur sends glowing dots toward Pip and old Grudge. Orange Ember hangs close by, in front of a chimney.',
  ch2_danger:
    'The chimneys blast out black smoke and heat. The teal cells buckle and shed scraps of skin. Ember is unharmed.',
  ch2_win:
    'Thin tubes link the orange cells to the teal ones. Points of light travel through them, and the teal cells glow.',
  ch2_loss:
    'Pale teal cells lie cooked and stiff on the dark sea floor. The orange cells by the glowing chimneys are unharmed.',
  ch2_next:
    'Pip and a few pale cells rise from the dark toward pale light and round, layered stones in shallow water.',
  ch3_world: 'A calm, green, shallow sea with round, layered stone mounds on pale, rippled sand.',
  ch3_open:
    'Dot and Dash, still joined, float over layered stone mounds. Pale specks drift around them, always in pairs.',
  ch3_win:
    'Dot and Dash glow green inside and are full of small bright green specks. The cells around them glow too.',
};

// lines: the gossip, one after the other. rumor: what the cells believe. link: how the lab test checks it.
// verdict and truth: what the player finds out. next: the cliffhanger.
// chat: what a cell says during the game. Eight occasions, three lines each, nine words at most.
//   gene: a new gene appeared. broke: a copy went wrong. virus: phages struck. close: many died.
//   got: a gene was passed on. calm: nothing special. shelter: resting. event: a twist.
const CHAPTERS = [
  {
    key: 'soup',
    sub: 'The last meal',
    cast: ['murmur', 'pip', 'twins', 'grudge'],
    lines: [
      [
        'murmur',
        "Don't panic, but the food is running out. I heard it from a cell who heard it from a bubble.",
      ],
      ['dot', 'If we get hungry enough...'],
      ['dash', "...we'll grow what we need. Right?"],
      ['grudge', "I've been hungry for ages. All I grew was tired."],
    ],
    rumor: 'If we need a gene badly enough, we will get it.',
    link: 'Do changes come because they are needed, or by chance beforehand? Bacteria and phages can settle that.',
    verdict: 'Not true.',
    truth: 'New genes begin as random copying mistakes. Needing one does not make it appear.',
    next: ['murmur', 'Did anyone else feel that? The floor is getting warm.'],
    chat: {
      gene: [
        "I copied something twice. Now I'm not hungry.",
        'Is it normal to make your own lunch?',
        'Nobody ordered this gene. It just happened.',
      ],
      broke: [
        'My copy came out wrong. Everything feels sideways.',
        "I skipped a letter. I'm sure it's fine.",
        'Some mistakes are just mistakes.',
      ],
      virus: [
        'Something with six legs landed on Dot.',
        'Do not open the door. It is not food.',
        'Grudge was right about the six-legged things. Ugh.',
      ],
      close: [
        'It got very quiet around here.',
        'There used to be more of us.',
        'I found the last crumb. Sorry, everyone.',
      ],
      got: [
        'Loose DNA! Finders keepers.',
        'I borrowed a working copy. Much better.',
        "This piece isn't mine, but it fits.",
      ],
      calm: [
        'Has anyone else counted the crumbs?',
        'I divided. Now I have to share.',
        'Being one cell is a lot of work.',
      ],
      shelter: [
        'Wake me when there is food.',
        "I'm not lazy. I'm saving energy.",
        'Nobody move. Moving makes you hungry.',
      ],
      event: [
        'Well, that was not on the schedule.',
        'Did the ocean just do that?',
        "I'd like the old ocean back, please.",
      ],
    },
  },
  {
    key: 'swap',
    sub: 'Hot gossip',
    cast: ['murmur', 'pip', 'ember', 'grudge'],
    lines: [
      ['murmur', "The orange ones by the chimneys aren't even sweating. I'm just saying."],
      ['pip', 'Could we ask them how?'],
      ['grudge', "You get your genes from your parent. That's how it's done."],
      ['ember', "Or you hold still, and I'll pass you a copy."],
    ],
    rumor: 'Genes only come from your parent.',
    link: 'Put two different phages into one bacterium and look at the offspring. Who are their parents?',
    verdict: 'Not true.',
    truth: 'Microbes also pass genes to their neighbors, sideways.',
    next: [
      'murmur',
      "Good news, we didn't boil. Bad news, I feel thin. Is anyone else feeling thin?",
    ],
    chat: {
      gene: [
        'I made a heat shield. By accident. Obviously.',
        'What are the odds? No, really, tiny.',
        'Suddenly this is a lovely temperature.',
      ],
      broke: [
        'My proteins are coming out as knots.',
        'I copied that in a hurry. It shows.',
        'Something in me folded the wrong way.',
      ],
      virus: [
        'Hot water and phages. What a neighborhood.',
        'It only wanted to use my copy machine.',
        'I said no visitors.',
      ],
      close: [
        'The ones by the chimney stopped answering.',
        "That's what happens to eggs, too.",
        'Too hot. Far too hot for them.',
      ],
      got: [
        'An orange neighbor gave me a gene. Free!',
        'So we can just... pass these around?',
        'My parent never told me about this.',
      ],
      calm: [
        'Is it me, or is the floor humming?',
        'The orange ones look so relaxed.',
        "Don't lean on the chimney.",
      ],
      shelter: [
        'I found a cooler crack. No, find your own.',
        "Sit still. Sweating isn't an option for us.",
        'We wait. The chimney waits longer.',
      ],
      event: [
        "As if boiling wasn't enough.",
        "I'll never complain about lukewarm water again.",
        'Everybody hold on to something cold.',
      ],
    },
  },
  {
    key: 'nitro',
    sub: 'Half a miracle',
    cast: ['twins', 'murmur', 'pip'],
    lines: [
      ['murmur', "There's nitrogen all around us, and nobody can open it. Nobody!"],
      ['dash', 'I made half a tool by accident.'],
      ['dot', 'Half a tool is no tool. Throw it out.'],
      ['pip', "Keep it. Let's see what the next mistake does to it."],
    ],
    rumor: 'Half a gene is useless.',
    link: 'A phage can only use a new door after several small changes. Do the early ones matter?',
    verdict: 'Not true.',
    truth: 'Big new abilities often arrive in steps. An early step can set the stage for the next.',
    next: [
      'murmur',
      'Something green moved in upstairs. It lives on light and leaves bubbles everywhere.',
    ],
    chat: {
      gene: [
        'Half a tool today. Maybe more tomorrow.',
        'I have a part. I have no manual.',
        'It does something! I think.',
      ],
      broke: [
        'I had half a tool. Now, a quarter.',
        'That mistake went the wrong way.',
        'Not every step goes up.',
      ],
      virus: [
        'It took my nitrogen AND my dignity.',
        'Phages need nitrogen too, it turns out.',
        'Six legs. I counted. Then I swam.',
      ],
      close: [
        'You need nitrogen to build anything. Even us.',
        'They ran out of bricks.',
        "I can see through Murmur. That's new.",
      ],
      got: [
        'You had a spare? You are the best.',
        'This half goes with that half!',
        'A copy for you, a copy for you.',
      ],
      calm: [
        'Nitrogen, nitrogen everywhere, and not a bite.',
        'Those pairs never let go of each other.',
        'I like the layered stones. Good neighbors.',
      ],
      shelter: [
        'Build nothing. Spend nothing. Think of nitrogen.',
        'If I hold still, I need less.',
        'Resting is a kind of saving.',
      ],
      event: [
        'Half a miracle, and now this.',
        'Did that land on my half tool?',
        'Everyone still have their bits?',
      ],
    },
  },
  {
    key: 'oxygen',
    sub: 'The green neighbors',
    cast: ['grudge', 'murmur', 'twins', 'ember', 'pip'],
    lines: [
      ['murmur', 'Have you seen what the green ones do? They just let it out. Into the water!'],
      ['grudge', "Bubbles. I've survived worse than bubbles."],
      ['dot', 'My edge is rusting. Dash, is my edge rusting?'],
      ['ember', "Hiding helps today. It won't help on the last day."],
    ],
    rumor: 'Keep still, and it will pass.',
    link: 'Some phages hide inside a cell and wait. When is waiting smart, and when is it not?',
    verdict: 'True for a while, then not.',
    truth: 'The oxygen stayed. Cells had to cope with it or live where there was none.',
    next: ['pip', 'Why did it just get dark? There are no clouds down here.'],
    chat: {
      gene: [
        'I made armor. It fizzes a little.',
        'The bubbles just bounce off now.',
        'Look at me! Not rusting!',
      ],
      broke: [
        'A bubble went right through my notes.',
        'My DNA has a burn mark.',
        'I think I rusted on the inside.',
      ],
      virus: [
        'Poison air and phages. Pick one, please.',
        'It had six legs and no manners.',
        "I've survived worse. Barely.",
      ],
      close: [
        'The wave took everyone on that side.',
        'They turned brown and stopped talking.',
        'That was only a wave. More will come.',
      ],
      got: [
        'Ember gave me armor. I take it all back.',
        'Orange looks good on me.',
        'Pass it on before the next wave!',
      ],
      calm: [
        'The green ones never say sorry.',
        'When did the water turn orange?',
        'Between waves is my favorite time.',
      ],
      shelter: [
        'Down in the mud. No bubbles here.',
        'Tell me when it is over.',
        "Hiding works. Until it doesn't.",
      ],
      event: [
        'And we thought the bubbles were bad.',
        'The sea is full of surprises today.',
        'Was that oxygen? Please say no.',
      ],
    },
  },
  {
    key: 'merger',
    sub: 'Moving in',
    cast: ['pip', 'mo', 'murmur', 'grudge'],
    lines: [
      ['murmur', 'Three of our cousins went inside that giant. None came out.'],
      ['grudge', 'Eaten. I told them.'],
      ['pip', 'Then why is it glowing?'],
      ['mo', "I can't burn this air. They can. Nobody got eaten."],
    ],
    rumor: 'The giants eat everyone who goes in.',
    link: 'Some phages go into a cell and are never seen again. Are they gone?',
    verdict: 'Not true.',
    truth: 'One guest stayed and became the power station in your own cells.',
    next: ['grudge', 'Go, then. Somebody has to stay outside.'],
    chat: {
      gene: [
        'I can share power now. Any takers?',
        'I have energy left over. That is new.',
        'Hello, giant! Want a battery?',
      ],
      broke: [
        'My power line has a kink.',
        'Not the best day to be a battery.',
        'I leak. Slightly. Everywhere.',
      ],
      virus: [
        'That one also went in uninvited.',
        'Six legs is not a houseguest.',
        'Careful who you let inside.',
      ],
      close: [
        'A giant went gray and sank.',
        'So big, and out of breath.',
        'They had the food. Not the fire.',
      ],
      got: [
        "We're in! It's roomy. Bring the others.",
        'The giant lit up like a lantern.',
        'Rent is paid in energy.',
      ],
      calm: [
        'It is like swimming past a building.',
        'I knocked. The wall wobbled.',
        'They eat so much and get so little.',
      ],
      shelter: [
        'I rest in the shade of a giant.',
        'Quiet. The big ones are thinking.',
        'Stay small. Stay still.',
      ],
      event: [
        'Even the giants noticed that.',
        'For once, I would like walls.',
        'Is it safer inside? Asking for a friend.',
      ],
    },
  },
  {
    key: 'together',
    sub: "Don't let go",
    cast: ['twins', 'mo', 'pip'],
    lines: [
      ['mo', 'Quiet. Something out there swallows cells whole.'],
      ['dot', 'Then only the fastest will make it.'],
      ['dash', "I'm slower than you, Dot. Don't say that."],
      ['pip', "What if we just don't let go of each other?"],
    ],
    rumor: 'Only the strongest and the fastest survive.',
    link: 'Here is a defense that no single phage can beat, however strong it is. What about a crowd?',
    verdict: 'Not true.',
    truth: 'What survives is what fits. A clump of slow cells can beat a hunter.',
    next: ['grudge', "Meanwhile, nobody asked how we're doing outside."],
    chat: {
      gene: [
        "I'm sticky. In a good way.",
        'We divided, and nobody drifted off!',
        'Hold my side. No, the other side.',
      ],
      broke: [
        'My glue only sticks to me.',
        'I let go. I did not mean to.',
        'Copying error in the hugging department.',
      ],
      virus: [
        'Too big to swallow, not too big to infect.',
        'Gulp has company. Tiny company.',
        'A crowd catches colds. Who knew?',
      ],
      close: [
        'It opened like a curtain. Then, gone.',
        'Do not swim alone. Do not.',
        'I heard a gulp. Just one.',
      ],
      got: [
        'Take my glue. We need everyone.',
        'Now you stick too!',
        'The more of us, the bigger the bite.',
      ],
      calm: [
        'Is that a cloud, or is it Gulp?',
        'Stay close. No, closer.',
        'Fast is good. Many is better.',
      ],
      shelter: [
        'Nobody swim. Nobody wiggle.',
        'Maybe it hunts by movement.',
        'I am a pebble. I am a pebble.',
      ],
      event: [
        'Hold on tight, everyone!',
        'Gulp did not like that either.',
        'Count off! One, two... two?',
      ],
    },
  },
  {
    key: 'land',
    sub: 'The ones who stayed small',
    cast: ['murmur', 'sprig', 'grudge', 'ember'],
    lines: [
      [
        'murmur',
        'The green things are climbing out of the water. Into the sun. With no protection!',
      ],
      ['sprig', 'It burns. It burns. It burns.'],
      ['grudge', "They'll work it out on their own. They always say so."],
      ['ember', 'We have a gene for that. Should we tell them?'],
    ],
    rumor: 'The plants worked it out all by themselves.',
    link: 'Some viruses carry genes that once belonged to someone else. How far can a gene travel?',
    verdict: 'Probably not true.',
    truth: 'Plants probably got a key sunscreen gene from microbes in the soil.',
    next: [
      'murmur',
      "Half a billion years later, and somebody left a door open. Ooh, it's warm in here.",
    ],
    chat: {
      gene: [
        'I learned to shake roots. Properly.',
        'The plants can hear me now. Sort of.',
        'A handshake gene! Hello up there!',
      ],
      broke: [
        'I got lost in my own copy.',
        'This soil is full of typos.',
        "I'll be fine. It's dark here anyway.",
      ],
      virus: [
        'Phages in the soil too? Of course.',
        'There are more of them than us. Always.',
        'I survived one of those once. Did I mention?',
      ],
      close: [
        'One of the green ones fell over.',
        "The sun won't stop. It never stops.",
        'It smells of dry plant up there.',
      ],
      got: [
        'It took our gene! It turned pink!',
        'From bacteria to a plant. What a trip.',
        'They will want perfume next.',
      ],
      calm: [
        'A root is tickling me.',
        'It is nice and dark down here.',
        'Nobody ever thanks the soil.',
      ],
      shelter: [
        'Deeper. Cooler. Quieter.',
        'Let the sun shout. We are asleep.',
        'We have time. The plants do not.',
      ],
      event: [
        'Did the ceiling just move?',
        'The soil has opinions today.',
        'Grudge has seen worse. Grudge always has.',
      ],
    },
  },
  {
    key: 'today',
    sub: 'The wrong side',
    cast: ['murmur', 'grudge', 'ember'],
    lines: [
      ['murmur', "It's warm, there's food, and nobody is chasing us. I love it here."],
      ['grudge', 'And their medicine only makes us stronger.'],
      ['ember', 'No. It only killed the ones without this ring.'],
      ['pip', "Grudge? Is that you out there? You're hurting someone. I live in here."],
    ],
    rumor: 'The medicine makes germs stronger.',
    link: 'If medicine simply toughened germs, resistance could only go up. Can evolution push it back down?',
    verdict: 'Not true.',
    truth: 'The resistance gene was already there. The medicine removed everyone else.',
    next: ['pip', 'Whoever is watching us: it is your turn to choose.'],
    chat: {
      gene: [
        'I have a ring. A small red one.',
        'My wall has a new pump in it.',
        'Somebody here is ready for the medicine.',
      ],
      broke: [
        'That copy will not last long.',
        'We copy fast in here. Too fast.',
        'Fast copies, sloppy copies.',
      ],
      virus: [
        'Six is back. After all this time.',
        'Medicine with legs? Now I am worried.',
        'That one only eats us. Not them.',
      ],
      close: [
        'The white cloud took everyone without a ring.',
        'It did not change us. It chose.',
        'So much empty space, all of a sudden.',
      ],
      got: [
        'Take this ring. Pass it on.',
        'Now we both have it. That was quick.',
        'One ring here, one ring there. Trouble.',
      ],
      calm: [
        'Pip says this body belongs to somebody.',
        'So warm. So much sugar.',
        'Do you ever feel like the bad guy?',
      ],
      shelter: [
        'Medicine works best on busy cells. Sit.',
        "Play dead. No, that's too realistic.",
        'We hide. The doctor waits.',
      ],
      event: [
        'This body is fighting back.',
        'That was not on the chart.',
        'Somebody up there just coughed.',
      ],
    },
  },
];

// What Murmur has to say about each twist, before you decide. Fourteen words at most.
const TWISTS = {
  meteor: 'Something fell in. It is hot, and it brought minerals. I checked neither.',
  bloom: 'Food! Everywhere! I said there would be food. I say that every day.',
  phage: "Don't look now. Six legs, times a hundred. They're not here to chat.",
  flare: 'The sun is throwing a fit, and my DNA is taking it personally.',
  slide: 'The hill is coming. Half of us left, half of us right. Choose!',
  loose: 'Someone burst and left their genes lying around. Is it rude to look?',
  strangers: 'New faces! Well, no faces. New cells! One has something on its back.',
};

// Pip's last words in the whole story.
const STILL_HERE = {
  line: 'Still here.',
  text: 'The guest from Chapter 5 lives on in almost every cell of your body.',
};
