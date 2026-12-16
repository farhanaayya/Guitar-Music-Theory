import type { DifficultyLevel, GameId, QuestionItem, VocabularyTerm } from '../types';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildStaticQuestions(vocabulary: VocabularyTerm[]): QuestionItem[] {
  const questions: QuestionItem[] = [
    // =====================================================
    // GAME 1: TREBLE CLEF NOTE DETECTIVE
    // =====================================================
    {
      id: 'g1-line-e4',
      gameId: 'note-detective',
      activityTitle: 'Identify Treble Lines',
      prompt: 'Which note sits on the 1st (bottom) line of the treble staff?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['e/4'], duration: 'w' }] },
      options: ['E4', 'F4', 'G4', 'C4'],
      correctAnswer: 'E4',
      audioNotes: [{ pitch: 'e/4', durationBeats: 2 }],
      explanation: 'Treble staff lines from bottom to top are E – G – B – D – F. The bottom line is E4.',
    },
    {
      id: 'g1-line-b4',
      gameId: 'note-detective',
      activityTitle: 'Identify Treble Lines',
      prompt: 'Name the note sitting on the 3rd (middle) line of the treble staff.',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['b/4'], duration: 'w' }] },
      options: ['B4', 'A4', 'D5', 'G4'],
      correctAnswer: 'B4',
      audioNotes: [{ pitch: 'b/4', durationBeats: 2 }],
      explanation: 'The middle line (line 3) of the treble clef is B4 (E – G – B – D – F).',
    },
    {
      id: 'g1-line-f5',
      gameId: 'note-detective',
      activityTitle: 'Identify Treble Lines',
      prompt: 'Which note is on the 5th (top) line of the treble staff?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['f/5'], duration: 'w' }] },
      options: ['F5', 'E5', 'G5', 'D5'],
      correctAnswer: 'F5',
      audioNotes: [{ pitch: 'f/5', durationBeats: 2 }],
      explanation: 'The 5th line at the top of the treble staff is F5 (E – G – B – D – F).',
    },
    {
      id: 'g1-space-a4',
      gameId: 'note-detective',
      activityTitle: 'Name Lines & Spaces',
      prompt: 'Identify this note in the 2nd space of the treble staff.',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['a/4'], duration: 'h' }] },
      options: ['A4', 'F4', 'C5', 'G4'],
      correctAnswer: 'A4',
      audioNotes: [{ pitch: 'a/4', durationBeats: 2 }],
      explanation: 'Treble staff spaces from bottom to top spell F – A – C – E. Space 2 is A4.',
    },
    {
      id: 'g1-space-c5',
      gameId: 'note-detective',
      activityTitle: 'Name Lines & Spaces',
      prompt: 'Which space note is shown on the treble staff?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['c/5'], duration: 'h' }] },
      options: ['C5', 'E5', 'A4', 'D5'],
      correctAnswer: 'C5',
      audioNotes: [{ pitch: 'c/5', durationBeats: 2 }],
      explanation: 'Space 3 from the bottom is C5 (F – A – C – E).',
    },
    {
      id: 'g1-ledger-c4',
      gameId: 'note-detective',
      activityTitle: 'Ledger Line Notes',
      prompt: 'Identify this famous note sitting on one ledger line below the treble staff.',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['c/4'], duration: 'w' }] },
      options: ['C4 (Middle C)', 'A3', 'D4', 'E4'],
      correctAnswer: 'C4 (Middle C)',
      audioNotes: [{ pitch: 'c/4', durationBeats: 2 }],
      explanation: 'C4 (Middle C) sits on the first ledger line below the treble staff.',
    },
    {
      id: 'g1-ledger-a3',
      gameId: 'note-detective',
      activityTitle: 'Ledger Line Notes',
      prompt: 'Which note sits on the second ledger line below the treble staff?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: { notes: [{ keys: ['a/3'], duration: 'w' }] },
      options: ['A3', 'C4 (Middle C)', 'B3', 'G3'],
      correctAnswer: 'A3',
      audioNotes: [{ pitch: 'a/3', durationBeats: 2 }],
      explanation: 'Going down below Middle C (C4), the space below is B3, and the next ledger line is A3.',
    },
    {
      id: 'g1-ledger-a5',
      gameId: 'note-detective',
      activityTitle: 'Ledger Line Notes',
      prompt: 'Identify the note on one ledger line above the treble staff.',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: { notes: [{ keys: ['a/5'], duration: 'w' }] },
      options: ['A5', 'G5', 'F5', 'C6'],
      correctAnswer: 'A5',
      audioNotes: [{ pitch: 'a/5', durationBeats: 2 }],
      explanation: 'Above the top line F5 is the space G5, and the first ledger line above the staff is A5.',
    },
    {
      id: 'g1-accidental-sharp',
      gameId: 'note-detective',
      activityTitle: 'Identify Accidentals',
      prompt: 'Look at the symbol in front of this F note. What is its full name?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: { notes: [{ keys: ['f#/4'], duration: 'w', accidentals: ['#'] }] },
      options: ['F sharp (F#)', 'F flat (Fb)', 'F natural (Fn)', 'G flat (Gb)'],
      correctAnswer: 'F sharp (F#)',
      audioNotes: [{ pitch: 'f#/4', durationBeats: 2 }],
      explanation: 'The sharp sign (#) raises the pitch by one semitone, making this F#4.',
    },
    {
      id: 'g1-accidental-flat',
      gameId: 'note-detective',
      activityTitle: 'Identify Accidentals',
      prompt: 'Which accidental is shown before this B note?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: { notes: [{ keys: ['bb/4'], duration: 'w', accidentals: ['b'] }] },
      options: ['Flat (Bb)', 'Sharp (B#)', 'Natural (Bn)', 'Tie'],
      correctAnswer: 'Flat (Bb)',
      audioNotes: [{ pitch: 'bb/4', durationBeats: 2 }],
      explanation: 'The flat sign (b) lowers a note by one semitone, making this Bb4.',
    },
    {
      id: 'g1-accidental-natural',
      gameId: 'note-detective',
      activityTitle: 'Identify Accidentals',
      prompt: 'What does the sign in front of the second note do?',
      interactionType: 'multiple-choice',
      difficulty: 'exam',
      staff: {
        notes: [
          { keys: ['f#/4'], duration: 'h', accidentals: ['#'] },
          { keys: ['f/4'], duration: 'h', accidentals: ['n'] },
        ],
      },
      options: [
        'Natural sign — cancels the sharp and returns F# to F',
        'Sharp sign — raises F another semitone',
        'Flat sign — lowers F by one tone',
        'Accent — plays the note louder',
      ],
      correctAnswer: 'Natural sign — cancels the sharp and returns F# to F',
      audioNotes: [
        { pitch: 'f#/4', durationBeats: 1.5 },
        { pitch: 'f/4', durationBeats: 1.5 },
      ],
      explanation: 'A natural sign cancels a previous sharp or flat and restores the note to its natural pitch.',
    },
    {
      id: 'g1-click-c4',
      gameId: 'note-detective',
      activityTitle: 'Write Notes on the Staff',
      prompt: 'Click directly on the treble staff to place C4 (Middle C).',
      interactionType: 'staff-click',
      difficulty: 'easy',
      staff: { notes: [] },
      correctAnswer: 'c/4',
      audioNotes: [{ pitch: 'c/4', durationBeats: 2 }],
      explanation: 'C4 (Middle C) sits on the first ledger line just below the bottom line (E4) of the treble staff.',
    },
    {
      id: 'g1-click-g4',
      gameId: 'note-detective',
      activityTitle: 'Write Notes on the Staff',
      prompt: 'Click on the treble staff to place G4 (the G-clef line!).',
      interactionType: 'staff-click',
      difficulty: 'easy',
      staff: { notes: [] },
      correctAnswer: 'g/4',
      audioNotes: [{ pitch: 'g/4', durationBeats: 2 }],
      explanation: 'The treble clef curls around Line 2 from the bottom — that line is G4!',
    },
    {
      id: 'g1-click-a5',
      gameId: 'note-detective',
      activityTitle: 'Write Ledger Line Notes',
      prompt: 'Click on the treble staff to place A5 (one ledger line above the staff).',
      interactionType: 'staff-click',
      difficulty: 'exam',
      staff: { notes: [] },
      correctAnswer: 'a/5',
      audioNotes: [{ pitch: 'a/5', durationBeats: 2 }],
      explanation: 'A5 sits on the first ledger line above the top line (F5).',
    },
    {
      id: 'g1-missing-note',
      gameId: 'note-detective',
      activityTitle: 'Complete Missing Notes',
      prompt: 'In this rising pattern C4 – D4 – ? – F4, which note completes the highlighted gap?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        notes: [
          { keys: ['c/4'], duration: 'q' },
          { keys: ['d/4'], duration: 'q' },
          { keys: ['e/4'], duration: 'q', color: '#F97316', annotation: '?' },
          { keys: ['f/4'], duration: 'q' },
        ],
      },
      options: ['E4 (Line 1)', 'G4 (Line 2)', 'B3', 'A4 (Space 2)'],
      correctAnswer: 'E4 (Line 1)',
      audioNotes: [
        { pitch: 'c/4', durationBeats: 1 },
        { pitch: 'd/4', durationBeats: 1 },
        { pitch: 'e/4', durationBeats: 1 },
        { pitch: 'f/4', durationBeats: 1 },
      ],
      explanation: 'Between D4 (space below the staff) and F4 (space 1) is E4 on the bottom line.',
    },

    // =====================================================
    // GAME 2: KEY SIGNATURE & SCALE MASTER
    // =====================================================
    {
      id: 'g2-keysig-g',
      gameId: 'scales-keys',
      activityTitle: 'Identify Key Signatures',
      prompt: 'Which major scale uses this key signature with 1 sharp (F#)?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { keySignature: 'G', notes: [{ keys: ['g/4'], duration: 'w' }] },
      options: ['G Major', 'C Major', 'F Major', 'A Harmonic Minor'],
      correctAnswer: 'G Major',
      audioNotes: [{ pitch: 'g/4', durationBeats: 2 }],
      explanation: 'G Major has 1 sharp in its key signature: F#.',
    },
    {
      id: 'g2-keysig-f',
      gameId: 'scales-keys',
      activityTitle: 'Identify Key Signatures',
      prompt: 'This key signature has 1 flat (Bb). Which major key does it represent?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { keySignature: 'F', notes: [{ keys: ['f/4'], duration: 'w' }] },
      options: ['F Major', 'G Major', 'C Major', 'A Minor'],
      correctAnswer: 'F Major',
      audioNotes: [{ pitch: 'f/4', durationBeats: 2 }],
      explanation: 'F Major (and its relative minor, D minor) has 1 flat (Bb) in the key signature.',
    },
    {
      id: 'g2-keysig-dminor',
      gameId: 'scales-keys',
      activityTitle: 'Minor Key Signatures',
      prompt: 'Which minor key in ANZCA Grade One shares the 1-flat (Bb) key signature with F Major?',
      interactionType: 'multiple-choice',
      difficulty: 'exam',
      staff: { keySignature: 'F', notes: [{ keys: ['d/4'], duration: 'w' }] },
      options: ['D Minor', 'A Minor', 'G Major', 'C Major'],
      correctAnswer: 'D Minor',
      audioNotes: [{ pitch: 'd/4', durationBeats: 2 }],
      explanation: 'D Minor is the relative minor of F Major, so it uses 1 flat (Bb). A Minor has no sharps or flats.',
    },
    {
      id: 'g2-scale-aminor',
      gameId: 'scales-keys',
      activityTitle: 'Identify Scale Notation',
      prompt: 'Look at the key signature (none) and the raised G# accidental on the 7th degree. Which scale is shown?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        keySignature: 'Am',
        notes: [
          { keys: ['a/4'], duration: 'q', annotation: '1' },
          { keys: ['b/4'], duration: 'q', annotation: '2' },
          { keys: ['c/5'], duration: 'q', annotation: '3' },
          { keys: ['d/5'], duration: 'q', annotation: '4' },
          { keys: ['e/5'], duration: 'q', annotation: '5' },
          { keys: ['f/5'], duration: 'q', annotation: '6' },
          { keys: ['g#/5'], duration: 'q', accidentals: ['#'], color: '#7C3AED', annotation: '7' },
          { keys: ['a/5'], duration: 'q', annotation: '8' },
        ],
      },
      options: ['A Harmonic Minor', 'C Major', 'G Major', 'F Major'],
      correctAnswer: 'A Harmonic Minor',
      audioNotes: [
        { pitch: 'a/4', durationBeats: 0.7 },
        { pitch: 'b/4', durationBeats: 0.7 },
        { pitch: 'c/5', durationBeats: 0.7 },
        { pitch: 'd/5', durationBeats: 0.7 },
        { pitch: 'e/5', durationBeats: 0.7 },
        { pitch: 'f/5', durationBeats: 0.7 },
        { pitch: 'g#/5', durationBeats: 0.7 },
        { pitch: 'a/5', durationBeats: 1.2 },
      ],
      explanation: 'A Harmonic Minor has no sharps or flats in the key signature, and raises the 7th note (G) to G# with an accidental.',
    },
    {
      id: 'g2-major-pattern',
      gameId: 'scales-keys',
      activityTitle: 'Tone & Semitone Patterns',
      prompt: 'What is the tone and semitone pattern of every Major scale?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        keySignature: 'C',
        notes: [
          { keys: ['c/4'], duration: 'q', annotation: '1' },
          { keys: ['d/4'], duration: 'q', annotation: '2' },
          { keys: ['e/4'], duration: 'q', annotation: '3' },
          { keys: ['f/4'], duration: 'q', annotation: '4' },
          { keys: ['g/4'], duration: 'q', annotation: '5' },
          { keys: ['a/4'], duration: 'q', annotation: '6' },
          { keys: ['b/4'], duration: 'q', annotation: '7' },
          { keys: ['c/5'], duration: 'q', annotation: '8' },
        ],
      },
      options: [
        'T – T – S – T – T – T – S',
        'T – S – T – T – S – T½ – S',
        'T – T – T – S – T – T – S',
        'S – T – T – S – T – T – T',
      ],
      correctAnswer: 'T – T – S – T – T – T – S',
      explanation: 'All major scales follow Tone – Tone – Semitone – Tone – Tone – Tone – Semitone (semitones between degrees 3–4 and 7–8).',
    },
    {
      id: 'g2-harmonic-pattern',
      gameId: 'scales-keys',
      activityTitle: 'Tone & Semitone Patterns',
      prompt: 'In A Harmonic Minor, where does the special "Tone and a half" step occur?',
      interactionType: 'multiple-choice',
      difficulty: 'exam',
      staff: {
        notes: [
          { keys: ['e/5'], duration: 'h', annotation: '5' },
          { keys: ['f/5'], duration: 'h', color: '#F97316', annotation: '6' },
          { keys: ['g#/5'], duration: 'h', accidentals: ['#'], color: '#F97316', annotation: '7' },
          { keys: ['a/5'], duration: 'h', annotation: '8' },
        ],
      },
      options: [
        'Between degree 6 (F) and degree 7 (G#)',
        'Between degree 2 (B) and degree 3 (C)',
        'Between degree 1 (A) and degree 2 (B)',
        'Between degree 7 (G#) and degree 8 (A)',
      ],
      correctAnswer: 'Between degree 6 (F) and degree 7 (G#)',
      audioNotes: [
        { pitch: 'f/5', durationBeats: 1 },
        { pitch: 'g#/5', durationBeats: 1.5 },
      ],
      explanation: 'A Harmonic Minor follows T – S – T – T – S – T½ – S. Raising G to G# creates a tone and a half between F (6) and G# (7).',
    },
    {
      id: 'g2-degree-number',
      gameId: 'scales-keys',
      activityTitle: 'Scale Degree Numbers',
      prompt: 'In F Major, what scale degree number is the highlighted note Bb?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        keySignature: 'F',
        notes: [
          { keys: ['f/4'], duration: 'q', annotation: '1' },
          { keys: ['g/4'], duration: 'q', annotation: '2' },
          { keys: ['a/4'], duration: 'q', annotation: '3' },
          { keys: ['b/4'], duration: 'q', color: '#7C3AED', annotation: '?' },
          { keys: ['c/5'], duration: 'q', annotation: '5' },
        ],
      },
      options: ['4', '3', '5', '6'],
      correctAnswer: '4',
      audioNotes: [
        { pitch: 'f/4', durationBeats: 0.7 },
        { pitch: 'g/4', durationBeats: 0.7 },
        { pitch: 'a/4', durationBeats: 0.7 },
        { pitch: 'bb/4', durationBeats: 1.2 },
      ],
      explanation: 'Counting up from F (1): F(1) – G(2) – A(3) – Bb(4). Bb is the 4th degree of F major.',
    },
    {
      id: 'g2-wrong-note-scale',
      gameId: 'scales-keys',
      activityTitle: 'Spot the Wrong Note',
      prompt: 'This is meant to be an ascending G Major scale (written without key signature). Which note is wrong?',
      interactionType: 'multiple-choice',
      difficulty: 'exam',
      staff: {
        notes: [
          { keys: ['g/4'], duration: 'q' },
          { keys: ['a/4'], duration: 'q' },
          { keys: ['b/4'], duration: 'q' },
          { keys: ['c/5'], duration: 'q' },
          { keys: ['d/5'], duration: 'q' },
          { keys: ['e/5'], duration: 'q' },
          { keys: ['f/5'], duration: 'q', color: '#DC2626' },
          { keys: ['g/5'], duration: 'q' },
        ],
      },
      options: ['F5 should be F#5', 'C5 should be C#5', 'B4 should be Bb4', 'E5 should be Eb5'],
      correctAnswer: 'F5 should be F#5',
      explanation: 'G Major needs F# as its 7th degree so that there is a semitone between degrees 7 (F#) and 8 (G).',
    },
    {
      id: 'g2-missing-scale-note',
      gameId: 'scales-keys',
      activityTitle: 'Complete Incomplete Scale',
      prompt: 'Complete the missing 7th note of this ascending G Major scale by clicking it on the staff (assume F# key signature).',
      interactionType: 'staff-click',
      difficulty: 'intermediate',
      staff: {
        keySignature: 'G',
        notes: [
          { keys: ['g/4'], duration: 'q' },
          { keys: ['a/4'], duration: 'q' },
          { keys: ['b/4'], duration: 'q' },
          { keys: ['c/5'], duration: 'q' },
          { keys: ['d/5'], duration: 'q' },
          { keys: ['e/5'], duration: 'q' },
        ],
      },
      correctAnswer: 'f/5',
      audioNotes: [
        { pitch: 'g/4', durationBeats: 0.6 },
        { pitch: 'a/4', durationBeats: 0.6 },
        { pitch: 'b/4', durationBeats: 0.6 },
        { pitch: 'c/5', durationBeats: 0.6 },
        { pitch: 'd/5', durationBeats: 0.6 },
        { pitch: 'e/5', durationBeats: 0.6 },
        { pitch: 'f#/5', durationBeats: 0.8 },
        { pitch: 'g/5', durationBeats: 1 },
      ],
      explanation: 'After E5 (4th space) comes F5 (5th line) — with the G major key signature, that F5 line is F#5!',
    },

    // =====================================================
    // GAME 3: RHYTHM & TIME SIGNATURE CHALLENGE
    // =====================================================
    {
      id: 'g3-dotted-crotchet',
      gameId: 'rhythm-time',
      activityTitle: 'Grade One Note Values',
      prompt: 'How many crotchet beats is a dotted crotchet worth?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['b/4'], duration: 'qd' }] },
      options: ['1½ beats', '2 beats', '3 beats', '½ beat'],
      correctAnswer: '1½ beats',
      explanation: 'A crotchet = 1 beat. A dot adds half the note’s value (½ beat), so a dotted crotchet = 1½ beats.',
    },
    {
      id: 'g3-quaver-rest',
      gameId: 'rhythm-time',
      activityTitle: 'Match Rests & Notes',
      prompt: 'Which rest is shown on the staff, and how many beats of silence is it?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['b/4'], duration: '8r' }] },
      options: ['Quaver rest (½ beat)', 'Crotchet rest (1 beat)', 'Minim rest (2 beats)', 'Semibreve rest (whole bar)'],
      correctAnswer: 'Quaver rest (½ beat)',
      explanation: 'This flagged rest is a quaver rest, worth ½ of a crotchet beat.',
    },
    {
      id: 'g3-whole-bar-silence',
      gameId: 'rhythm-time',
      activityTitle: 'Whole Bar of Silence',
      prompt: 'In 3/4 time, what does this hanging rest represent?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: { timeSignature: '3/4', notes: [{ keys: ['b/4'], duration: 'wr' }] },
      options: [
        'A whole bar of silence (3 beats in 3/4)',
        '4 beats (illegal in 3/4 time)',
        'Half a beat of silence',
        '2 beats of silence',
      ],
      correctAnswer: 'A whole bar of silence (3 beats in 3/4)',
      explanation: 'A semibreve rest hanging from line 4 represents a whole bar of silence in ANY time signature (2/4, 3/4, or 4/4).',
    },
    {
      id: 'g3-common-time',
      gameId: 'rhythm-time',
      activityTitle: 'Time Signatures',
      prompt: 'What does the "C" symbol at the start of this bar mean?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        timeSignature: 'C',
        notes: [
          { keys: ['g/4'], duration: 'q' },
          { keys: ['g/4'], duration: 'q' },
          { keys: ['g/4'], duration: 'q' },
          { keys: ['g/4'], duration: 'q' },
        ],
      },
      options: [
        'Common time — 4 crotchet beats per bar (4/4)',
        'C major scale',
        '2 crotchet beats per bar (2/4)',
        '3 crotchet beats per bar (3/4)',
      ],
      correctAnswer: 'Common time — 4 crotchet beats per bar (4/4)',
      explanation: 'The C symbol stands for Common Time, which is identical to 4/4 (Simple quadruple time).',
    },
    {
      id: 'g3-simple-triple',
      gameId: 'rhythm-time',
      activityTitle: 'Time Signature Terms',
      prompt: 'Which musical term describes 3/4 time?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        timeSignature: '3/4',
        notes: [
          { keys: ['c/5'], duration: 'q' },
          { keys: ['b/4'], duration: 'q' },
          { keys: ['a/4'], duration: 'q' },
        ],
      },
      options: ['Simple triple', 'Simple duple', 'Simple quadruple', 'Compound duple'],
      correctAnswer: 'Simple triple',
      explanation: '2/4 is Simple duple (2 beats), 3/4 is Simple triple (3 beats), and 4/4 or C is Simple quadruple (4 beats).',
    },
    {
      id: 'g3-divide-notes',
      gameId: 'rhythm-time',
      activityTitle: 'Divide Notes into Lesser Values',
      prompt: 'How many quavers (½ beat each) equal ONE dotted crotchet (1½ beats)?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: { notes: [{ keys: ['a/4'], duration: 'qd' }] },
      options: ['3 quavers', '2 quavers', '4 quavers', '6 quavers'],
      correctAnswer: '3 quavers',
      explanation: '1½ beats ÷ ½ beat = 3 quavers!',
    },
    {
      id: 'g3-bar-correctness',
      gameId: 'rhythm-time',
      activityTitle: 'Check Bar Accuracy',
      prompt: 'Is this 4/4 bar rhythmically correct?',
      interactionType: 'multiple-choice',
      difficulty: 'exam',
      staff: {
        timeSignature: '4/4',
        autoBeam: true,
        notes: [
          { keys: ['g/4'], duration: 'qd' },
          { keys: ['a/4'], duration: '8' },
          { keys: ['b/4'], duration: 'h' },
        ],
      },
      options: [
        'Yes — 1½ + ½ + 2 = 4 beats',
        'No — it has 3½ beats',
        'No — it has 4½ beats',
        'No — dotted crotchets cannot be in 4/4',
      ],
      correctAnswer: 'Yes — 1½ + ½ + 2 = 4 beats',
      audioNotes: [
        { pitch: 'g/4', durationBeats: 1.5 },
        { pitch: 'a/4', durationBeats: 0.5 },
        { pitch: 'b/4', durationBeats: 2 },
      ],
      explanation: 'Dotted crotchet (1½) + quaver (½) + minim (2) adds up to exactly 4 crotchet beats!',
    },
    {
      id: 'g3-builder-34',
      gameId: 'rhythm-time',
      activityTitle: 'Build a Rhythm Bar',
      prompt: 'Drag or tap notes/rests to fill a complete 3/4 bar (exactly 3 crotchet beats).',
      interactionType: 'rhythm-builder',
      difficulty: 'easy',
      targetKey: '3/4',
      targetBeats: 3,
      correctAnswer: '3',
      explanation: 'Any combination whose beat values sum to 3 beats completes a 3/4 bar (for example: Minim + Crotchet, or Dotted Minim, or 3 Crotchets).',
    },
    {
      id: 'g3-builder-44',
      gameId: 'rhythm-time',
      activityTitle: 'Build a Rhythm Bar',
      prompt: 'Fill a complete 4/4 bar (4 beats) — try using at least one Dotted Crotchet (1½) and Quaver (½)!',
      interactionType: 'rhythm-builder',
      difficulty: 'intermediate',
      targetKey: '4/4',
      targetBeats: 4,
      correctAnswer: '4',
      explanation: 'In 4/4 time, the note and rest values in each bar must add up to 4 crotchet beats.',
    },

    // =====================================================
    // GAME 4: INTERVAL ADVENTURE
    // =====================================================
    {
      id: 'g4-interval-3rd-c',
      gameId: 'intervals',
      activityTitle: 'Identify Interval Number',
      prompt: 'Identify the interval number from C4 up to E4 (in C Major).',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        keySignature: 'C',
        notes: [
          { keys: ['c/4'], duration: 'h' },
          { keys: ['e/4'], duration: 'h' },
        ],
      },
      options: ['3rd', '2nd', '4th', '5th'],
      correctAnswer: '3rd',
      audioNotes: [
        { pitch: 'c/4', durationBeats: 1 },
        { pitch: 'e/4', durationBeats: 1.5 },
      ],
      explanation: 'Count every letter name starting with the bottom note: C (1) – D (2) – E (3). It is a 3rd.',
    },
    {
      id: 'g4-interval-5th-g',
      gameId: 'intervals',
      activityTitle: 'Identify Interval Number',
      prompt: 'What interval number is shown above the tonic G4 in G Major?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        keySignature: 'G',
        notes: [
          { keys: ['g/4'], duration: 'h' },
          { keys: ['d/5'], duration: 'h' },
        ],
      },
      options: ['5th', '4th', '6th', '3rd'],
      correctAnswer: '5th',
      audioNotes: [
        { pitch: 'g/4', durationBeats: 1 },
        { pitch: 'd/5', durationBeats: 1.5 },
      ],
      explanation: 'Count lines and spaces from G4 up to D5: G(1)–A(2)–B(3)–C(4)–D(5). It is a 5th.',
    },
    {
      id: 'g4-interval-unison',
      gameId: 'intervals',
      activityTitle: 'Identify Interval Number',
      prompt: 'Two notes are on the exact same pitch (F4 and F4). What is this interval called?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        keySignature: 'F',
        notes: [
          { keys: ['f/4'], duration: 'h' },
          { keys: ['f/4'], duration: 'h' },
        ],
      },
      options: ['Unison (1st)', '2nd', 'Octave (8th)', '3rd'],
      correctAnswer: 'Unison (1st)',
      audioNotes: [
        { pitch: 'f/4', durationBeats: 1 },
        { pitch: 'f/4', durationBeats: 1 },
      ],
      explanation: 'Two notes at the exact same pitch form a Unison (1st).',
    },
    {
      id: 'g4-interval-7th-am',
      gameId: 'intervals',
      activityTitle: 'Intervals in A Harmonic Minor',
      prompt: 'In A Harmonic Minor, what interval number is A4 up to G#5?',
      interactionType: 'multiple-choice',
      difficulty: 'exam',
      staff: {
        keySignature: 'Am',
        notes: [
          { keys: ['a/4'], duration: 'h' },
          { keys: ['g#/5'], duration: 'h', accidentals: ['#'] },
        ],
      },
      options: ['7th', '6th', 'Octave (8th)', '5th'],
      correctAnswer: '7th',
      audioNotes: [
        { pitch: 'a/4', durationBeats: 1 },
        { pitch: 'g#/5', durationBeats: 1.5 },
      ],
      explanation: 'Count letters from A to G: A(1)–B(2)–C(3)–D(4)–E(5)–F(6)–G(7). It is a 7th.',
    },
    {
      id: 'g4-click-4th-f',
      gameId: 'intervals',
      activityTitle: 'Write Interval Above Tonic',
      prompt: 'The tonic F4 is shown in F Major. Click on the staff to place the note a 4th above F4.',
      interactionType: 'staff-click',
      difficulty: 'intermediate',
      staff: {
        keySignature: 'F',
        notes: [{ keys: ['f/4'], duration: 'w' }],
      },
      correctAnswer: 'b/4',
      audioNotes: [
        { pitch: 'f/4', durationBeats: 1 },
        { pitch: 'bb/4', durationBeats: 1.5 },
      ],
      explanation: 'Counting up 4 from F4: F(1)–G(2)–A(3)–B(4). Place the note on Line 3 (which is Bb in F Major).',
    },
    {
      id: 'g4-click-octave-c',
      gameId: 'intervals',
      activityTitle: 'Write Interval Above Tonic',
      prompt: 'Click the note that is an Octave (8th) above C4 (Middle C).',
      interactionType: 'staff-click',
      difficulty: 'easy',
      staff: {
        keySignature: 'C',
        notes: [{ keys: ['c/4'], duration: 'w' }],
      },
      correctAnswer: 'c/5',
      audioNotes: [
        { pitch: 'c/4', durationBeats: 1 },
        { pitch: 'c/5', durationBeats: 1.5 },
      ],
      explanation: 'An octave (8th) above C4 is C5 in the 3rd space of the treble staff.',
    },
    {
      id: 'g4-audio-semitone',
      gameId: 'intervals',
      activityTitle: 'Listen: Tone or Semitone',
      prompt: 'Click "Play Two Notes" and listen carefully! Are E4 and F4 a Tone or a Semitone apart?',
      interactionType: 'tone-semitone-audio',
      difficulty: 'intermediate',
      staff: {
        notes: [
          { keys: ['e/4'], duration: 'h' },
          { keys: ['f/4'], duration: 'h' },
        ],
      },
      options: ['Semitone', 'Tone'],
      correctAnswer: 'Semitone',
      audioNotes: [
        { pitch: 'e/4', durationBeats: 1 },
        { pitch: 'f/4', durationBeats: 1.5 },
      ],
      explanation: 'E to F (and B to C) are natural semitones with no black key between them.',
    },
    {
      id: 'g4-audio-tone',
      gameId: 'intervals',
      activityTitle: 'Listen: Tone or Semitone',
      prompt: 'Listen to these two notes (G4 and A4). Are they a Tone or a Semitone apart?',
      interactionType: 'tone-semitone-audio',
      difficulty: 'easy',
      staff: {
        notes: [
          { keys: ['g/4'], duration: 'h' },
          { keys: ['a/4'], duration: 'h' },
        ],
      },
      options: ['Tone', 'Semitone'],
      correctAnswer: 'Tone',
      audioNotes: [
        { pitch: 'g/4', durationBeats: 1 },
        { pitch: 'a/4', durationBeats: 1.5 },
      ],
      explanation: 'G to A spans two semitones (G → G# → A), which equals 1 Tone.',
    },

    // =====================================================
    // GAME 5: TRIAD BUILDER
    // =====================================================
    {
      id: 'g5-identify-c',
      gameId: 'triads',
      activityTitle: 'Identify Tonic Triad',
      prompt: 'Which tonic triad in root position is shown on the treble staff?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { notes: [{ keys: ['c/4', 'e/4', 'g/4'], duration: 'w' }] },
      options: ['C Major (C–E–G)', 'G Major (G–B–D)', 'F Major (F–A–C)', 'A Minor (A–C–E)'],
      correctAnswer: 'C Major (C–E–G)',
      audioNotes: [
        { pitch: 'c/4', durationBeats: 0.5 },
        { pitch: 'e/4', durationBeats: 0.5 },
        { pitch: 'g/4', durationBeats: 1.5 },
      ],
      explanation: 'The notes from bottom to top are C4, E4, and G4 — the root-position tonic triad of C Major.',
    },
    {
      id: 'g5-identify-am',
      gameId: 'triads',
      activityTitle: 'Identify Tonic Triad',
      prompt: 'Name this root-position tonic triad (all in spaces: A4 – C5 – E5).',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: { notes: [{ keys: ['a/4', 'c/5', 'e/5'], duration: 'w' }] },
      options: ['A Minor (A–C–E)', 'F Major (F–A–C)', 'C Major (C–E–G)', 'G Major (G–B–D)'],
      correctAnswer: 'A Minor (A–C–E)',
      audioNotes: [
        { pitch: 'a/4', durationBeats: 0.5 },
        { pitch: 'c/5', durationBeats: 0.5 },
        { pitch: 'e/5', durationBeats: 1.5 },
      ],
      explanation: 'A4 – C5 – E5 uses the 1st, 3rd, and 5th notes of the A minor scale.',
    },
    {
      id: 'g5-wrong-triad',
      gameId: 'triads',
      activityTitle: 'Find Incorrect Triad Note',
      prompt: 'This is supposed to be the F Major tonic triad (F–A–C). Which note is wrong?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        keySignature: 'F',
        notes: [{ keys: ['f/4', 'b/4', 'c/5'], duration: 'w' }],
      },
      options: ['Middle note should be A4, not B4', 'Bottom note should be G4', 'Top note should be D5', 'All notes are correct'],
      correctAnswer: 'Middle note should be A4, not B4',
      explanation: 'The F Major tonic triad uses degrees 1, 3, and 5: F4 – A4 – C5 (all three in spaces!).',
    },
    {
      id: 'g5-build-g',
      gameId: 'triads',
      activityTitle: 'Build Triad on Staff',
      prompt: 'Click 3 notes on the treble staff to build the G Major tonic triad in root position (G4 – B4 – D5).',
      interactionType: 'multi-note-build',
      difficulty: 'easy',
      targetKey: 'G Major',
      targetNotes: ['g/4', 'b/4', 'd/5'],
      correctAnswer: 'g/4,b/4,d/5',
      audioNotes: [
        { pitch: 'g/4', durationBeats: 0.5 },
        { pitch: 'b/4', durationBeats: 0.5 },
        { pitch: 'd/5', durationBeats: 1.5 },
      ],
      explanation: 'G Major tonic triad in root position sits on three consecutive lines: G4 (line 2), B4 (line 3), and D5 (line 4).',
    },
    {
      id: 'g5-build-f',
      gameId: 'triads',
      activityTitle: 'Build Triad on Staff',
      prompt: 'Click 3 notes on the treble staff to build the F Major tonic triad in root position (F4 – A4 – C5).',
      interactionType: 'multi-note-build',
      difficulty: 'intermediate',
      targetKey: 'F Major',
      targetNotes: ['f/4', 'a/4', 'c/5'],
      correctAnswer: 'f/4,a/4,c/5',
      audioNotes: [
        { pitch: 'f/4', durationBeats: 0.5 },
        { pitch: 'a/4', durationBeats: 0.5 },
        { pitch: 'c/5', durationBeats: 1.5 },
      ],
      explanation: 'F Major tonic triad sits in three consecutive spaces: F4 (space 1), A4 (space 2), and C5 (space 3).',
    },
    {
      id: 'g5-build-am',
      gameId: 'triads',
      activityTitle: 'Build Triad on Staff',
      prompt: 'Click 3 notes on the treble staff to build the A Minor tonic triad in root position (A4 – C5 – E5).',
      interactionType: 'multi-note-build',
      difficulty: 'exam',
      targetKey: 'A Minor',
      targetNotes: ['a/4', 'c/5', 'e/5'],
      correctAnswer: 'a/4,c/5,e/5',
      audioNotes: [
        { pitch: 'a/4', durationBeats: 0.5 },
        { pitch: 'c/5', durationBeats: 0.5 },
        { pitch: 'e/5', durationBeats: 1.5 },
      ],
      explanation: 'A Minor tonic triad uses spaces 2, 3, and 4: A4 – C5 – E5.',
    },

    // =====================================================
    // GAME 6: MELODY TRANSFORMATION LAB
    // =====================================================
    {
      id: 'g6-transpose-c-to-g-mc',
      gameId: 'transposition',
      activityTitle: 'Identify Transposed Melody',
      prompt: 'Original melody in C Major: C4 – D4 – E4 – C4 (degrees 1–2–3–1). Which notes transpose this into G Major?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        keySignature: 'C',
        timeSignature: '4/4',
        notes: [
          { keys: ['c/4'], duration: 'q', annotation: '1' },
          { keys: ['d/4'], duration: 'q', annotation: '2' },
          { keys: ['e/4'], duration: 'q', annotation: '3' },
          { keys: ['c/4'], duration: 'q', annotation: '1' },
        ],
      },
      options: ['G4 – A4 – B4 – G4', 'F4 – G4 – A4 – F4', 'G4 – B4 – D5 – G4', 'A4 – B4 – C5 – A4'],
      correctAnswer: 'G4 – A4 – B4 – G4',
      audioNotes: [
        { pitch: 'g/4', durationBeats: 1 },
        { pitch: 'a/4', durationBeats: 1 },
        { pitch: 'b/4', durationBeats: 1 },
        { pitch: 'g/4', durationBeats: 1 },
      ],
      explanation: 'In G Major, scale degrees 1–2–3–1 are G4 – A4 – B4 – G4 (moving up a 5th while keeping the same melodic contour).',
    },
    {
      id: 'g6-transpose-c-to-f-mc',
      gameId: 'transposition',
      activityTitle: 'Identify Transposed Melody',
      prompt: 'Original melody in C Major: C4 – E4 – F4 – G4 – E4 (degrees 1–3–4–5–3). Transpose it into F Major (1 flat: Bb).',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        keySignature: 'C',
        notes: [
          { keys: ['c/4'], duration: 'q', annotation: '1' },
          { keys: ['e/4'], duration: 'q', annotation: '3' },
          { keys: ['f/4'], duration: 'q', annotation: '4' },
          { keys: ['g/4'], duration: 'q', annotation: '5' },
          { keys: ['e/4'], duration: 'h', annotation: '3' },
        ],
      },
      options: ['F4 – A4 – Bb4 – C5 – A4', 'F4 – G4 – A4 – Bb4 – G4', 'G4 – B4 – C5 – D5 – B4', 'F4 – A4 – B4 – C5 – A4'],
      correctAnswer: 'F4 – A4 – Bb4 – C5 – A4',
      audioNotes: [
        { pitch: 'f/4', durationBeats: 1 },
        { pitch: 'a/4', durationBeats: 1 },
        { pitch: 'bb/4', durationBeats: 1 },
        { pitch: 'c/5', durationBeats: 1 },
        { pitch: 'a/4', durationBeats: 1.5 },
      ],
      explanation: 'Degrees 1–3–4–5–3 in F Major are F – A – Bb – C – A (don’t forget Bb from the F major key signature!).',
    },
    {
      id: 'g6-builder-c-to-g',
      gameId: 'transposition',
      activityTitle: 'Interactive Transposition Lab',
      prompt: 'Transpose this 4-note C Major melody (C4 – E4 – G4 – E4) up into G Major on the target staff.',
      interactionType: 'transpose-builder',
      difficulty: 'intermediate',
      staff: {
        keySignature: 'C',
        timeSignature: '4/4',
        notes: [
          { keys: ['c/4'], duration: 'q', annotation: '1' },
          { keys: ['e/4'], duration: 'q', annotation: '3' },
          { keys: ['g/4'], duration: 'q', annotation: '5' },
          { keys: ['e/4'], duration: 'q', annotation: '3' },
        ],
      },
      targetKey: 'G',
      targetNotes: ['g/4', 'b/4', 'd/5', 'b/4'],
      correctAnswer: 'g/4,b/4,d/5,b/4',
      audioNotes: [
        { pitch: 'g/4', durationBeats: 1 },
        { pitch: 'b/4', durationBeats: 1 },
        { pitch: 'd/5', durationBeats: 1 },
        { pitch: 'b/4', durationBeats: 1 },
      ],
      explanation: 'Degrees 1–3–5–3 in C major (C4–E4–G4–E4) become G4–B4–D5–B4 in G Major.',
    },
    {
      id: 'g6-builder-c-to-f',
      gameId: 'transposition',
      activityTitle: 'Interactive Transposition Lab',
      prompt: 'Transpose this descending 5-note C Major melody (G4 – F4 – E4 – D4 – C4) into F Major.',
      interactionType: 'transpose-builder',
      difficulty: 'exam',
      staff: {
        keySignature: 'C',
        notes: [
          { keys: ['g/4'], duration: 'q', annotation: '5' },
          { keys: ['f/4'], duration: 'q', annotation: '4' },
          { keys: ['e/4'], duration: 'q', annotation: '3' },
          { keys: ['d/4'], duration: 'q', annotation: '2' },
          { keys: ['c/4'], duration: 'q', annotation: '1' },
        ],
      },
      targetKey: 'F',
      targetNotes: ['c/5', 'b/4', 'a/4', 'g/4', 'f/4'],
      correctAnswer: 'c/5,b/4,a/4,g/4,f/4',
      audioNotes: [
        { pitch: 'c/5', durationBeats: 1 },
        { pitch: 'bb/4', durationBeats: 1 },
        { pitch: 'a/4', durationBeats: 1 },
        { pitch: 'g/4', durationBeats: 1 },
        { pitch: 'f/4', durationBeats: 1 },
      ],
      explanation: 'Degrees 5–4–3–2–1 in F Major are C5 – Bb4 – A4 – G4 – F4 (the F major key signature makes B4 into Bb4 automatically).',
    },

    // =====================================================
    // GAME 8: MUSICAL SIGNS DETECTIVE
    // =====================================================
    {
      id: 'g8-brace',
      gameId: 'musical-signs',
      activityTitle: 'Identify Musical Signs',
      prompt: 'What is the curved bracket on the far left joining these two treble staves called?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: { showBrace: true, notes: [{ keys: ['c/5'], duration: 'w' }] },
      options: ['Brace', 'Tie', 'Legato slur', 'Double barline'],
      correctAnswer: 'Brace',
      explanation: 'A Brace connects two or more staves that are played together by one performer or instrument.',
    },
    {
      id: 'g8-double-barline',
      gameId: 'musical-signs',
      activityTitle: 'Identify Musical Signs',
      prompt: 'Look at the double vertical line at the end of the piece. What does a final double barline mean?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        endBarline: 'end',
        notes: [
          { keys: ['g/4'], duration: 'h' },
          { keys: ['c/5'], duration: 'h' },
        ],
      },
      options: [
        'Double barline — marks the end of a piece or major section',
        'Barline — separates single beats',
        'Accent — play louder',
        'Tie — hold the note longer',
      ],
      correctAnswer: 'Double barline — marks the end of a piece or major section',
      explanation: 'A single barline divides music into bars; a double barline marks the end of a section or piece.',
    },
    {
      id: 'g8-crescendo',
      gameId: 'musical-signs',
      activityTitle: 'Dynamics Signs',
      prompt: 'What does the widening wedge underneath these notes tell the guitarist to do?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        notes: [
          { keys: ['c/4'], duration: 'q' },
          { keys: ['d/4'], duration: 'q' },
          { keys: ['e/4'], duration: 'q' },
          { keys: ['g/4'], duration: 'q' },
        ],
        hairpin: { type: 'cresc', fromIndex: 0, toIndex: 3 },
      },
      options: [
        'Crescendo — gradually get louder',
        'Diminuendo — gradually get softer',
        'Staccato — play short and detached',
        'Legato — play smoothly',
      ],
      correctAnswer: 'Crescendo — gradually get louder',
      explanation: 'A hairpin opening wider (<) is a Crescendo sign, meaning gradually getting louder.',
    },
    {
      id: 'g8-diminuendo',
      gameId: 'musical-signs',
      activityTitle: 'Dynamics Signs',
      prompt: 'What is the closing wedge sign underneath these notes called?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        notes: [
          { keys: ['g/4'], duration: 'q' },
          { keys: ['f/4'], duration: 'q' },
          { keys: ['e/4'], duration: 'q' },
          { keys: ['c/4'], duration: 'q' },
        ],
        hairpin: { type: 'decresc', fromIndex: 0, toIndex: 3 },
      },
      options: [
        'Diminuendo — gradually get softer',
        'Crescendo — gradually get louder',
        'Accent — stress the first note',
        'Mezzo-staccato — moderately detached',
      ],
      correctAnswer: 'Diminuendo — gradually get softer',
      explanation: 'A hairpin closing narrower (>) is a Diminuendo sign, meaning gradually getting softer.',
    },
    {
      id: 'g8-slur-vs-tie-slur',
      gameId: 'musical-signs',
      activityTitle: 'Slur vs Tie Challenge',
      prompt: 'Is the curved line over E4 and G4 a Legato Slur or a Tie?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        notes: [
          { keys: ['e/4'], duration: 'h' },
          { keys: ['g/4'], duration: 'h' },
        ],
        slurIndices: [0, 1],
      },
      options: [
        'Legato slur — connects notes of DIFFERENT pitches smoothly',
        'Tie — adds two notes of the same pitch',
        'Brace — joins two staves',
        'Accent — emphasizes the second note',
      ],
      correctAnswer: 'Legato slur — connects notes of DIFFERENT pitches smoothly',
      audioNotes: [
        { pitch: 'e/4', durationBeats: 1.5 },
        { pitch: 'g/4', durationBeats: 1.5 },
      ],
      explanation: 'Because E4 and G4 are DIFFERENT pitches, the curved line is a Legato slur (play smoothly and connected).',
    },
    {
      id: 'g8-slur-vs-tie-tie',
      gameId: 'musical-signs',
      activityTitle: 'Slur vs Tie Challenge',
      prompt: 'Look closely at the two notes joined by a curved line across the barline. Is this a Tie or a Legato Slur?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        notes: [{ keys: ['g/4'], duration: 'w' }],
        notesMeasure2: [{ keys: ['g/4'], duration: 'h' }],
        tieIndices: [0, 1],
      },
      options: [
        'Tie — joins two notes of the SAME pitch into one held sound (6 beats)',
        'Legato slur — connects two different notes',
        'Diminuendo — get softer',
        'Double barline',
      ],
      correctAnswer: 'Tie — joins two notes of the SAME pitch into one held sound (6 beats)',
      audioNotes: [{ pitch: 'g/4', durationBeats: 4 }],
      explanation: 'Both notes are G4 (the SAME pitch), so this curved line is a Tie! Play G4 once and hold for 4 + 2 = 6 beats.',
    },
    {
      id: 'g8-staccato',
      gameId: 'musical-signs',
      activityTitle: 'Articulation Signs',
      prompt: 'What does the single dot above each of these crotchets mean?',
      interactionType: 'multiple-choice',
      difficulty: 'easy',
      staff: {
        notes: [
          { keys: ['c/5'], duration: 'q', articulation: 'staccato' },
          { keys: ['d/5'], duration: 'q', articulation: 'staccato' },
          { keys: ['e/5'], duration: 'q', articulation: 'staccato' },
          { keys: ['c/5'], duration: 'q', articulation: 'staccato' },
        ],
      },
      options: [
        'Staccato — play short and detached',
        'Dotted crotchet — add half the beat value',
        'Mezzo-staccato — moderately detached',
        'Accent — extra emphasis',
      ],
      correctAnswer: 'Staccato — play short and detached',
      explanation: 'A dot placed ABOVE or BELOW a notehead is Staccato (short and detached). A dot to the RIGHT of a notehead changes its beat length!',
    },
    {
      id: 'g8-mezzo-staccato',
      gameId: 'musical-signs',
      activityTitle: 'Grade One Articulations',
      prompt: 'Look at the dot + line (dash) mark above each note. Which Grade One sign is this?',
      interactionType: 'multiple-choice',
      difficulty: 'exam',
      staff: {
        notes: [
          { keys: ['e/4'], duration: 'q', articulation: 'mezzo-staccato' },
          { keys: ['f/4'], duration: 'q', articulation: 'mezzo-staccato' },
          { keys: ['g/4'], duration: 'q', articulation: 'mezzo-staccato' },
        ],
      },
      options: [
        'Mezzo-staccato — moderately short and detached',
        'Staccato — very short and detached',
        'Accent — play with strong stress',
        'Tie — hold notes together',
      ],
      correctAnswer: 'Mezzo-staccato — moderately short and detached',
      explanation: 'Mezzo-staccato combines a staccato dot and a dash, telling the player to play moderately short and detached.',
    },
    {
      id: 'g8-accent',
      gameId: 'musical-signs',
      activityTitle: 'Grade One Articulations',
      prompt: 'What does the ">" mark above the first note tell you to do?',
      interactionType: 'multiple-choice',
      difficulty: 'intermediate',
      staff: {
        notes: [
          { keys: ['a/4'], duration: 'q', articulation: 'accent', color: '#EA580C' },
          { keys: ['b/4'], duration: 'q' },
          { keys: ['c/5'], duration: 'q' },
          { keys: ['a/4'], duration: 'q' },
        ],
      },
      options: [
        'Accent — play that note with extra emphasis or stress',
        'Diminuendo — get softer across the bar',
        'Staccato — play very softly',
        'Staff — five horizontal lines',
      ],
      correctAnswer: 'Accent — play that note with extra emphasis or stress',
      explanation: 'An Accent (>) above or below a notehead means play that note louder/stronger with extra stress.',
    },
  ];

  // Dynamically generate Game 7 (Terminology Quest) questions from vocabulary list (built-in + teacher-added Page 8 terms!)
  const termQuestions: QuestionItem[] = vocabulary.map((item, idx) => {
    const distractors = shuffle(vocabulary.filter((v) => v.id !== item.id))
      .slice(0, 3)
      .map((v) => v.definition);

    while (distractors.length < 3) {
      distractors.push('A tempo marking from the ANZCA Grade One handbook.');
    }

    const modeCycle = idx % 3;
    if (modeCycle === 0) {
      return {
        id: `g7-def-${item.id}`,
        gameId: 'terminology',
        activityTitle: item.source === 'teacher-added' ? 'Teacher Page 8 Term Quiz' : 'Match Term to Definition',
        prompt: `What is the correct musical meaning of "${item.term}"?`,
        interactionType: 'multiple-choice',
        difficulty: idx < 5 ? 'easy' : 'intermediate',
        options: shuffle([item.definition, ...distractors]),
        correctAnswer: item.definition,
        pronounceText: item.term,
        explanation: `${item.term}: ${item.definition}${item.example ? ` (${item.example})` : ''}`,
      };
    } else if (modeCycle === 1) {
      const termDistractors = shuffle(vocabulary.filter((v) => v.id !== item.id))
        .slice(0, 3)
        .map((v) => v.term);
      return {
        id: `g7-term-${item.id}`,
        gameId: 'terminology',
        activityTitle: 'Identify the Musical Term',
        prompt: `Which musical term means: "${item.definition}"?`,
        interactionType: 'multiple-choice',
        difficulty: 'intermediate',
        options: shuffle([item.term, ...termDistractors]),
        correctAnswer: item.term,
        pronounceText: item.term,
        explanation: `${item.term} means "${item.definition}".`,
      };
    } else {
      const termDistractors = shuffle(vocabulary.filter((v) => v.id !== item.id))
        .slice(0, 3)
        .map((v) => v.term);
      return {
        id: `g7-listen-${item.id}`,
        gameId: 'terminology',
        activityTitle: 'Listen & Match Term',
        prompt: `Click "Pronounce Term" to hear the musical term, then pick its matching definition.`,
        interactionType: 'multiple-choice',
        difficulty: 'exam',
        options: shuffle([item.definition, ...distractors]),
        correctAnswer: item.definition,
        pronounceText: item.term,
        explanation: `You heard "${item.term}", which means: ${item.definition}`,
      };
    }
  });

  return [...questions, ...termQuestions];
}

export function getQuestionsForGame(
  gameId: GameId | 'all',
  allQuestions: QuestionItem[],
  difficulty?: DifficultyLevel
): QuestionItem[] {
  let filtered = gameId === 'all' ? allQuestions : allQuestions.filter((q) => q.gameId === gameId);
  if (difficulty && difficulty !== 'exam') {
    const sub = filtered.filter((q) => q.difficulty === difficulty || q.difficulty === 'easy');
    if (sub.length >= 3) filtered = sub;
  }
  return shuffle(filtered);
}

/** Generate a balanced 30-question ANZCA Grade One Mock Exam covering all 8 categories */
export function generateMockExamQuestions(
  allQuestions: QuestionItem[],
  difficulty: DifficultyLevel
): QuestionItem[] {
  const categories: GameId[] = [
    'note-detective',
    'scales-keys',
    'rhythm-time',
    'intervals',
    'triads',
    'transposition',
    'terminology',
    'musical-signs',
  ];

  const picked: QuestionItem[] = [];
  const usedIds = new Set<string>();

  // Guarantee 3 questions from each of the 8 categories (24 questions)
  categories.forEach((cat) => {
    let pool = allQuestions.filter((q) => q.gameId === cat);
    if (difficulty === 'easy') {
      const easyPool = pool.filter((q) => q.difficulty === 'easy' || q.difficulty === 'intermediate');
      if (easyPool.length >= 3) pool = easyPool;
    }
    const chosen = shuffle(pool).slice(0, 3);
    chosen.forEach((q) => {
      usedIds.add(q.id);
      picked.push({
        ...q,
        options: q.options ? shuffle(q.options) : undefined,
      });
    });
  });

  // Fill remaining 6 questions from remaining pool across all categories
  const remaining = shuffle(allQuestions.filter((q) => !usedIds.has(q.id)));
  for (const q of remaining) {
    if (picked.length >= 30) break;
    usedIds.add(q.id);
    picked.push({
      ...q,
      options: q.options ? shuffle(q.options) : undefined,
    });
  }

  return shuffle(picked).slice(0, 30);
}
