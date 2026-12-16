export type GameId =
  | 'note-detective'
  | 'scales-keys'
  | 'rhythm-time'
  | 'intervals'
  | 'triads'
  | 'transposition'
  | 'terminology'
  | 'musical-signs';

export type AppView =
  | 'home'
  | 'adventure-45'
  | 'choose-game'
  | 'individual'
  | 'team-battle'
  | 'practice'
  | 'mock-exam'
  | 'teacher'
  | 'scoreboard';

export type DifficultyLevel = 'easy' | 'intermediate' | 'exam';

export interface StaffNoteSpec {
  /** VexFlow keys like ['c/4'], ['e/4', 'g/4', 'b/4'] */
  keys: string[];
  /** VexFlow duration: 'w', 'h', 'q', '8', 'hd', 'qd', 'wr', 'hr', 'qr', '8r' */
  duration: string;
  /** Optional accidentals per key index, e.g. ['#'], ['b'], ['n'] */
  accidentals?: (string | null)[];
  /** Optional highlight color */
  color?: string;
  /** Optional label below note (e.g. scale degree '1'..'7' or beat label) */
  annotation?: string;
  /** Optional articulation: 'staccato' | 'mezzo-staccato' | 'accent' */
  articulation?: 'staccato' | 'mezzo-staccato' | 'accent';
}

export interface StaffConfig {
  /** Key signature: 'C' | 'G' | 'F' | 'Am' | 'Dm' */
  keySignature?: string;
  /** Time signature: '2/4' | '3/4' | '4/4' | 'C' */
  timeSignature?: string;
  /** Notes for measure 1 */
  notes: StaffNoteSpec[];
  /** Optional second measure notes (useful for ties, barlines, 2-bar examples) */
  notesMeasure2?: StaffNoteSpec[];
  /** Hide clef if false, default true */
  showClef?: boolean;
  /** End barline style */
  endBarline?: 'single' | 'double' | 'end';
  /** Draw tie between note indices in measure 1 or across bar */
  tieIndices?: [number, number];
  /** Draw slur (curve) between note indices */
  slurIndices?: [number, number];
  /** Draw crescendo or diminuendo hairpin under notes */
  hairpin?: {
    type: 'cresc' | 'decresc';
    fromIndex: number;
    toIndex: number;
  };
  /** Show two treble staves joined by a brace */
  showBrace?: boolean;
  /** Beam eighth notes automatically */
  autoBeam?: boolean;
  /** Optional width override */
  width?: number;
  /** Optional custom highlight message/callout */
  highlightLabel?: string;
}

export type QuestionInteractionType =
  | 'multiple-choice'
  | 'staff-click'
  | 'multi-note-build'
  | 'rhythm-builder'
  | 'transpose-builder'
  | 'tone-semitone-audio'
  | 'scale-order';

export interface QuestionItem {
  id: string;
  gameId: GameId;
  activityTitle: string;
  prompt: string;
  interactionType: QuestionInteractionType;
  difficulty: DifficultyLevel;
  /** Primary treble staff rendered in the question */
  staff?: StaffConfig;
  /** Optional secondary comparison staff (e.g. original vs target transposition) */
  secondaryStaff?: StaffConfig;
  /** Multiple choice options (for multiple-choice, tone-semitone-audio) */
  options?: string[];
  /** Correct string answer (for multiple-choice, staff-click pitch like 'c/4', etc.) */
  correctAnswer: string;
  /** Optional array of target pitches for multi-note-build (triads, scales) or transpose-builder */
  targetNotes?: string[];
  /** Optional key signature / context for builders */
  targetKey?: string;
  /** Optional time signature target beats for rhythm-builder */
  targetBeats?: number;
  /** Optional audio playback pitches (e.g. ['c/4', 'd/4'] or melody) */
  audioNotes?: { pitch: string; durationBeats: number }[];
  /** Explanation shown after 2nd wrong attempt or exam review */
  explanation: string;
  /** Optional spoken word for terminology pronunciation */
  pronounceText?: string;
  /** Flag if created by teacher */
  isCustom?: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  score: number;
  stars: number;
  correctCount: number;
  incorrectCount: number;
  topicStats: Record<GameId, { correct: number; attempts: number }>;
  achievements: string[];
}

export interface TeamProfile {
  id: string;
  name: string;
  color: 'red' | 'blue' | 'yellow' | 'green';
  score: number;
  correctCount: number;
}

export interface VocabularyTerm {
  id: string;
  term: string;
  definition: string;
  example?: string;
  source: 'preliminary-syllabus' | 'teacher-added';
}

export interface MockExamResult {
  id: string;
  studentName: string;
  difficulty: DifficultyLevel;
  dateIso: string;
  totalQuestions: number;
  correctCount: number;
  percentage: number;
  timeUsedSeconds: number;
  categoryBreakdown: Record<GameId, { correct: number; total: number }>;
  weakTopics: GameId[];
}

export interface SessionStage {
  id: string;
  title: string;
  gameIds: GameId[];
  durationMinutes: number;
  description: string;
}

export interface GameMetadata {
  id: GameId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  colorClass: string;
  accentHex: string;
  topics: string[];
}
