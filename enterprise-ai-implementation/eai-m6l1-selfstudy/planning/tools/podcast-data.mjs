// The podcast of chapter 2: a new studio and cast for this lesson (Julia and Victor). Script draft 1, 28 Dec 2026.
export const cards = [
  ['Whose account is it?', 'An agent needs its own identity.'],
  ['When someone leaves', 'Their agents’ access closes too.'],
  ['Not against innovation', 'They answer for tomorrow morning.'],
  ['Feeling safe is not control', '70% feel safe. 15% have an automatic stop.', 'Gartner, November 16, 2026'],
  ['Come as a partner', 'Say what happens when it goes wrong.'],
];
// 30 Dec 2026: lines 12 to 18 come from the first full recording (same voices); the two names were cut out of lines 17 and 18.
// [speaker, line, card that comes up]
export const lines = [
  ['JULIA', 'Hi everyone, and welcome back! I’m Julia, and with me today is Victor. Victor is a security lead. He checks AI systems before they go live, and when something breaks at night, it’s his phone that rings. Hi, Victor!'],
  ['VICTOR', 'Hi, Julia. Good to be here. And awake.'],
  ['JULIA', '[laughs] So let’s start there. What’s the call you still remember?'],
  ['VICTOR', 'My phone rang at fourteen minutes past two. Somebody had just been given administrator access, and nobody on my team had done it. So I opened the log, and there was one line, with one name on it. Anna’s.'],
  ['JULIA', 'Okay, so you call Anna.'],
  ['VICTOR', 'I called Anna, and I woke her up. She’d been asleep for hours. It was her agent. She’d built it to handle access requests, and it was running on her account, so in the log the two of them looked exactly the same.', 1],
  ['JULIA', 'Wait, so you couldn’t tell a person from an agent?'],
  ['VICTOR', 'No, and that’s what kept me up afterwards. If the agent has its own identity, I can see that it was the agent, I know who it belongs to, and I can switch it off without locking Anna out of her own job.'],
  ['JULIA', 'And what if Anna leaves the company?'],
  ['VICTOR', 'Then her agent stays behind, still running, and nobody remembers it’s there. So when a person leaves, somebody has to close their agents’ access as well.', 2],
  ['JULIA', 'I have to push back a little, though. People hear this and think, here comes IT to say no again.'],
  ['VICTOR', '[laughs] I hear that a lot. But I’m not against any of it. I’m the one who has to make sure payroll works tomorrow morning, that’s all.', 3],
  ['JULIA', 'And do most companies feel they have this under control?'],
  ['VICTOR', 'They do feel that way, which is the funny part. Most of the people who run these systems say their agents are safe. But when you ask who has something that stops an agent automatically, very few hands go up.', 4],
  ['JULIA', 'So if I’m the one bringing you an agent, what do you want to hear from me?'],
  ['VICTOR', 'Don’t start with how clever it is. Tell me what happens when it gets something wrong, how far that can go, and who can stop it. If you come in with that, I’m already on your side.', 5],
  ['JULIA', 'I love that. Thank you so much. Go and get some sleep.'],
  ['VICTOR', 'I’ll try. And thank you all for listening.'],
];
export const words = lines.reduce((a, l) => a + l[1].replace(/\[.*?\]/g, '').split(/\s+/).filter(Boolean).length, 0);
