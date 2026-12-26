/** How a line is set on the page, as in the original. */
export type ScriptLine = [
  as: 'title' | 'by' | 'number' | 'action' | 'name' | 'aside' | 'speech' | 'cut',
  text: string,
];

/**
 * The excerpt of Tokyo Nowaru that Vithesh cleared for the site, word for word from the PDF in
 * docs/private/reference/tokyo-nowaru/. Its slips are the original's: correct nothing, add nothing.
 * The last two sheets are blank on purpose. Its own file, so the wall loads without it.
 */
export const pages: ScriptLine[][] = [
  [
    ['title', 'TOKYO NOWARU'],
    ['by', 'Written by'],
    ['by', 'Vithesh Akula'],
  ],
  [
    ['action', 'INT.SHIBUYA POLICE STATION - MAIN ROOM - MID NIGHT'],
    ['action', 'A police officer, a man in his late 30s with a stern expression, walks purposefully through the room, water dripping from his coat, his footsteps echoing against the tiled floor. He approaches the sergeant of the station, who is seated at his desk, reviewing paperwork.'],
    ['cut', 'MATCH CUT TO:'],
    ['action', "INT. POLICE STATION - SERGEANT TAKERU'S ROOM-MID NIGHT"],
    ['action', 'Sergeant Takeru, a man in his late 50s, a no non-sense officer, sits behind his cluttered desk, illuminated by the soft glow of a desk lamp. He looks up as the police officer enters, acknowledging him with a nod.'],
    ['name', 'SERGEANT TAKERU'],
    ['aside', '(in Japanese; subtitled)'],
    ['speech', 'What is it now?'],
    ['action', 'The patrol officer, his expression grave, responds in hushed tones."'],
    ['name', 'THE PATROL OFFICER'],
    ['aside', '(in Japanese; subtitled)'],
    ['speech', 'In Shibuya market, I encountered a woman who alleges to have recognized the suspect from the Ishikawa case.'],
    ['action', "Sergeant Takeru's brow furrows as he listens intently."],
    ['name', 'SERGEANT TAKERU'],
    ['aside', '(in Japanese; subtitled)'],
    ['speech', 'What were her exact words?'],
    ['action', 'The The Patrol Officer pauses, choosing his words carefully.'],
    ['name', 'THE PATROL OFFICER'],
    ['aside', '(in Japanese; subtitled)'],
    ['speech', 'She seemed distressed and visibly shaken. She claimed to recognize the man from the case.'],
    ['action', "Sergeant Takeru's eyes narrow with concern, and he rises from his chair with determination."],
  ],
  [
    ['number', '2.'],
    ['name', 'SERGEANT TAKERU'],
    ['aside', '(in Japanese; subtitled)'],
    ['speech', 'Where is she now?'],
    ['action', 'The The Patrol Officer responds promptly, maintaining his composure.'],
    ['name', 'THE PATROL OFFICER'],
    ['aside', '(in Japanese; subtitled)'],
    ['speech', "She's currently in the waiting area, sir. I've ensured her comfort and she's awaiting further instruction."],
    ['action', 'Sergeant Takeru nods approvingly, then gestures for the The Patrol Officer to accompany him.'],
    ['name', 'SERGEANT TAKERU'],
    ['aside', '(in Japanese; subtitled)'],
    ['speech', "Maintain alertness. I'll personally handle this matter. Inform this to Detective Ryota Yamamoto immediately and ask him to join me in the waiting area."],
    ['action', 'The Patrol Officer acknowledges the order with a sharp salute before quickly leaving to carry out his instructions.'],
    ['action', 'Sergeant Takeru strides purposefully out of his office, his mind already formulating a plan of action as he heads towards the waiting area, prepared to confront the new lead in the Ishikawa case.'],
    ['action', 'Sergeant Takeru, his gaze piercing through the see-through door, observes Prerna as she is seated in the waiting area, he notices a worried expression in her eyes.'],
    ['cut', 'CUT TO:'],
    ['action', 'I/E. POLICE STATION - MIDNIGHT - THUNDER STORM'],
    ['action', 'The Patrol Officer walks towards the main entrance of the Police Station, Bright light strikes showing the silhouette of a man leaning on the main door from outside, followed by a loud sound of THUNDER.'],
    ['action', 'As the Patrolling Officer steps outside, the rain pours down heavily, drenching everything in its path.'],
  ],
  [],
  [],
];
