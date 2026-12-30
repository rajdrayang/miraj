/* MIRAJ · text library.
   Generic texts only: nothing personal lives in the published code.
   Personal data (birth chart, routine, location, your own phrases) comes from
   the private profile file you load on the iPhone (Settings › Load my profile). */
'use strict';
const MJ = {};

MJ.SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
MJ.ELEM = {Aries:'Fire',Leo:'Fire',Sagittarius:'Fire',Taurus:'Earth',Virgo:'Earth',Capricorn:'Earth',Gemini:'Air',Libra:'Air',Aquarius:'Air',Cancer:'Water',Scorpio:'Water',Pisces:'Water'};
MJ.ETXT = {Fire:'initiative, pitching, visibility',Earth:'finance, contracts, structure',Air:'conversations, networking, writing',Water:'intuition, relationships, rest'};

/* the 8 phases: name, word, sentence */
MJ.PHN = ['New Moon','Waxing Crescent','First Quarter','Waxing Moon','Full Moon','Waning Moon','Last Quarter','Waning Crescent'];
MJ.MTITLE = ['New Moon','Waxing Crescent Moon','First Quarter Moon','Waxing Moon','Full Moon','Waning Moon','Last Quarter Moon','Waning Crescent Moon'];   // phase name for the Moon page title
MJ.PH = [
  ['Seed','Plant one clear intention. Less doing, more choosing.'],
  ['First steps','Begin quietly. Small moves build momentum.'],
  ['Decide','Act through resistance. Make the call you have been circling.'],
  ['Refine','Polish and push. Adjust the details before the peak.'],
  ['Harvest','Be seen and celebrate what has grown. Let emotions settle before deciding.'],
  ['Share','Teach, thank and pass on what you have learned.'],
  ['Release','Close loops. Let go of what no longer fits.'],
  ['Rest','Rest and listen. Clarity comes from stillness.']
];

/* cycle seasons: a quiet body reference */
MJ.SEA = {
  Winter:{col:'#687CC8',word:'Acceptance',work:'Vision, intentions, light admin',gym:'Gentle: walk, yoga or mobility',plan:'vision, light admin, rest',
    focus:'Slow down. Vision, intentions and reading the field; light admin only.',
    best:['Rest and sleep a little longer','Vision, intentions and journaling','Gentle movement: walk, yoga, stretching','Light admin only'],
    avoid:['Big launches and hard negotiations','Intense training','A full calendar']},
  Spring:{col:'#4DB3A9',word:'Energy',work:'Plan, brainstorm, draft proposals',gym:'Build strength',plan:'plan, draft, begin',
    focus:'Ideas rise. Plan, brainstorm, draft and start new habits.',
    best:['Planning and brainstorming','Starting projects and new habits','Building strength','Drafting proposals and ideas'],
    avoid:['Saying yes to everything at once','Skipping rest because energy is rising']},
  Summer:{col:'#E58BD0',word:'Magnetism',work:'Meetings, negotiations, calls',gym:'Hardest training of the month',plan:'close, sign, negotiate',
    focus:'Your peak. Meetings, negotiations, closing deals and decisive calls.',
    best:['Meetings, calls and negotiations','Being visible: present, pitch, post','Your hardest training','Closing and deciding'],
    avoid:['Overbooking yourself','Long detail work that dims your spark','Forgetting to rest after peak days']},
  Autumn:{col:'#8A4FB5',word:'Patience',work:'Reviews, contracts, finance',gym:'Moderate, then ease off',plan:'review, finish, follow up',
    focus:'Detail mode. Reviews, contracts, finance and follow-ups by message.',
    best:['Reviews, contracts and finance','Finishing and following up','Clearing and organising','Moderate exercise, then easing off'],
    avoid:['Starting big new projects','Hard conversations when tired','Overtraining']}
};

/* Moon page · the energy of each phase (consciousness), the Moon in each sign, the Moon's links to the sky */
MJ.PHE = [
  'The sky is dark and the soil is ready. What you choose now grows with the light. Sit with your desire before you act on it.',
  'A thin line of light appears: faith in small things. Take the first gentle step and protect what is still young.',
  'Half light, half dark: the Moon asks for a decision. Tension is energy; use it to move past doubt.',
  'Almost full: patience and refinement. Adjust, polish and trust the timing; the fruit is nearly ripe.',
  'Full light reveals everything. Feelings run high and truths come to the surface. Celebrate, see clearly, and let it be.',
  'The light begins to give itself away. Share what you learned, give thanks and teach what you know.',
  'Half light again, now turning inward. Let go of what no longer fits: habits, objects, thoughts.',
  'The last thin light before the dark. Rest, dream and listen. Emptiness is the space where the new begins.'
];
MJ.MSIGN = {
  Aries:'Moon in Aries: courage and fresh starts. Feelings move fast; let them become brave action, not impatience.',
  Taurus:'Moon in Taurus: the body, the senses and slowness. Comfort, nature and beauty bring you home to yourself.',
  Gemini:'Moon in Gemini: curiosity and conversation. A good day to learn, write, ask and connect ideas.',
  Cancer:'Moon in Cancer: home, care and belonging. Feelings are deep; nourish yourself and the people you love.',
  Leo:'Moon in Leo: the heart wants to shine. Create, play and let yourself be seen with warmth.',
  Virgo:'Moon in Virgo: order and care in the details. Clean, organise and serve, without demanding perfection.',
  Libra:'Moon in Libra: harmony and relationships. Seek balance, beauty and fair agreements.',
  Scorpio:'Moon in Scorpio: depth and truth. Emotions are intense; transform them instead of hiding them.',
  Sagittarius:'Moon in Sagittarius: faith and expansion. Look far, learn something new and say yes to adventure.',
  Capricorn:'Moon in Capricorn: structure and commitment. Steady steps toward what really matters.',
  Aquarius:'Moon in Aquarius: freedom and the collective. Think differently and connect with your community.',
  Pisces:'Moon in Pisces: intuition, dreams and compassion. Slow down, feel and trust what cannot be measured.'
};
MJ.MA = {
  Sun:{flow:'Heart and will agree: act from what you feel.',hard:'Head and heart pull apart: pause before you react.'},
  Mercury:{flow:'Words come easily: say what you feel.',hard:'Thoughts race: write it down before you speak.'},
  Venus:{flow:'Softness and beauty: let yourself receive.',hard:'Wanting more: notice what you truly value.'},
  Mars:{flow:'Courage rises: move your body and take one brave step.',hard:'Quick temper: put the fire into movement, not words.'},
  Jupiter:{flow:'Faith and generosity: think bigger.',hard:'Too much of a good thing: choose, do not overdo.'},
  Saturn:{flow:'Steady ground: commit to one thing.',hard:'Heavy feelings come to teach: rest, they will pass.'}
};
/* a daily message to expand consciousness, by phase */
MJ.MSG = [
  ['You are not behind. You are at the beginning.','In the silence before the start, listen to what you truly want.','Every cycle gives you a new chance to choose again.'],
  ['Trust the small light. It is enough for the next step.','What you water with attention grows.','Begin before you feel ready: readiness comes from moving.'],
  ['Resistance shows you where your power is waiting.','Choose, and the path will meet you.','Courage is a feeling that comes after the first step.'],
  ['Refine with love, not with fear.','Almost is a sacred place: keep going, gently.','Details are how care becomes visible.'],
  ['You are allowed to be seen in your full light.','What is revealed now came to set you free.','Celebrate how far you have come.'],
  ['Wisdom grows when it is shared.','Gratitude turns what you have into enough.','Give what you learned; it will return multiplied.'],
  ['Letting go is also a way of moving forward.','What leaves makes room for what is truly yours.','Forgive, release, breathe out.'],
  ['Rest is part of the work.','In stillness, the answers find you.','Dream freely: the new cycle is listening.']
];

/* planet of each weekday (index = getDay(), 0 = Sunday).
   try: two activities for New Moon and waxing (w), Full Moon (f), waning (n). */
MJ.PLANETS = [
  {key:'Sun',g:'\u2609',title:'Day of the Sun',energy:'vitality, joy, self-expression, renewal.',
   focus:'action and organisation: review the week, set the agenda of the next, then joy and rest that recharge.',
   try:{w:['Set the agenda of the week: give each priority its day and time.','Do one thing only for your own joy.'],
        f:['Celebrate who you became this month.','Plan the week first, then go play in the sun.'],
        n:['Review the week and clear what is not yours to carry.','Rest that truly recharges.']},
   connect:'Face the light with eyes closed for 3 minutes. Breathe in warmth and say: I choose how my week will feel.'},
  {key:'Moon',g:'\u263D',title:'Day of the Moon',energy:'feeling, intuition, care, memory.',
   focus:'rest and body care, listening to emotions, home, gentle planning.',
   try:{w:['Plan meals, rest and home care for the coming days.','Note what your body asks for.'],
        f:['A full rest ritual: bath, mask, early night.','Write down a dream or a feeling.'],
        n:['Clear one drawer or corner at home.','Let go of one thing that weighs.']},
   connect:'Rest a hand on your belly. Breathe slowly for 3 minutes and ask your body what it needs today.'},
  {key:'Mars',g:'\u2642',title:'Day of Mars',energy:'drive, courage, action, decision.',
   focus:'the hardest task first, negotiations that need firmness, strength training, starting what you postponed.',
   try:{w:['Start the task you postponed.','Your strongest training of the week.'],
        f:['Negotiate firmly and ask for the decision.','One bold call.'],
        n:['Finish or cut one stuck task.','Lighter training and a long stretch.']},
   connect:'Stand tall and take 20 strong breaths through the nose. Then take one bold action within 10 minutes.'},
  {key:'Mercury',g:'\u263F',title:'Day of Mercury',energy:'communication, trade, learning, movement.',
   focus:'messages, proposals and contracts, calls with partners abroad, writing and study.',
   try:{w:['Send a proposal and open a new conversation.','Study 20 minutes.'],
        f:['Close a contract or present your idea.','Make the important call.'],
        n:['Clear the inbox and answer the backlog.','Edit what you wrote.']},
   connect:'Write without stopping for 3 minutes: everything you need to say this week. Send the most important message.'},
  {key:'Jupiter',g:'\u2643',title:'Day of Jupiter',energy:'expansion, wisdom, abundance, faith.',
   focus:'big-picture strategy, new markets and partnerships, teaching, generosity.',
   try:{w:['Research one new market or partner.','Plan something long-range.'],
        f:['Teach or share what you know: a talk, a post.','Thank a mentor.'],
        n:['Review your long-term strategy.','Give something away.']},
   connect:'Look at a map or the open sky for 3 minutes. Name one place or market where your work could grow.'},
  {key:'Venus',g:'\u2640',title:'Day of Venus',energy:'harmony, beauty, value, attraction.',
   focus:'client relationships, pricing and value, brand and aesthetics, gratitude and pleasure.',
   try:{w:['Refresh one piece of your brand: a proposal cover, your email signature or your profile photo.','Send a client a small gesture of appreciation.'],
        f:['Name or raise your price.','Meet a client in person.'],
        n:['Review what you charge and what you value.','A little pleasure, guilt-free.']},
   connect:'Hold a flower or a rose quartz. Breathe into your heart for nine breaths and name three things you love about your work.'},
  {key:'Saturn',g:'\u2644',title:'Day of Saturn',energy:'roots, patience, maturity, inner structure.',
   focus:'personal growth: your body, your home, what you are learning, slowing down to expand.',
   try:{w:['Start one habit just for you: reading, stretching, a class.','Learn something only because it delights you.'],
        f:['Finish a personal project you are proud of.','Spend time with people who help you grow.'],
        n:['Let go of one old habit that no longer serves you.','Clear your space and your mind before the new week.']},
   connect:'Sit still with a straight spine for 3 minutes. Ask: how do I want to grow this year? Write the first answer that comes.'}
];

/* Reflection: the daily phrases and questions, written from the MIRAJ author's own writings,
   shared to be used freely in the app. A profile can bring its own.
   phases: 8 lists (by Moon phase), questions: 7 lists (by weekday, 0 = Sunday). */
MJ.REFLECT = {
  "phases": [
   [
    "In the dark I remember who I am, why I am here, and what I came to do.",
    "My memories were only paths. Tonight I choose where I walk.",
    "The universe connects me with what I need. My part is to ask.",
    "I release the idea of how I should be, and open to every possibility.",
    "I am free to create my mission, my purpose, everything I know I have to do."
   ],
   [
    "The path forward asks for preparation. I choose my tools wisely.",
    "The universe brings the idea. I am the one who believes in it and acts.",
    "Fear is just my cells changing. I give the change room to happen.",
    "To change a pattern, I live it again, this time the new way.",
    "Small and steady, I tune my frequency to what I want to live."
   ],
   [
    "At the point of pressure, my choice becomes clear.",
    "Challenges are not obstacles. They are signs of my growth.",
    "No external authority governs my signal.",
    "When the unexpected comes, I stay calm, trust, and look for the solution.",
    "I use the uncomfortable feeling as a tool to move on."
   ],
   [
    "I give my vision form and discipline. Now is the time to make it real.",
    "I discern without separating. I measure without judging.",
    "My hands joined with my heart turn intention into form.",
    "My choices rest on foundations that are true for me.",
    "I can only live what I am tuned to. I keep refining my frequency."
   ],
   [
    "Love is the only objective truth. Today I choose love over being right.",
    "With every heartbeat I send my light around the whole world.",
    "The more truly I express who I am, the closer my true family comes.",
    "I am free to be me. I AM.",
    "Light and love is what I am."
   ],
   [
    "Gratitude is my antidote to fear.",
    "I receive most when I let go of the need to receive and simply give.",
    "What I see in others is a mirror. I look with love and learn about me.",
    "Wisdom with love, love with power, power with wisdom.",
    "What I say, do and make others feel keeps travelling, from heart to heart."
   ],
   [
    "To renounce is to open my hands after holding on for so long.",
    "Detachment is how the cycle of karma ends.",
    "My boundaries come from my worth, never from anger.",
    "Those who knew who I was may question who I am becoming. I see it, and I let go.",
    "While my old skin falls, I rise in my Goddess essence."
   ],
   [
    "Like the ocean, only my surface moves. Deep inside, all is calm.",
    "Everything is perfect as it is. I let go and let flow.",
    "Among broken mirrors, I close my eyes and find my own ground.",
    "Every breath I take must be released to begin again. So do I.",
    "Presence is simple: open, alert, here."
   ]
  ],
  "questions": [
   [
    "Who do I believe I am?",
    "What is my deepest truth at this moment?",
    "Where am I in my life cycle right now?",
    "Looking back five years, what am I living now that I once dreamed of?"
   ],
   [
    "What is my body processing that my mind has not understood yet?",
    "Where do I feel balance in every beat of my heart?",
    "Am I respecting my own rhythm today?",
    "What is this emotion signalling to me?"
   ],
   [
    "Am I ready to choose differently?",
    "How can I use this fear as a tool to move on?",
    "Where am I choosing “hard” when “easy” is possible?",
    "What would I do now if no external authority governed my signal?"
   ],
   [
    "Which belief am I ready to unlearn?",
    "What intention am I carrying across oceans today?",
    "What would I say if I spoke only from my heart?",
    "Is my mind searching its own encyclopedia, or repeating old stories?"
   ],
   [
    "Why would anything I want be limited?",
    "Am I ready to trust the unknown?",
    "Who could help me, and have I asked?",
    "What would I create if I truly believed in my idea?"
   ],
   [
    "Am I creating trust fields, or only transactions?",
    "Am I giving my time to people who truly value it?",
    "Do I see the beauty in myself and in all things today?",
    "Where can I express love instead of the wish to be right?"
   ],
   [
    "What am I ready to renounce, to open a greater space?",
    "Which old structure no longer holds me?",
    "Am I just living, or fully experiencing life?",
    "What are the foundations behind my choices?"
   ]
  ]
};

/* Your sky × today: transit planet × your natal point × aspect */
MJ.TP = {
  Sun:{g:'\u2609',the:'The Sun',does:'brings light and attention to',word:'Visibility',orb:4},
  Moon:{g:'\u263D',the:'The Moon',does:'stirs feelings around',word:'Intuition',orb:5},
  Mercury:{g:'\u263F',the:'Mercury',does:'brings messages and ideas to',word:'Clear words',orb:3},
  Venus:{g:'\u2640',the:'Venus',does:'softens and sweetens',word:'Magnetism',orb:3},
  Mars:{g:'\u2642',the:'Mars',does:'fires up',word:'Courage',orb:3},
  Jupiter:{g:'\u2643',the:'Jupiter',does:'expands',word:'Growth',orb:2.5},
  Saturn:{g:'\u2644',the:'Saturn',does:'tests and strengthens',word:'Steadiness',orb:2.5}
};
MJ.NP = {
  Sun:{name:'Sun',theme:'your identity and the way you lead',
    flow:'Step forward and let your work carry your name today.',hard:'Hold your centre: lead without needing to prove anything.',
    practice:'Face the light with eyes closed. Breathe in for four counts and out for six, and say: I lead my own way.'},
  Moon:{name:'Moon',theme:'your feelings and what makes you feel safe',
    flow:'Trust what you feel and give your body what it asks for.',hard:'Name the feeling before you act on it. Rest is part of the plan.',
    practice:'Rest both hands on your belly. Breathe slowly for three minutes and ask: what do I need right now?'},
  Mercury:{name:'Mercury',theme:'your mind, your words and the way you trade',
    flow:'Send the message, write the draft, make the call.',hard:'Read twice, send once. Clear words save long repairs.',
    practice:'Write for three minutes without stopping: what do I need to say, and to whom? Circle one line and send it.'},
  Venus:{name:'Venus',theme:'your charm, your taste and your sense of value',
    flow:'Let people see what you love and what you are worth. A good day to name your price.',hard:'Do not discount yourself to keep the peace. Value is a boundary.',
    practice:'Stand in the light with a hand on your heart. Say out loud three qualities you bring to your clients, then breathe them in for one minute.'},
  Mars:{name:'Mars',theme:'your courage, drive and the way you act',
    flow:'Act big, but choose one target. Your confidence is high: aim it.',hard:'Put the heat into training or one hard task, not into a quarrel.',
    practice:'Stand tall with your arms open and take ten deep breaths. Then write the one bold action you will take before 17:00.'},
  Jupiter:{name:'Jupiter',theme:'your faith, optimism and appetite for growth',
    flow:'Trust the good feeling. Say yes to growth that feels light.',hard:'Grow, but count the cost: choose quality over more.',
    practice:'Close your eyes and picture one place in the world where your work is growing. Breathe into that picture for three minutes.'},
  Saturn:{name:'Saturn',theme:'your discipline and the structures you build',
    flow:'Small, steady steps lay strong foundations today.',hard:'Accept the limit and work with it. Discipline is your friend today.',
    practice:'Sit still with a straight spine. Write one boundary to keep today and one task to finish, then breathe out slowly.'},
  Asc:{name:'Ascendant',short:'Ascendant',theme:'the way you show up and meet people',
    flow:'Show up as you are: your presence opens doors.',hard:'Protect your energy around people today. Fewer meetings, deeper ones.',
    practice:'Stand in front of a mirror. Relax your shoulders, soften your face and take ten breaths as the person you are becoming.'},
  MC:{name:'MC',theme:'your career and public path',
    flow:'Make a visible career move: a pitch, a post, a proposal.',hard:'Commit only to what fits the long-term structure you want. A slow yes beats a fast one.',
    practice:'Sit with a straight spine. Write one commitment to keep and one to decline, then read them slowly while you breathe out.'}
};
MJ.ASP = [
  {a:0,  w:'on',       verb:'sits on',             tail:'the effect is strong and direct.', k:1},
  {a:60, w:'sextile',  verb:'makes a sextile to',  tail:'a door opens if you act.', k:.6},
  {a:90, w:'square',   verb:'squares',             tail:'expect friction that pushes you to act.', k:.8, hard:true},
  {a:120,w:'trine',    verb:'makes a trine to',    tail:'it flows with ease.', k:.85},
  {a:180,w:'opposite', verb:'opposes',             tail:'someone or something mirrors it back to you.', k:.85, hard:true}
];

/* Axis · three 5-minute practices a day.
   focus and creativity: by planet of the day, waxing (w) or waning (n) Moon. uplift: one a day. */
MJ.FOCUS = {
  Sun:{w:['The week on one page','Draw seven boxes, one for each day. Place your three biggest priorities first, then one joy in every box.'],
       n:['Wins and lessons','Write three wins and one lesson from your week. Then choose the first step for Monday.']},
  Moon:{w:['Body scan','Close your eyes and scan from head to feet for two minutes. Then pick one gentle task and give it your full attention.'],
        n:['One soft task','Breathe slowly for one minute. Choose one small task, do only that, and stop when it is done.']},
  Mars:{w:['Hardest first','Take ten strong breaths through the nose, then open your hardest task and work on it for 5 minutes without stopping.'],
        n:['Cut one loose end','List what is stuck. Choose one item and finish it or delete it, in 5 minutes.']},
  Mercury:{w:['One clear sentence','Write in one sentence what you want from today\u2019s most important conversation. Read it before you call.'],
           n:['Inbox sprint','Set a 5-minute timer and answer the three oldest messages that need only a short reply.']},
  Jupiter:{w:['Big picture, one step','Write your 3-month goal at the top of a page, then the one step that moves it today. Start that step.'],
           n:['Strategy check','Read your goals for the quarter and cross out one thing that no longer fits.']},
  Venus:{w:['Single-point breath','Sit tall and count ten slow breaths. When the mind runs, start again from one. Then begin your hardest task.'],
         n:['Value first','Look at today\u2019s tasks and mark the one that brings the most value to a client. Do it first.']},
  Saturn:{w:['One step for you','Write one thing you want to learn or grow this season. Give 5 minutes to its first step.'],
          n:['Release list','Write what you are carrying that is not yours. Cross out one item and let it go.']}
};
MJ.CREATE = {
  Sun:{w:['How next Sunday feels','Write two lines on how you want to feel next Sunday. Let the week\u2019s plan serve that feeling.'],
       n:['Joy list','List ten small things that make you happy. Put two of them in this week\u2019s agenda.']},
  Moon:{w:['Feeling map','Sketch how you want to feel this month: colours, places, people. No words allowed.'],
        n:['Feeling as weather','Name today\u2019s feeling, then describe it as weather or a landscape.']},
  Mars:{w:['The bold version','Take one idea you have and write the boldest version of it in five lines.'],
        n:['Strip it down','Take one service or text and cut it in half. Keep only what has force.']},
  Mercury:{w:['Two worlds','Take a word from one culture you work with and a word from another. Find one idea that connects them.'],
           n:['Edit for clarity','Rewrite one paragraph about your services so a child could understand it.']},
  Jupiter:{w:['New market map','Write five markets or partners you have never approached. Circle the one that excites you.'],
           n:['Teach it','Explain one thing you know well in three simple steps, as a post or a note.']},
  Venus:{w:['Five images of value','Describe your ideal client in five images or words. Find one link to a service you could offer next.'],
         n:['Beauty edit','Choose one document or page and make it more beautiful: spacing, words, one image.']},
  Saturn:{w:['Future self','Describe yourself one year from now in five sentences: how you live, move and feel.'],
          n:['Slow craft','Make something with your hands for 5 minutes: draw, cook, arrange flowers.']}
};
MJ.UPLIFT = [
  ['A voice note of thanks','Send a short voice note to someone who helped you this year and tell them what it meant.'],
  ['Name what they did well','Tell a partner one specific thing they did well this month.'],
  ['Call someone you love','Call someone you love just to hear their voice. No agenda.'],
  ['A flower where you work','Buy or pick one flower and put it where you work.'],
  ['Dance for one song','Play one song you love and dance to it.'],
  ['Three lines of thanks','Write three lines of thanks to a client and send them today.'],
  ['Give without asking','Share a useful contact or idea with someone, expecting nothing back.'],
  ['A walk without your phone','Walk ten minutes outside and leave the phone behind.'],
  ['Celebrate a small win','Name one thing you did well this week and celebrate it with something small.'],
  ['One beautiful corner','Make one corner of your home clear and beautiful.'],
  ['Greet someone new','Greet someone you usually pass by: the market seller, a neighbour, a driver.'],
  ['A kind review','Leave a kind review for a local place you love.'],
  ['Fifteen minutes of help','Offer 15 minutes of help to someone who could use it.'],
  ['Water in silence','Drink a glass of water slowly, in silence, thanking your body.'],
  ['An old friend','Send an old friend a message: I thought of you today.'],
  ['Ten thanks, fast','Write ten things you are grateful for, fast, without thinking.'],
  ['Tend a plant','Water a plant and spend one minute noticing how it grows.'],
  ['Share a song','Send a song that lifts you to someone who would like it.'],
  ['A generous word','Leave a kind word or a generous tip for someone who serves you today.'],
  ['Note to future you','Write two lines to yourself three months from now: what you are proud of.'],
  ['Bless your home','Light a candle or incense at home and make one wish for everyone who lives there.']
];

/* Axis · nightly */
MJ.CLAR = ['Foggy','Hazy','Steady','Clear','Crystal clear'];
MJ.AXQ = [['pull','What pulled me in, without pressure?','A task, a talk, an idea…'],
  ['conn','Where did I connect ideas from different fields?','A link between two worlds…'],
  ['clear','When was I most clear, and least clear?','Morning focus block? After calls?']];

/* Weekly review */
MJ.WEEK_STEPS = [['5 min','Open with music: play a frequency track or your favourite song. Listen closely, close your eyes and breathe deeply until it ends.'],
  ['15 min','Check-in: how the week felt in body, mind and heart.'],['10 min','Look back at what did not get done, without judging.'],
  ['20 min','Set the agenda of next week below: each day, its tasks and times.'],['15 min','Align with the Moon and your cycle: place the C tasks in Spring and Summer days.']];
MJ.WEEK_MOON = ['15 min','Align with the Moon: new starts in the waxing days, reviews and finishing in the waning days.'];
MJ.HAB = ['Slept well','Water','Exercise','Sun','Ate well','Felt conscious'];
MJ.RAT = ['Mental','Emotional','Physical'];

/* New profile: questions that tune the app to each person */
MJ.LIVES = [['business','Running my own business'],['job','Working for a company'],['create','Creating: art, content, design'],['study','Studying'],['care','Caring for home and family'],['heal','Healing, therapy or wellbeing work'],['teach','Teaching, coaching or guiding'],['travel','Travelling or living between places'],['pause','Resting, recovering or between chapters']];
MJ.WANTS = ['Clarity','Calm','Energy','Joy','Love','Abundance','Focus','Creativity','Confidence','Balance'];
MJ.WAYS = ['Meditation','Movement','Writing','Music','Nature','Ritual'];
/* weekday advice for lives other than running a business (Sun and Saturn are the same for everyone) */
MJ.PLANETS_LIFE = {
  Moon:{focus:'rest and body care, listening to your feelings, home and the people you love.',
    try:{w:['Plan meals, rest and care for the coming days.','Note what your body asks for.'],f:['A full rest ritual: bath, early night.','Write down a dream or a feeling.'],n:['Clear one drawer or corner at home.','Let go of one thing that weighs.']}},
  Mars:{focus:'the hardest task first, courage in conversations, moving your body, starting what you postponed.',
    try:{w:['Start the task you postponed.','Your strongest workout of the week.'],f:['Say clearly what you need.','One brave action.'],n:['Finish or drop one stuck task.','A lighter workout and a long stretch.']}},
  Mercury:{focus:'messages and conversations, learning, writing, short trips and errands.',
    try:{w:['Start a conversation you have been putting off.','Study something for 20 minutes.'],f:['Share an idea out loud.','Make the important call.'],n:['Answer the messages you owe.','Edit or tidy what you wrote.']}},
  Jupiter:{focus:'the big picture, learning and teaching, generosity, plans that make you grow.',
    try:{w:['Explore a course, a place or an idea that expands you.','Plan something long-range.'],f:['Teach or share what you know.','Thank a mentor or a friend.'],n:['Review your goals for the year.','Give something away.']}},
  Venus:{focus:'love and friendship, beauty, pleasure, what you value and how you spend.',
    try:{w:['Make one space more beautiful.','Send someone a small gesture of love.'],f:['Spend time with someone you love.','Wear what makes you feel beautiful.'],n:['Review what you spend and what you value.','A little pleasure, guilt-free.']}}
};
/* for each wish: tips, one a day */
MJ.WANT_TIPS = {
  Balance:['Give rest the same care you give work today.','Before you say yes, check what it takes from you.','Eat one meal slowly, with no screen.','Close one open loop before the evening.'],
  Clarity:['Write one question you need answered, then let it rest until tonight.','Remove one thing from today\u2019s list.','Before deciding, take three slow breaths.','Clear your desk: outer order helps inner order.'],
  Calm:['Breathe out longer than you breathe in, ten times.','Choose one moment today to do nothing at all.','Lower the volume: fewer screens for one hour.','Walk slowly somewhere green.'],
  Energy:['Drink a big glass of water before anything else.','Move your body for ten minutes.','Step into daylight in the first hour.','Notice what drains you and give it less time.'],
  Joy:['Plan one small thing you can look forward to today.','Play a song you love, loud.','Laugh with someone, on purpose.','Do something only because it is fun.'],
  Love:['Tell someone what you love about them.','Treat yourself as you would treat your best friend.','Listen to someone fully, without planning your answer.','Write three things you love about yourself.'],
  Abundance:['Write ten things you already have and are grateful for.','Give something: time, a tip, a kind word.','Name one way you can receive more today.','Notice abundance in nature: leaves, waves, stars.'],
  Focus:['Choose the one task that matters most and start there.','Phone in another room for 45 minutes.','Work in one block, then rest for five minutes.','Write your goal on a card where you can see it.'],
  Creativity:['Make something small without judging it.','Change one routine: a new path, a new playlist.','Collect three images that inspire you.','Write for five minutes without stopping.'],
  Confidence:['Remember one time you did something hard. You can again.','Stand tall for two minutes before an important moment.','Say yes to one thing that stretches you.','Speak your idea first, before you doubt it.']
};
/* how you like to reconnect: one invitation a day in Play */
MJ.WAY_PLAY = {
  Meditation:null,
  Movement:[['Shake it out','Stand and shake your whole body for one minute, then stand still and feel.'],['Slow stretch','Stretch your spine up, sideways and forward, breathing with each move.'],['Dance it','Move freely to one song, eyes closed if you like.'],['Walk and breathe','Walk for five minutes, breathing in for four steps and out for four.']],
  Writing:[['Three pages, one minute','Write anything for one minute without lifting the pen.'],['Letter to now','Write two lines to yourself as you are today.'],['What I know','Finish this sentence five times: I know that\u2026'],['Word of the day','Choose one word for today and write why.']],
  Music:[['Frequency moment','Play a frequency track and breathe with it for three minutes.'],['Song as a prayer','Choose a song that says what you feel, and listen with your whole body.'],['Hum','Hum one long note for a minute and feel it in your chest.'],['Music walk','Walk with one favourite song and notice the world around you.']],
  Nature:[['Barefoot','Stand barefoot on earth, grass or sand for three minutes.'],['Sky watch','Watch the sky for three minutes: clouds, light, birds.'],['Water','Touch water with full attention: the sea, a river, your hands.'],['One plant','Look closely at one plant for one minute, as if for the first time.']],
  Ritual:[['Light a candle','Light a candle and say one intention out loud.'],['Clear the air','Burn incense or open the windows and bless your space.'],['Gratitude bowl','Hold your hands like a bowl and name three blessings.'],['Moon words','Tell the Moon one thing you release and one thing you welcome.']]
};
/* your Sun and today's Moon: by element */
MJ.SUN_MOON = {same:'The Moon is in your element today: you feel at home. Trust your instinct.',kind:'The Moon supports your Sun today: a good day to move with ease.',stretch:'The Moon stretches your Sun today: be patient with yourself, growth is happening.'};

/* Today */
MJ.HERO_TITLE = 'It’s all a dream';

/* Insight · play and expand: one of each a day */
MJ.PLAY = {
  meditate:[['Three-breath reset','Close your eyes. Breathe in for four, hold for four, out for six. Three times. Notice what softened.'],
    ['One-minute candle','Light a candle and watch the flame for one minute. When the mind runs, come back to the light.'],
    ['Body hello','Close your eyes and say hello to each part of your body, from feet to head, in one minute.'],
    ['Sound bath','Sit still for two minutes and count every sound you hear, near and far.'],
    ['Heart breath','Hand on your heart. Breathe as if through it for ten slow breaths.'],
    ['Walking slowly','Walk twenty steps as slowly as you can, feeling each foot touch the ground.'],
    ['Ocean breath','Breathe out with a soft sound like the sea, ten times. Let the jaw relax.'],
    ['The still point','Sit tall for three minutes. After each breath out, rest in the small pause before the next one.'],
    ['Moon gaze','Find the Moon, or picture her. Breathe her light into your chest for one minute.'],
    ['Five senses','Name five things you see, four you hear, three you touch, two you smell, one you taste.']],
  notice:[['What I need now','Ask yourself three times: what do I need right now? Write the third answer.'],
    ['Energy check','Rate your energy from 1 to 10. Name one thing that raised it today and one that drained it.'],
    ['The inner voice','Notice the tone of your inner voice today. Would you speak like that to a friend?'],
    ['Three yeses','Write three things you said yes to today. Which one was a real yes?'],
    ['Body truth','Where in your body do you feel today? Put a hand there and listen for one minute.'],
    ['One pattern','Name one thing you did today out of habit. Did it serve you?'],
    ['Proud of','Write one thing you are proud of from today, however small.'],
    ['What lights me','When did time fly today? Write it down: that is a clue.'],
    ['Gentle no','Name one thing you could say no to this week, to make room for yourself.'],
    ['Mirror kindness','Look in a mirror for thirty seconds and say one kind, true thing to yourself.']],
  joy:[['Favourite song','Stop and listen to one favourite song from start to end, doing nothing else.'],
    ['Three minutes of sky','Go outside and look at the sky for three minutes: clouds, colours, birds.'],
    ['Thank-you hunt','Find three beautiful things around you right now and say thank you to each.'],
    ['Dance break','Put on a song and dance like nobody is watching, one full song.'],
    ['Taste slowly','Eat one fruit or square of chocolate very slowly, tasting every second.'],
    ['Sunlight on skin','Stand in the sun for three minutes and let it warm your face and hands.'],
    ['A message of love','Send someone a short message: why you are glad they exist.'],
    ['Flowers and green','Spend three minutes with a plant, a tree or flowers, noticing every detail.'],
    ['Childhood joy','Do one thing you loved as a child: draw, sing, swing, play.'],
    ['Smell something lovely','Find a scent you love, an oil, a flower, coffee, and breathe it in slowly.']],
  random:[
    ['Royal walk','Cross a room walking like a queen in a slow parade. Wave to the furniture.'],
    ['Talk to a spoon','Pick up a spoon and tell it, in a whisper, about your day.'],
    ['Robot hello','Say good morning to someone, or to the mirror, in your best robot voice.'],
    ['Opera moment','Sing one ordinary sentence like an opera: \"I am making tea now\".'],
    ['Name a cloud','Find a cloud and give it a full name and a job.'],
    ['Sock on the hand','Put a sock on your hand and let it give you one piece of advice.'],
    ['Wrong hand','Brush your teeth or stir your drink with the other hand.'],
    ['Tiny award','Give an object in your home a prize for best performance this year. Make a speech.'],
    ['Slow-motion minute','Do the next thing in slow motion, like a film scene, for one minute.'],
    ['Animal walk','Walk to the next room like a penguin, a cat or a flamingo.'],
    ['Secret compliment','Leave a sticky note with a compliment where a stranger will find it.'],
    ['Narrate yourself','For one minute, describe what you are doing like a nature documentary.'],
    ['Hat for a plant','Make a tiny hat out of paper and put it on a plant, a cup or a lamp.'],
    ['Invent a word','Invent a new word for a feeling you had today and use it once out loud.'],
    ['Dance with a broom','Dance one song with a broom, a pillow or a coat as your partner.'],
    ['Upside-down view','Lie on the floor or on the bed with your head hanging down and look at the room upside down.'],
    ['Applause for nothing','Give yourself a standing ovation for something very small you just did.'],
    ['Draw with eyes closed','Draw your own face with your eyes closed. Keep the masterpiece.'],
    ['Fake accent','Read the next message you send out loud in a made-up accent.'],
    ['Odd socks','Wear two different socks today and tell no one.']]
};
/* Rewards: unlocked after three things done in one day */
MJ.REWARDS = ['A song you love, at full volume','A slow cup of your favourite drink','Ten minutes outside with nothing to do','A treat you love, without guilt',
  'A long shower or bath','An early night with a good book','Twenty minutes of a show you enjoy','A walk to watch the sunset',
  'Call someone who makes you laugh','Buy yourself a flower','A nap, no alarm guilt','Stretch on the floor to your favourite music',
  'Write yourself a note of praise','Sit in the sun with your eyes closed for ten minutes'];
/* Insight · after 28 days: what to expand, change or improve. {a}, {b}, {n}, {m} are filled in. */
MJ.GROW = {
  fewNights:['Make the Axis a ritual','You checked in on {n} of 28 nights. Tie it to something you already do each night, like brushing your teeth.'],
  phases:['Plan with your clearest Moon','Your clarity peaked at the {a} and dipped at the {b}. Put decisions and launches near the {a}; plan less around the {b}.'],
  lowHabit:['Grow one habit: {a}','It came to {n} days a week. Give it one small, fixed moment in your agenda.'],
  highHabit:['Keep what works: {a}','{a} held at {n} days a week. Protect it when the weeks get busy.'],
  heavyList:['A lighter list, clearer days','{n} tasks stayed open and {m} were done. Keep three a day; move the rest to Desirable, or let them go.'],
  movingList:['Your list moves','You finished {m} tasks. Raise one goal for the next 28 days.'],
  lowPlay:['More play, on purpose','You played {n} times. Put one joy in your agenda every day: a song, the sky, a walk.'],
  highPlay:['Joy is working','{n} moments of play. Keep them, and try one new kind of joy next cycle.'],
  feeling:['What your notes say','You felt {a} most often. Notice what brings it, and give it more room.'],
  fewWeeks:['Keep the Sunday ritual','You saved {n} weekly reviews. Sunday is your day of action: one hour sets the whole week.'],
  start:['Start small','The next 28 days are a fresh page. Choose one practice and one habit, and let the rest be play.']
};

/* Moon note */
MJ.FEEL = ['Love','Appreciation','Joy','Bliss','Gratitude','Peace','Calm','Relief','Trust','Wisdom','Wonder','Inspiration','Surprise','Clear','Bold','Hopeful','Tender','Tired','Restless','Foggy'];
MJ.PROMPT_P = ['What intention did I plant today?','What small step moved me forward?','What did I finally decide?','What did I refine or polish today?',
  'What has grown, and what do I feel now?','What did I share or pass on?','What am I ready to release?','What did stillness tell me?'];
MJ.PROMPT_E = {Fire:'Where did I feel courage?',Earth:'What felt solid and real?',Air:'Which conversation sparked something?',Water:'What did my intuition whisper?'};

/* Plan */
MJ.ORDER = ['1A','1C','2A','1B','2C','2B','3A','3B','3C'];
MJ.PRI = {1:'1 Urgent',2:'2 Important',3:'3 Desirable'};
MJ.EN = {A:'A Quick',B:'B Long',C:'C Complex'};

/* Seed and harvest: one intention carried through one Moon */
MJ.SEED = {
  plantNew: 'The New Moon opens a new cycle. Plant one intention for the next 29 days.',
  plantLate: 'Plant one intention for the rest of this Moon. It is never too late to begin.',
  rest: 'Planted. Let it rest in the dark for a day, as seeds do.',
  tend: 'How is your seed growing? What small step does it ask of you?',
  light: 'What came to light? What has grown from your seed?',
  keep: 'What do I keep?',
  release: 'What do I release?',
  close: 'A Moon has turned. Read your seed once more, thank it and let it go: what it gave you stays with you.'
};

/* The wheel of the year: solstices, equinoxes and your solar return */
MJ.WHEEL = {
  'Winter solstice': {title: 'Winter Solstice', word: 'The return of the light', text: 'The longest night of the year. From today the light grows again, a little every day.', invite: 'Light a candle in the dark. Name one thing you are ready to let grow with the returning light.'},
  'Spring equinox': {title: 'Spring Equinox', word: 'Balance and new beginnings', text: 'Day and night stand equal, and the year leans toward growth.', invite: 'Plant something, in the earth or on paper. Choose one fresh start and take its first step today.'},
  'Summer solstice': {title: 'Summer Solstice', word: 'The fullness of the light', text: 'The longest day of the year. Everything is in full bloom, you too.', invite: 'Spend time in the sun. Celebrate what has grown in you this year, out loud or in writing.'},
  'Autumn equinox': {title: 'Autumn Equinox', word: 'Harvest and gratitude', text: 'Day and night stand equal again, and the year turns inward.', invite: 'Write down three harvests of this year. Thank them, then choose what you will not carry into the darker months.'},
  'Solar return': {title: 'Your Solar Return', word: 'A new year of you', text: 'The Sun comes back to the exact place it held when you were born. Your personal new year begins.', invite: 'Write a letter to yourself for your next birthday in Your Journey, then celebrate you.'}
};

/* Two circles: the phase of the Moon when your Winter (bleeding) begins */
MJ.RHYTHM = [
  ['White Moon rhythm', 'Your Winter began near the New Moon: you rest with the dark Moon and bloom with the full one. A rhythm of renewal and inner listening.'],
  ['Pink Moon rhythm', 'Your Winter began with the waxing Moon: you turn inward while the light grows outside. A rhythm of quiet becoming.'],
  ['Red Moon rhythm', 'Your Winter began near the Full Moon: you turn inward when the sky is brightest. A rhythm of healing, creativity and wisdom to share.'],
  ['Purple Moon rhythm', 'Your Winter began with the waning Moon: you let go together with the sky. A rhythm of change and deep transformation.']
];

/* Breathe with the Moon: a breath and a soft tone for each part of the lunar month */
MJ.BREATH = {
  n: {name: 'Resting breath', why: 'For the dark Moon: a long, slow breath that settles you.', steps: [['in', 4], ['hold', 7], ['out', 8]], hz: [432, 648]},
  w: {name: 'Rising breath', why: 'For the waxing Moon: an even breath that lifts your energy.', steps: [['in', 4], ['hold', 2], ['out', 4]], hz: [528, 792]},
  f: {name: 'Full breath', why: 'For the Full Moon: four even sides, to hold the fullness with calm.', steps: [['in', 4], ['hold', 4], ['out', 4], ['hold', 4]], hz: [639, 852, 958.5]},
  l: {name: 'Releasing breath', why: 'For the waning Moon: a long breath out, to let go.', steps: [['in', 4], ['out', 8]], hz: [417, 625.5]}
};

/* The wheel of the year: the transmission and three recalibrations (body · speech · mind) */
Object.assign(MJ.WHEEL, {
  'New year': {title: 'New Year', word: 'A new page of time', text: 'The calendar year turns tonight.'},
  'Lunar new year': {title: 'Lunar New Year', word: 'The Moon opens the year', text: 'The New Moon that opens the lunar year.'}
});
const WHY = {
  'Winter solstice': ['At the solstice the Sun seems to stand still before it turns back. It is the deepest point of the dark: for thousands of years people kept vigil, lit fires and waited for the light to be reborn. A threshold to rest, dream and choose what you want to grow when the light returns.',
    ['Rest on purpose: go to bed early tonight, in the dark, with no screens for an hour before.', 'Say out loud one thing you are ready to leave in the dark, and one thing you invite into the light.', 'Light a candle and sit with it for five minutes. Watch your thoughts slow down, as the Sun does.']],
  'Summer solstice': ['At the solstice the Sun reaches its highest point and seems to pause. It is the peak of light, life and expression: a celebration of everything that has grown, and the moment the days begin to shorten again.',
    ['Move in the sun: dance, walk or stretch for ten minutes and let your body drink the light.', 'Thank someone out loud for what they brought into your year.', 'Write the three things you are proudest of this year. Read them slowly and let them in.']],
  'Spring equinox': ['At the equinox day and night are equal all over the Earth. Light and dark stand in balance, and from here the light grows. A doorway for beginnings: seeds, projects and new habits root easily now.',
    ['Clean or rearrange one space at home to make room for the new.', 'Tell someone about one thing you are starting. Speaking it gives it life.', 'Write one intention for the next three months in a single clear sentence.']],
  'Autumn equinox': ['At the equinox day and night are equal all over the Earth, and from here the dark grows. The time of harvest: gather what the year gave you, give thanks, and prepare to turn inward.',
    ['Share a meal made with food of the season, slowly and with gratitude.', 'Thank three people, in person or in a message, for what they gave you this year.', 'List what you harvested, and what you choose not to carry into the next season.']],
  'Solar return': ['Your solar return is the moment the Sun comes back to the exact degree it held when you were born. Astrologers read the sky of this moment as the theme of your coming year: it is your personal new year.',
    ['Celebrate your body: do one thing today that makes it feel loved.', 'Say out loud the wish you hold for your new year.', 'Write a Quantum letter to yourself for your next birthday, in Your Journey.']],
  'New year': ['The calendar year turns. A shared threshold: millions of people pause together to close one chapter and open another. Let this collective energy carry your direction.',
    ['Take a cleansing shower or bath, and imagine the old year flowing away.', 'Wish a good year to the people you love, with words that come from the heart.', 'Choose one word for the new year and write it where you will see it every day.']],
  'Lunar new year': ['Many cultures of Asia begin the year with the second New Moon after the December solstice. A celebration of family, renewal and good fortune, guided by the rhythm of the Moon rather than the Sun.',
    ['Clean your home before the New Moon, to sweep away the old and welcome good fortune.', 'Call or visit family and share a wish for the year together.', 'Write the intention you want the Moons of this year to help you grow.']]
};
for (const [k, [why, pr]] of Object.entries(WHY)) Object.assign(MJ.WHEEL[k], {why, pr});
MJ.ASTRO_NY = 'This equinox is also the astrological new year: the Sun enters Aries, the first sign of the zodiac, and the cycle of the twelve signs begins again. A powerful moment to start.';
MJ.BSM = ['BODY · ACTION', 'SPEECH · FEELINGS', 'MIND · THOUGHTS'];

/* Seed of the week: one suggestion a day to help it grow, by the planet of the day (waxing, waning) */
MJ.WSEED = [
  ['Give your seed light: tell one person about it today.', 'Look back: what has your seed already given you? Write one line.'],
  ['Feel your seed: close your eyes for two minutes and imagine it already real.', 'Listen: what does your body say about this seed today?'],
  ['Take one brave step for your seed: the one you have been postponing.', 'Remove one obstacle from the path of your seed.'],
  ['Write, call or ask: one conversation that moves your seed forward.', 'Organise: write down the next three steps of your seed.'],
  ['Think bigger: how would your seed look if it were twice as generous?', 'Ask for advice from someone who already walked this way.'],
  ['Make it beautiful: add one touch of pleasure to the work of your seed.', 'Thank your seed, and yourself, for the care you gave it this week.'],
  ['Give your seed structure: book one hour this week that belongs only to it.', 'Finish one small thing for your seed and mark it as done.']
];

/* A UFO of appreciation when a task is done */
MJ.CHEERS = ['Beautifully done. The universe noticed.', 'One more star in your sky. Well done!', 'You did it. Thank you for showing up.', 'Your future self is smiling right now.',
  'Done with love: that is how worlds are built.', 'A small step for you, a big light on your path.', 'Look at you, making it real!', 'Gratitude for your focus. Keep shining.',
  'Mission complete. The stars applaud you.', 'You kept your word to yourself. That is power.', 'Lighter now. Enjoy this little victory.', 'Thank you for trusting the process. It works.'];

/* Your body with the Moon, for those who follow the Moon only */
MJ.MBODY = [
  {word: 'Rest and intention', best: ['Rest and sleep a little more', 'Set one clear intention', 'Gentle movement: yoga, walks', 'Journaling and listening inward'], avoid: ['Big launches or decisions under pressure', 'Overbooking your days', 'Pushing your body hard']},
  {word: 'Growth and momentum', best: ['Starting projects and new habits', 'Building strength in your training', 'Learning, meetings and networking', 'Taking the first concrete steps'], avoid: ['Giving up at the first obstacle', 'Scattering your energy in many directions']},
  {word: 'Fullness and visibility', best: ['Celebrating and sharing your work', 'Social moments and connection', 'Expressing your feelings with care', 'Completing what is ready'], avoid: ['Reactive decisions in strong emotions', 'Too much stimulation before sleep', 'Starting conflicts']},
  {word: 'Release and review', best: ['Finishing and tidying up', 'Reviewing and adjusting plans', 'Lighter food and fewer screens', 'Forgiving and letting go'], avoid: ['Starting big new projects', 'Holding on to what is already over']}
];

/* Two circles: the four moments of the Moon and the four seasons of the cycle */
MJ.MOMENTS = [
  ['New Moon · Winter', 'The dark Moon mirrors the days of bleeding: energy turns inward, intuition is strongest. Rest, listen, dream.'],
  ['Waxing Moon · Spring', 'As the light grows, so does your energy after bleeding: curiosity, fresh ideas, the wish to begin.'],
  ['Full Moon · Summer', 'The full light mirrors ovulation: magnetism, expression and connection are at their peak.'],
  ['Waning Moon · Autumn', 'As the light wanes, the premenstrual days arrive: discernment, honesty and the urge to finish and clear.']
];

/* Axis: three practices to slow down and relax (body · speech · mind), one of each per night */
MJ.RELAX = {
  body: ['Lie down and let your whole back be held by the floor for three breaths.', 'Roll your shoulders slowly, five times back, then let them drop.', 'Warm your hands, rub them together and rest them on your eyes for a minute.', 'Soften your jaw, your forehead and your belly, one after the other.', 'Stretch like a cat: arms long, then curl in, slowly, three times.', 'Put your feet in warm water or under a blanket and feel them relax.', 'Walk slowly around the room, feeling each step land.'],
  speech: ['Hum a low note with your lips closed until the breath ends. Three times.', 'Say out loud, gently: today is done, I did enough.', 'Speak more slowly for the rest of the evening, as if each word were a step.', 'Thank yourself out loud for one thing you did today.', 'Read one paragraph of a book aloud, softly, just for the sound.', 'Sigh out loud three times, letting the day leave with the sound.', 'Say goodnight to each part of your body, from your feet to your head.'],
  mind: ['Name three things you can see, two you can hear and one you can feel.', 'Write tomorrow’s first task on paper, then let your mind put it down.', 'Count ten breaths backwards, from ten to one. Start again if you lose count.', 'Picture the New Moon sky: dark, wide and quiet. Rest your thoughts there.', 'Notice one thought, call it “thinking”, and let it pass like a cloud.', 'Remember one moment of today that made you smile, and stay with it.', 'Put your phone in another room and give your mind ten quiet minutes.']
};

/* The tour: a first walk through MIRAJ */
MJ.TOUR = [
  ['today', '#v-today .herobox', 'TODAY', 'The Moon of this moment: its phase, its sign and a message for your day. Start here each morning.'],
  ['today', '#v-today .cards > section:has(.refl)', 'REFLECTION', 'A phrase and a question for the day. Read it slowly and carry it with you.'],
  ['today', '#v-today .cards > section:has(.pg)', 'PLANET OF THE DAY', 'Each weekday has its planet. See the energy it brings and what it favours today.'],
  ['today', '#v-today .cards > section:has(a.dive)', 'YOUR SKY × TODAY', 'How today’s planets meet your birth chart. Tap the link at the end to dive into the sky in 3D.'],
  ['today', '#v-today .tnext', 'NEXT', 'What comes next in your day. Tap it to add to or change your agenda.'],
  ['today', '.helpbtn', 'HELP ON EVERY PAGE', 'Tap ? on any page to see what it holds and how to use it.'],
  ['today', 'nav', 'FIVE PLACES', 'Today, Plan, Moon, Axis and Insight. The gear at the top opens Settings.'],
  ['plan', '#v-plan .pracp', '5-MINUTE PRACTICES', 'Three short practices chosen for today’s planet and Moon. Tap each one when it is done.'],
  ['plan', '#v-plan .wseed', 'SEED OF THE WEEK', 'Plant one intention for the week. Each day MIRAJ suggests a small step to help it grow.'],
  ['plan', '#v-plan [data-fold=ntask]', 'NEW TASK', 'Tap to write a task with its priority, energy, goal and an optional reminder.'],
  ['plan', '#v-plan .tasks', 'YOUR TASKS', 'Your missions in the best order for the day. Tap one to tick it off: the UFO brings stars.'],
  ['plan', '#v-plan a[href="#day"]', 'THE WHOLE DAY', 'Open your agenda: the hours of your day, what you planned and what you want to add.'],
  ['moon', '#v-moon .cal', 'MOON CALENDAR', 'Every day with its Moon. Tap a day to read its Moon and write a note.'],
  ['moon', '#v-moon .cards > :nth-child(1)', 'THE MOON TODAY', 'The phase, the sign and how much of the Moon is lit, with its meaning for the day.'],
  ['moon', '#v-moon .cards > :nth-child(2)', 'YOUR BODY', 'What the Moon favours for your body and energy today: what to focus on and what to avoid.'],
  ['moon', '#v-moon .cards > section:has(#noteT), #v-moon .cards > section.axdone', 'MOON NOTES', 'Questions for the Moon of the day and a space for your insights. Tap Save when you finish.'],
  ['axis', '#v-axis .cards > :nth-child(1)', 'BREATHE WITH THE MOON', 'One minute of guided breathing with Tibetan bowls, in the rhythm of today’s Moon.'],
  ['axis', '#v-axis .relax', 'SLOW DOWN', 'Three practices to calm the body, the mind and the heart before sleep.'],
  ['axis', '#v-axis .cards > section:has(.orbs)', 'CLARITY', 'Each evening, rate how clear you felt, from 1 to 5. Your nights of clarity draw a circle in Your Journey.'],
  ['axis', '#v-axis .cards > :nth-child(4)', 'EVENING QUESTIONS', 'Three questions to close the day. Write your answers and tap Save.'],
  ['axis', '#v-axis a[href="#weekly"]', 'WEEKLY REVIEW', 'Once a week: your habits, what worked and what you want for the week ahead.'],
  ['insight', '#v-insight .cards > :nth-child(1)', 'TODAY’S GAME', 'Four small games of presence, joy and appreciation. Tick each one as you play.'],
  ['insight', '#v-insight .cards > :nth-child(2)', 'TODAY’S REWARD', 'Finish three things today to unlock a small reward.'],
  ['insight', '#v-insight a[href="#journey"]', 'YOUR JOURNEY', 'The wheel of the year, your circles, your Book of Moons and letters to your future self.'],
  ['insight', '#v-insight .cards > section:has(.cyc)', 'YOUR 28-DAY CYCLE', 'Every 28 days, MIRAJ shows what you lived in that time.'],
  ['settings', '#v-settings .cards > :first-child', 'SETTINGS', 'Language, notifications, about you, colours, your cloud copy and your backups all live here.']
];

/* New and Full Moon rituals (Today, from the day before to the day after) */
MJ.RITUAL = {
  full: {intro: 'The Full Moon lights up what has grown. A time to celebrate, give thanks and let go.',
    steps: ['Light a candle and sit where you can see the Moon, or imagine her above you.', 'Breathe slowly for a minute and feel what came to light this month.', 'Write three things you are grateful for.', 'Write what you are ready to release. Read it aloud, then tear the paper or burn it safely.', 'Leave a glass of water in the moonlight and drink it in the morning.'],
    close: 'Close with a thank you to the Moon and to yourself.'},
  new: {intro: 'The New Moon is a seed in the dark. A time to rest, listen and plant intentions.',
    steps: ['Find a quiet moment in the evening and light a candle.', 'Clear one small space around you: a table, a drawer, your bag.', 'Write up to three intentions in the present tense, as if they were already true.', 'Choose one small first step for each and add it to your Plan.', 'Keep the paper where you will see it until the Full Moon.'],
    close: 'Rest early tonight: the New Moon asks for gentleness.'}
};

/* a small pause after every three tasks done */
MJ.PAUSES = ['Three tasks done. Take five minutes without your phone: stretch, drink water, look far away.',
  'Three done. Put the phone down for a few minutes and breathe by a window.',
  'Three tasks done. A small pause without screens: walk, stretch or simply sit.'];

/* help: what each page holds and how to use it (the ? at the top) */
MJ.HELP = {
  today: ['TODAY', ['The Moon of the moment: its phase, its sign and its energy, with a message for you.', 'Solstices, equinoxes and new years appear here two days before.', 'The planet of the day: what to focus on and what to try.', 'Your sky × today: tap a link to read its meaning and a 3-minute practice.', 'The sky now opens the sky in 3D and your chart.']],
  day: ['THE WHOLE DAY', ['Your agenda for today, hour by hour.', 'Tap an item to change it, or add a new one below.']],
  plan: ['PLAN', ['Seed of the week: one intention, with a small step each day.', 'Five-minute practices: tap one when it is done. New ones come every day.', 'New task: write a mission with its priority and energy. MIRAJ puts it in the best order.', 'Open tasks stay until you tick them. After every three, take a small pause without your phone.', 'The whole day opens your agenda.']],
  moon: ['MOON', ['Your body: the focus of this moment and what to avoid.', 'The calendar shows each day with its Moon. Today shines. Tap a day to read it.', 'Choose how you felt and write your insights, then tap Save.', 'Your notes become pages of your Book of Moons.']],
  axis: ['AXIS', ['Every evening, rate the clarity of your day with the orbs.', 'Breathe with the Moon for one minute, with Tibetan bowls.', 'Slow down with three practices: body, speech and mind.', 'Answer tonight’s questions and tap Save tonight.', 'On your review day, open the weekly review.']],
  weekly: ['WEEKLY REVIEW', ['Look back at the week, without judging.', 'Set the agenda of the next week, day by day.', 'Your seed of the week renews here.']],
  insight: ['INSIGHT', ['What your days show over time: clarity by Moon phase and element.', 'A reward waits when three things are done in a day.', 'Your Journey gathers the wheel of the year, two circles, the Book of Moons and Quantum letters.']],
  journey: ['YOUR JOURNEY', ['The wheel of the year, with each turning point.', 'Two circles: the Moon and you.', 'The Book of Moons: each Moon becomes a page.', 'Quantum letters: write to your future self, sealed until the day you choose.']],
  sky: ['THE SKY NOW', ['Turn the sky with your finger: the planets are where they are right now, seen from your place.', 'Below, your birth chart with today’s planets around it. Lines show where they meet.', 'Tap a planet to see which part of your life it touches today and what it brings.']],
  settings: ['SETTINGS', ['Language, notifications and what MIRAJ knows about you.', 'How you use MIRAJ: Moon and Cosmos, or Moon and Cycle.', 'Look and colours: day, night, Crystal or Ocean.', 'Save a backup once a month: your data lives on this device.']]
};
/* the twelve houses of a chart: the part of life each one holds */
MJ.HOUSES = ['yourself, your body and the way you begin', 'money, your values and what you own', 'words, learning, siblings and short trips', 'home, family and your roots', 'joy, creativity, romance and play', 'daily work, health and service', 'partners and close agreements', 'shared resources, depth and change', 'travel, study and what you believe', 'career, purpose and your public life', 'friends, groups and your hopes', 'rest, the unseen and inner retreat'];
MJ.DIR8 = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
MJ.CARD4 = ['N', 'E', 'S', 'W'];

/* The 12 zodiac constellations: main stars [RA hours, Dec degrees], the lines between them, meaning and myth. */
MJ.CONST = {
  Aries: {s: [[2.833, 27.26], [2.120, 23.46], [1.911, 20.81], [1.892, 19.29]], l: [[0, 1], [1, 2], [2, 3]],
    mean: 'The Ram: the first spark of the zodiac. Courage, beginnings, the will to go first.',
    myth: 'The golden ram sent to save Phrixus and Helle. It flew them over the sea; its golden fleece was later sought by Jason and the Argonauts.'},
  Taurus: {s: [[5.627, 21.14], [4.599, 16.51], [4.330, 15.63], [4.382, 17.54], [4.477, 19.18], [5.438, 28.61], [4.011, 12.49], [3.791, 24.11]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6]],
    mean: 'The Bull: steady strength, the body, beauty and what we grow slowly.',
    myth: 'Zeus became a white bull to carry Europa across the sea to Crete. On its shoulder shine the Pleiades, the seven sisters.'},
  Gemini: {s: [[7.577, 31.89], [6.732, 25.13], [6.383, 22.51], [6.248, 22.51], [7.755, 28.03], [7.335, 21.98], [7.068, 20.57], [6.629, 16.40]], l: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [0, 4]],
    mean: 'The Twins: curiosity, words, the meeting of two sides of one self.',
    myth: 'Castor and Pollux, one mortal and one divine. When Castor died, Pollux shared his immortality, so the brothers live half in the sky, half below.'},
  Cancer: {s: [[8.778, 28.76], [8.721, 21.47], [8.745, 18.15], [8.975, 11.86], [8.275, 9.19]], l: [[0, 1], [1, 2], [2, 3], [2, 4]],
    mean: 'The Crab: home, feeling, the soft heart inside a strong shell.',
    myth: 'The crab sent by Hera to stop Heracles at the Hydra. Small and brave, it was set among the stars, holding the Beehive cluster in its heart.'},
  Leo: {s: [[10.140, 11.97], [10.122, 16.76], [10.333, 19.84], [10.278, 23.42], [9.879, 26.01], [9.764, 23.77], [11.235, 20.52], [11.818, 14.57], [11.237, 15.43]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0]],
    mean: 'The Lion: the heart, creativity, joy and the courage to shine.',
    myth: 'The Nemean lion, whose skin no weapon could pierce, was the first labour of Heracles. Zeus placed it in the sky to honour its strength.'},
  Virgo: {s: [[11.845, 1.76], [12.332, -0.67], [12.694, -1.45], [12.927, 3.40], [13.036, 10.96], [13.420, -11.16], [13.578, -0.60], [14.267, -6.00]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [3, 6], [6, 7]],
    mean: 'The Maiden: care, skill, the harvest held in careful hands.',
    myth: 'Often seen as Demeter or her daughter Persephone, holding the ear of wheat, the star Spica. Also Astraea, the last goddess to leave the Earth.'},
  Libra: {s: [[14.848, -16.04], [15.283, -9.38], [15.592, -14.79], [15.068, -25.28], [15.617, -28.13]], l: [[0, 1], [1, 2], [2, 0], [0, 3], [2, 4]],
    mean: 'The Scales: balance, beauty, fairness and the art of relating.',
    myth: 'Once the claws of the Scorpion, the Romans made them the scales of Astraea, goddess of justice, weighing day and night in balance.'},
  Scorpio: {s: [[16.091, -19.81], [16.006, -22.62], [15.981, -26.11], [16.353, -25.59], [16.490, -26.43], [16.598, -28.22], [16.836, -34.29], [16.864, -38.05], [16.910, -42.36], [17.203, -43.24], [17.622, -43.00], [17.793, -40.13], [17.708, -39.03], [17.560, -37.10], [17.513, -37.30]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14]],
    mean: 'The Scorpion: depth, intensity, endings that let something new be born.',
    myth: 'The scorpion sent by Gaia against the hunter Orion. They were placed on opposite sides of the sky: when Scorpio rises, Orion sets.'},
  Sagittarius: {s: [[18.097, -30.42], [18.350, -29.83], [18.403, -34.38], [18.466, -25.42], [18.761, -26.99], [18.921, -26.30], [19.116, -27.67], [19.044, -29.88]], l: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 4], [7, 2], [1, 4]],
    mean: 'The Archer: the search for meaning, faith, travel and wide horizons.',
    myth: 'The wise centaur, often linked to Chiron, teacher of heroes. His arrow points to the heart of the Scorpion and to the centre of our galaxy.'},
  Capricorn: {s: [[20.300, -12.54], [20.350, -14.78], [20.768, -25.27], [20.864, -26.92], [21.444, -22.41], [21.784, -16.13], [21.668, -16.66], [21.371, -16.83], [21.099, -17.23]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0]],
    mean: 'The Sea-Goat: patience, mastery, climbing the mountain step by step.',
    myth: 'Pan leapt into the Nile to escape the monster Typhon; the half in the water became a fish. Zeus set this sea-goat in the sky.'},
  Aquarius: {s: [[20.795, -9.50], [21.526, -5.57], [22.096, -0.32], [22.361, -1.39], [22.481, -0.02], [22.589, -0.12], [22.877, -7.58], [22.911, -15.82]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [6, 7]],
    mean: 'The Water-Bearer: vision, friendship, the gifts we pour for everyone.',
    myth: 'Ganymede, the young cup-bearer of the gods, pouring the waters of life from his jar into the river of stars.'},
  Pisces: {s: [[23.286, 3.28], [23.449, 1.26], [23.700, 1.78], [23.666, 5.63], [23.466, 6.38], [23.988, 6.86], [0.811, 7.59], [1.049, 7.89], [1.229, 7.58], [1.503, 6.14], [1.690, 5.49], [2.034, 2.76], [1.757, 9.16], [1.525, 15.35]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]],
    mean: 'The Fishes: dreams, compassion, the sea where everything is one.',
    myth: 'Aphrodite and her son Eros became fish to escape Typhon, tied by a cord so they would never lose each other in the river.'}
};

/* Rewards: [kind, text, golden]. Three closed stars are offered; one opens. Golden ones are rare. */
MJ.RWD = [
  ['rest', 'A nap, with no alarm and no guilt'], ['rest', 'An early night with a good book'], ['rest', 'Twenty minutes of rest, doing nothing at all'], ['rest', 'A long shower, or a warm bath with candles'], ['rest', 'Legs up the wall for ten minutes, eyes closed'],
  ['senses', 'Your favourite drink, slowly, in your favourite cup'], ['senses', 'Light a scent you love: incense, a candle or an oil'], ['senses', 'A song you love, at full volume'], ['senses', 'A slow massage for your hands and feet, with oil'], ['senses', 'A face mask and ten minutes of silence'],
  ['nature', 'Watch the sunset, or the Moon rising'], ['nature', 'Ten minutes with bare feet on grass or sand'], ['nature', 'A walk with no destination'], ['nature', 'Buy or pick a flower for yourself'], ['nature', 'Sit in the sun with your eyes closed'],
  ['play', 'Dance to three songs in your living room'], ['play', 'Twenty minutes of something that makes you laugh'], ['play', 'Play something you loved as a child'], ['play', 'Sing out loud in the car or in the shower'], ['play', 'Colour, draw or doodle for fifteen minutes'],
  ['treat', 'A treat you love, without guilt'], ['treat', 'Order or cook your favourite dish tonight'], ['treat', 'Something small you have been wanting, within a budget you choose'], ['treat', 'Fresh fruit, beautifully cut, just for you'], ['treat', 'Dress up for no reason at all'],
  ['connect', 'Call someone who makes you laugh'], ['connect', 'Send a voice message to someone you miss'], ['connect', 'Plan a date with someone dear, or just with you'], ['connect', 'A long hug: a pet, a person or a soft blanket'], ['connect', 'Write a thank-you note to yourself'],
  ['dream', 'Make a wish list for the next Moon'], ['dream', 'Look at photos of a place you love'], ['dream', 'Plan a small adventure for this week'], ['dream', 'Ten minutes making a board of your dreams'], ['dream', 'Read a chapter of something just for pleasure'],
  ['gold', 'A whole free evening: no tasks, only what you love', 1], ['gold', 'A special outing on your next free day', 1], ['gold', 'A massage, a spa or a beauty treat, booked for you', 1], ['gold', 'A new book, plant or crystal that calls you', 1], ['gold', 'A slow morning in bed, with breakfast', 1]];
MJ.RWK = {rest: 'REST', senses: 'SENSES', nature: 'NATURE', play: 'PLAY', treat: 'TREAT', connect: 'CONNECTION', dream: 'DREAM', gold: 'GOLDEN REWARD'};

/* the energy of a task (Plan) */
MJ.KINDN = {begin: 'Begin', connect: 'Connect', finish: 'Finish', reflect: 'Reflect', care: 'Care'};

/* seals of the 28 days: [id, symbol, colour, name, how] */
MJ.SEALS = [['axis', '☽', '#6A4FC8', 'Guardian of the Axis', '20 nights at the Axis'], ['clear', '✧', '#4DB3A9', 'Clear sky', 'Clarity 4 or more'],
  ['play', '♀', '#E58BD0', 'Joyful spirit', '40 moments of play'], ['reward', '♡', '#D66AB8', 'Self-love', '10 rewards taken'],
  ['tasks', '✓', '#5C7BD9', 'Dreams in motion', '20 tasks done'], ['notes', '◐', '#8F7FE0', 'Moon listener', '10 Moon notes'],
  ['weeks', '☉', '#D9A441', 'Weekly ritual', '3 weekly reviews'], ['letter', '✉', '#B07BE0', 'Time traveller', 'A Quantum letter'],
  ['hunt', '✦', '#C98A2E', 'Treasure hunter', '3 surprises found'], ['prac', '❀', '#4DA39A', 'Body wisdom', '20 practices']];
/* hidden surprises: [kind, gift] */
MJ.SURP = [['A WHISPER FROM THE MOON', 'You are allowed to go slowly and still arrive.'], ['A TINY RITUAL', 'Put your hand on your heart and say thank you three times: to your body, your path and today.'],
  ['A GOLDEN PERMISSION', 'Today you may say no to one thing without explaining why.'], ['A MOON SECRET', 'The Moon moves away from the Earth about 3.8 cm every year, and still pulls the oceans. Distance does not end a bond.'],
  ['A GIFT FOR YOUR SENSES', 'Find one scent you love today and breathe it slowly, five times.'], ['A WHISPER FROM THE MOON', 'What you planted in silence is growing, even when you cannot see it.'],
  ['A TINY RITUAL', 'Drink a glass of water by a window and look at the sky for one minute.'], ['A GOLDEN PERMISSION', 'Today you may rest before you are tired.'],
  ['A STAR SECRET', 'The light of some stars you see tonight left them before you were born. You are made of that same old light.'], ['A GIFT OF JOY', 'Play your favourite song from when you were fifteen. Dance if you want.'],
  ['A WHISPER FROM THE MOON', 'Your rhythm is not late. It is yours.'], ['A TINY RITUAL', 'Write one word that you want to feel this week and keep it in your pocket.'],
  ['A GOLDEN PERMISSION', 'Today you may ask for help, and receive it.'], ['A MOON SECRET', 'We always see the same face of the Moon. There is a whole side of her that only the stars know.'],
  ['A GIFT OF JOY', 'Send a message to someone just to say you thought of them.'], ['A WHISPER FROM THE MOON', 'Every ending in the sky is also a beginning.'],
  ['A TINY RITUAL', 'Before you sleep, name three small things that went well today.'], ['A GOLDEN PERMISSION', 'Today you may change your mind.'],
  ['A STAR SECRET', 'There are more stars in the universe than grains of sand on all the beaches of the Earth. There is room for every dream.'], ['A GIFT FOR YOUR SENSES', 'Eat one thing today very slowly, as if it were the first time.'],
  ['A WHISPER FROM THE MOON', 'You do not have to shine every night. The Moon does not.'], ['A GIFT OF JOY', 'Buy or pick one flower, only for you.'],
  ['A TINY RITUAL', 'Stand barefoot for one minute and feel the ground holding you.'], ['A GOLDEN PERMISSION', 'Today you may celebrate something small, out loud.']];
