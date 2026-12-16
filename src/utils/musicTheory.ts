import type { GameId, GameMetadata, SessionStage, VocabularyTerm } from '../types';

export const GAME_METADATA: GameMetadata[] = [
  {
    id: 'note-detective',
    number: 1,
    title: 'Treble Clef Note Detective',
    shortTitle: 'Note Detective',
    subtitle: 'Lines, spaces, ledger lines & accidentals on the treble staff',
    colorClass: 'bg-purple-600 text-white',
    accentHex: '#7C3AED',
    topics: ['Treble Clef Lines (E G B D F)', 'Spaces (F A C E)', 'Ledger Lines (A3, C4, A5)', 'Sharp, Flat & Natural'],
  },
  {
    id: 'scales-keys',
    number: 2,
    title: 'Key Signature & Scale Master',
    shortTitle: 'Scales & Keys',
    subtitle: 'C, G & F major, A & D minor, A harmonic minor, tones & degrees',
    colorClass: 'bg-blue-600 text-white',
    accentHex: '#2563EB',
    topics: ['C, G & F Major Scales', 'A Harmonic Minor & D Minor', 'Key Signatures', 'Tones, Semitones & Degrees 1–7'],
  },
  {
    id: 'rhythm-time',
    number: 3,
    title: 'Rhythm & Time Signature Challenge',
    shortTitle: 'Rhythm & Time',
    subtitle: 'Note values, rests, dotted crotchets, quavers & simple time signatures',
    colorClass: 'bg-orange-500 text-white',
    accentHex: '#F97316',
    topics: ['Semibreve to Quaver & Rests', 'Dotted Minim & Dotted Crotchet', '2/4, 3/4, 4/4 & Common Time (C)', 'Simple Duple, Triple & Quadruple'],
  },
  {
    id: 'intervals',
    number: 4,
    title: 'Interval Adventure',
    shortTitle: 'Intervals',
    subtitle: 'Diatonic intervals by number (1st–8th) & tone/semitone recognition',
    colorClass: 'bg-amber-500 text-slate-950',
    accentHex: '#F59E0B',
    topics: ['Unison (1st) to Octave (8th)', 'Intervals Above Tonic', 'C, G, F Major & A Harmonic Minor', 'Tone vs Semitone'],
  },
  {
    id: 'triads',
    number: 5,
    title: 'Triad Builder',
    shortTitle: 'Triad Builder',
    subtitle: 'Root-position tonic triads in C major, G major, F major & A minor',
    colorClass: 'bg-indigo-600 text-white',
    accentHex: '#4F46E5',
    topics: ['C Major (C–E–G)', 'G Major (G–B–D)', 'F Major (F–A–C)', 'A Minor (A–C–E)'],
  },
  {
    id: 'transposition',
    number: 6,
    title: 'Melody Transformation Lab',
    shortTitle: 'Transposition',
    subtitle: 'Transpose 4–8 note melodies across C, G & F major within one octave',
    colorClass: 'bg-sky-600 text-white',
    accentHex: '#0284C7',
    topics: ['C Major to G Major', 'C Major to F Major', 'Melodic Contour & Intervals', 'Target Key Signatures'],
  },
  {
    id: 'terminology',
    number: 7,
    title: 'Music Terminology Quest',
    shortTitle: 'Terminology',
    subtitle: 'ANZCA vocabulary quiz, pronunciation & teacher-editable page 8 terms',
    colorClass: 'bg-violet-600 text-white',
    accentHex: '#7C3AED',
    topics: ['Syllabus Terms & Meanings', 'Audio Pronunciation', 'Fill-in-the-Blank Explanations', 'Teacher Page 8 Glossary'],
  },
  {
    id: 'musical-signs',
    number: 8,
    title: 'Musical Signs Detective',
    shortTitle: 'Musical Signs',
    subtitle: 'Preliminary signs plus Grade One mezzo-staccato and accent markings',
    colorClass: 'bg-emerald-600 text-white',
    accentHex: '#059669',
    topics: ['Brace, Barline & Double Barline', 'Crescendo & Diminuendo', 'Legato Slur vs Tie', 'Staccato, Mezzo-Staccato & Accent'],
  },
];

export const TREBLE_PITCHES_ORDERED = [
  { key: 'a/3', letter: 'A', octave: 3, label: 'A3', position: 'Two ledger lines below staff' },
  { key: 'b/3', letter: 'B', octave: 3, label: 'B3', position: 'Space below first ledger line' },
  { key: 'c/4', letter: 'C', octave: 4, label: 'C4 (Middle C)', position: 'One ledger line below staff' },
  { key: 'd/4', letter: 'D', octave: 4, label: 'D4', position: 'Space below bottom line' },
  { key: 'e/4', letter: 'E', octave: 4, label: 'E4', position: 'Line 1 (bottom line)' },
  { key: 'f/4', letter: 'F', octave: 4, label: 'F4', position: 'Space 1' },
  { key: 'g/4', letter: 'G', octave: 4, label: 'G4', position: 'Line 2' },
  { key: 'a/4', letter: 'A', octave: 4, label: 'A4', position: 'Space 2' },
  { key: 'b/4', letter: 'B', octave: 4, label: 'B4', position: 'Line 3 (middle line)' },
  { key: 'c/5', letter: 'C', octave: 5, label: 'C5', position: 'Space 3' },
  { key: 'd/5', letter: 'D', octave: 5, label: 'D5', position: 'Line 4' },
  { key: 'e/5', letter: 'E', octave: 5, label: 'E5', position: 'Space 4' },
  { key: 'f/5', letter: 'F', octave: 5, label: 'F5', position: 'Line 5 (top line)' },
  { key: 'g/5', letter: 'G', octave: 5, label: 'G5', position: 'Space above top line' },
  { key: 'a/5', letter: 'A', octave: 5, label: 'A5', position: 'One ledger line above staff' },
];

export const SYLLABUS_SCALES = {
  'C Major': {
    keySignature: 'C',
    notes: ['c/4', 'd/4', 'e/4', 'f/4', 'g/4', 'a/4', 'b/4', 'c/5'],
    labels: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'],
    pattern: ['Tone', 'Tone', 'Semitone', 'Tone', 'Tone', 'Tone', 'Semitone'],
    description: 'No sharps or flats in the key signature.',
  },
  'G Major': {
    keySignature: 'G',
    notes: ['g/4', 'a/4', 'b/4', 'c/5', 'd/5', 'e/5', 'f#/5', 'g/5'],
    labels: ['G', 'A', 'B', 'C', 'D', 'E', 'F#', 'G'],
    pattern: ['Tone', 'Tone', 'Semitone', 'Tone', 'Tone', 'Tone', 'Semitone'],
    description: '1 sharp (F#) in the key signature.',
  },
  'F Major': {
    keySignature: 'F',
    notes: ['f/4', 'g/4', 'a/4', 'bb/4', 'c/5', 'd/5', 'e/5', 'f/5'],
    labels: ['F', 'G', 'A', 'Bb', 'C', 'D', 'E', 'F'],
    pattern: ['Tone', 'Tone', 'Semitone', 'Tone', 'Tone', 'Tone', 'Semitone'],
    description: '1 flat (Bb) in the key signature.',
  },
  'A Harmonic Minor': {
    keySignature: 'Am',
    notes: ['a/4', 'b/4', 'c/5', 'd/5', 'e/5', 'f/5', 'g#/5', 'a/5'],
    labels: ['A', 'B', 'C', 'D', 'E', 'F', 'G#', 'A'],
    pattern: ['Tone', 'Semitone', 'Tone', 'Tone', 'Semitone', 'Tone & a half', 'Semitone'],
    description: 'No sharps or flats in key signature; G# is raised with an accidental.',
  },
} as const;

export const TONIC_TRIADS = {
  'C Major': {
    keySignature: 'C',
    keys: ['c/4', 'e/4', 'g/4'],
    labels: ['C', 'E', 'G'],
    description: 'Root position C major tonic triad: C – E – G.',
  },
  'G Major': {
    keySignature: 'G',
    keys: ['g/4', 'b/4', 'd/5'],
    labels: ['G', 'B', 'D'],
    description: 'Root position G major tonic triad: G – B – D.',
  },
  'F Major': {
    keySignature: 'F',
    keys: ['f/4', 'a/4', 'c/5'],
    labels: ['F', 'A', 'C'],
    description: 'Root position F major tonic triad: F – A – C.',
  },
  'A Minor': {
    keySignature: 'Am',
    keys: ['a/4', 'c/5', 'e/5'],
    labels: ['A', 'C', 'E'],
    description: 'Root position A minor tonic triad: A – C – E.',
  },
} as const;

export const RHYTHM_VALUES = [
  { id: 'semibreve', name: 'Semibreve', beats: 4, duration: 'w', isRest: false, grade: 'Preliminary' },
  { id: 'dotted-minim', name: 'Dotted Minim', beats: 3, duration: 'hd', isRest: false, grade: 'Preliminary' },
  { id: 'minim', name: 'Minim', beats: 2, duration: 'h', isRest: false, grade: 'Preliminary' },
  { id: 'dotted-crotchet', name: 'Dotted Crotchet', beats: 1.5, duration: 'qd', isRest: false, grade: 'Grade One' },
  { id: 'crotchet', name: 'Crotchet', beats: 1, duration: 'q', isRest: false, grade: 'Preliminary' },
  { id: 'quaver', name: 'Quaver', beats: 0.5, duration: '8', isRest: false, grade: 'Grade One' },
  { id: 'semibreve-rest', name: 'Semibreve Rest (Whole Bar Silence)', beats: 4, duration: 'wr', isRest: true, grade: 'Preliminary / Grade One' },
  { id: 'minim-rest', name: 'Minim Rest', beats: 2, duration: 'hr', isRest: true, grade: 'Preliminary' },
  { id: 'crotchet-rest', name: 'Crotchet Rest', beats: 1, duration: 'qr', isRest: true, grade: 'Preliminary' },
  { id: 'quaver-rest', name: 'Quaver Rest', beats: 0.5, duration: '8r', isRest: true, grade: 'Grade One' },
];

export const DEFAULT_VOCABULARY: VocabularyTerm[] = [
  {
    id: 'term-crescendo',
    term: 'Crescendo',
    definition: 'Gradually getting louder.',
    example: 'Hairpin opening wider (<)',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-diminuendo',
    term: 'Diminuendo',
    definition: 'Gradually getting softer.',
    example: 'Hairpin closing narrower (>)',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-legato',
    term: 'Legato',
    definition: 'Play smoothly and connected, shown by a curved slur line over or under notes of different pitches.',
    example: 'Curved slur connecting E4 to G4',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-staccato',
    term: 'Staccato',
    definition: 'Play short and detached, shown by a dot above or below the notehead.',
    example: 'Dot over a crotchet',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-mezzo-staccato',
    term: 'Mezzo-staccato',
    definition: 'Moderately short and detached — slightly longer than staccato, shown by a dot and a tenuto line.',
    example: 'Dot + dash over or under a note',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-accent',
    term: 'Accent',
    definition: 'Play the note with extra emphasis or stress.',
    example: 'Small > mark above or below the notehead',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-common-time',
    term: 'Common time (C)',
    definition: 'Four crotchet beats in a bar, equivalent to 4/4 (Simple quadruple time).',
    example: 'Large C symbol after the key signature',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-simple-duple',
    term: 'Simple duple',
    definition: 'Time signature with 2 simple beats per bar, such as 2/4.',
    example: '2/4 time (2 crotchet beats per bar)',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-simple-triple',
    term: 'Simple triple',
    definition: 'Time signature with 3 simple beats per bar, such as 3/4.',
    example: '3/4 time (3 crotchet beats per bar)',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-simple-quadruple',
    term: 'Simple quadruple',
    definition: 'Time signature with 4 simple beats per bar, such as 4/4 or Common time (C).',
    example: '4/4 time (4 crotchet beats per bar)',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-tie',
    term: 'Tie',
    definition: 'A curved line joining two notes of the same pitch so their beat values are added together and played as one continuous sound.',
    example: 'Curved line connecting two G4 minims',
    source: 'preliminary-syllabus',
  },
  {
    id: 'term-tonic-triad',
    term: 'Tonic triad',
    definition: 'A three-note chord built on the 1st, 3rd, and 5th notes of a scale in root position.',
    example: 'C – E – G in C major',
    source: 'preliminary-syllabus',
  },
];

export const SESSION_45_STAGES: SessionStage[] = [
  {
    id: 'stage-1',
    title: 'Treble Clef Note Detective',
    gameIds: ['note-detective'],
    durationMinutes: 7,
    description: 'Read treble lines, spaces, ledger lines (A3, C4, A5), and accidentals.',
  },
  {
    id: 'stage-2',
    title: 'Key Signature & Scale Master',
    gameIds: ['scales-keys'],
    durationMinutes: 8,
    description: 'Master C, G, F major and A harmonic minor scales, key signatures, and scale degrees.',
  },
  {
    id: 'stage-3',
    title: 'Rhythm & Time Signature Challenge',
    gameIds: ['rhythm-time'],
    durationMinutes: 7,
    description: 'Build bars in 2/4, 3/4, 4/4, and C with dotted crotchets, quavers, and rests.',
  },
  {
    id: 'stage-4',
    title: 'Interval Adventure',
    gameIds: ['intervals'],
    durationMinutes: 6,
    description: 'Identify diatonic intervals (1st–8th) and hear tones vs semitones.',
  },
  {
    id: 'stage-5',
    title: 'Triad Builder',
    gameIds: ['triads'],
    durationMinutes: 5,
    description: 'Construct root-position tonic triads for C, G, F major and A minor.',
  },
  {
    id: 'stage-6',
    title: 'Melody Transformation Lab',
    gameIds: ['transposition'],
    durationMinutes: 5,
    description: 'Transpose 4–8 note melodies accurately between C, G, and F major.',
  },
  {
    id: 'stage-7',
    title: 'Music Terminology & Signs Challenge',
    gameIds: ['terminology', 'musical-signs'],
    durationMinutes: 7,
    description: 'Recognize musical signs (slur, tie, accent, mezzo-staccato) and ANZCA terms.',
  },
];

export const ENCOURAGING_MESSAGES = [
  'Excellent!',
  'Amazing!',
  'Perfect!',
  'You Rock!',
  'Fantastic Musician!',
];

export const RETRY_MESSAGES = [
  'Oops! Try Again!',
  'Almost there!',
  "Let's try once more!",
];

export const ACHIEVEMENT_DEFINITIONS = [
  { id: 'first-chord', title: 'First Strumming Star', description: 'Score your first 30 points in any game', thresholdScore: 30 },
  { id: 'note-sleuth', title: 'Treble Clef Sleuth', description: 'Get 5 correct answers in Note Detective', gameId: 'note-detective' as GameId, thresholdGame: 5 },
  { id: 'scale-explorer', title: 'Scale & Key Explorer', description: 'Get 5 correct answers in Key Signature & Scale Master', gameId: 'scales-keys' as GameId, thresholdGame: 5 },
  { id: 'rhythm-keeper', title: 'Metronome Master', description: 'Get 5 correct answers in Rhythm & Time Signature', gameId: 'rhythm-time' as GameId, thresholdGame: 5 },
  { id: 'triad-architect', title: 'Triad Architect', description: 'Get 4 correct answers in Triad Builder', gameId: 'triads' as GameId, thresholdGame: 4 },
  { id: 'grade-one-hero', title: 'ANZCA Grade One Star', description: 'Reach 200 total points across activities', thresholdScore: 200 },
  { id: 'exam-graduate', title: 'Mock Exam Challenger', description: 'Complete an ANZCA Grade One Mock Examination', requiresExam: true },
];

export function formatPitchDisplay(key: string): string {
  const parts = key.split('/');
  if (parts.length !== 2) return key.toUpperCase();
  const [notePart, oct] = parts;
  const letter = notePart[0].toUpperCase();
  const acc = notePart.slice(1);
  return `${letter}${acc}${oct}`;
}

export function normalizePitchKey(key: string): string {
  return key.trim().toLowerCase();
}
