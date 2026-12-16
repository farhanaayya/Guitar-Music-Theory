import { useEffect, useState } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';
import type { GameId, StaffConfig, VocabularyTerm } from '../types';
import { audioEngine } from '../utils/audioEngine';
import {
  GAME_METADATA,
  RHYTHM_VALUES,
  TONIC_TRIADS,
  TREBLE_PITCHES_ORDERED,
  formatPitchDisplay,
} from '../utils/musicTheory';
import { MusicStaff } from './MusicStaff';
import { MascotGuide, ScaleVisualExplorer } from './VisualDiagrams';

interface PracticeSandboxProps {
  vocabulary: VocabularyTerm[];
  onStartQuizForGame: (gameId: GameId) => void;
  onOpenTeacherGlossary: () => void;
}

const SIGNS_GALLERY: { name: string; meaning: string; grade: string; staff: StaffConfig }[] = [
  {
    name: 'Staff (Stave)',
    meaning: 'Five horizontal lines and four spaces where musical notes are written.',
    grade: 'Preliminary',
    staff: { notes: [{ keys: ['e/4'], duration: 'q' }, { keys: ['g/4'], duration: 'q' }, { keys: ['b/4'], duration: 'q' }, { keys: ['d/5'], duration: 'q' }] },
  },
  {
    name: 'Barline & Double Barline',
    meaning: 'A single barline separates bars; a final double barline marks the end of a piece.',
    grade: 'Preliminary',
    staff: {
      notes: [{ keys: ['c/4'], duration: 'h' }, { keys: ['e/4'], duration: 'h' }],
      notesMeasure2: [{ keys: ['g/4'], duration: 'w' }],
      endBarline: 'end',
    },
  },
  {
    name: 'Brace',
    meaning: 'Curved line on the left joining staves played together by one musician.',
    grade: 'Preliminary',
    staff: { showBrace: true, notes: [{ keys: ['c/5'], duration: 'w' }] },
  },
  {
    name: 'Crescendo (<)',
    meaning: 'Gradually getting louder across the notes under the opening wedge.',
    grade: 'Preliminary',
    staff: {
      notes: [{ keys: ['c/4'], duration: 'q' }, { keys: ['d/4'], duration: 'q' }, { keys: ['e/4'], duration: 'q' }, { keys: ['g/4'], duration: 'q' }],
      hairpin: { type: 'cresc', fromIndex: 0, toIndex: 3 },
    },
  },
  {
    name: 'Diminuendo (>)',
    meaning: 'Gradually getting softer across the notes under the closing wedge.',
    grade: 'Preliminary',
    staff: {
      notes: [{ keys: ['g/4'], duration: 'q' }, { keys: ['f/4'], duration: 'q' }, { keys: ['e/4'], duration: 'q' }, { keys: ['c/4'], duration: 'q' }],
      hairpin: { type: 'decresc', fromIndex: 0, toIndex: 3 },
    },
  },
  {
    name: 'Legato Slur',
    meaning: 'Curved line joining notes of DIFFERENT pitches — play smoothly and connected.',
    grade: 'Preliminary',
    staff: {
      notes: [{ keys: ['e/4'], duration: 'h' }, { keys: ['g/4'], duration: 'h' }],
      slurIndices: [0, 1],
    },
  },
  {
    name: 'Tie',
    meaning: 'Curved line joining two notes of the SAME pitch — hold for the combined beat length.',
    grade: 'Preliminary',
    staff: {
      notes: [{ keys: ['g/4'], duration: 'w' }],
      notesMeasure2: [{ keys: ['g/4'], duration: 'h' }],
      tieIndices: [0, 1],
    },
  },
  {
    name: 'Staccato',
    meaning: 'Dot above or below a notehead — play short and detached.',
    grade: 'Preliminary',
    staff: {
      notes: [{ keys: ['c/5'], duration: 'q', articulation: 'staccato' }, { keys: ['d/5'], duration: 'q', articulation: 'staccato' }, { keys: ['e/5'], duration: 'q', articulation: 'staccato' }],
    },
  },
  {
    name: 'Mezzo-staccato',
    meaning: 'Dot + dash mark — play moderately short and detached (Grade One).',
    grade: 'Grade One',
    staff: {
      notes: [{ keys: ['e/4'], duration: 'q', articulation: 'mezzo-staccato' }, { keys: ['f/4'], duration: 'q', articulation: 'mezzo-staccato' }, { keys: ['g/4'], duration: 'q', articulation: 'mezzo-staccato' }],
    },
  },
  {
    name: 'Accent (>)',
    meaning: 'Play the marked note with extra emphasis or stress (Grade One).',
    grade: 'Grade One',
    staff: {
      notes: [{ keys: ['a/4'], duration: 'q', articulation: 'accent', color: '#EA580C' }, { keys: ['b/4'], duration: 'q' }, { keys: ['c/5'], duration: 'q' }],
    },
  },
];

export function PracticeSandbox({
  vocabulary,
  onStartQuizForGame,
  onOpenTeacherGlossary,
}: PracticeSandboxProps) {
  const [activeTopic, setActiveTopic] = useState<GameId>('note-detective');
  const [selectedPitch, setSelectedPitch] = useState<string>('c/4');
  const [selectedScale, setSelectedScale] = useState<'C Major' | 'G Major' | 'F Major' | 'A Harmonic Minor'>('C Major');
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [bpm, setBpm] = useState(90);
  const [beatTick, setBeatTick] = useState(0);
  const [intervalTonic, setIntervalTonic] = useState<'c/4' | 'g/4' | 'f/4' | 'a/4'>('c/4');
  const [intervalNum, setIntervalNum] = useState<number>(3);
  const [transposeTarget, setTransposeTarget] = useState<'G' | 'F'>('G');

  useEffect(() => {
    if (!metronomeOn) return;
    const ms = Math.round((60 / bpm) * 1000);
    const timer = window.setInterval(() => {
      setBeatTick((prev) => {
        const next = (prev % 4) + 1;
        audioEngine.playMetronomeTick(next === 1);
        return next;
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [metronomeOn, bpm]);

  const currentPitchMeta = TREBLE_PITCHES_ORDERED.find((p) => p.key === selectedPitch);

  const computeIntervalTopPitch = (tonic: string, num: number): string => {
    const letters = ['c', 'd', 'e', 'f', 'g', 'a', 'b'];
    const [tNote, tOctStr] = tonic.split('/');
    const baseIdx = letters.indexOf(tNote);
    const oct = parseInt(tOctStr, 10);
    const total = baseIdx + (num - 1);
    const targetLetter = letters[total % 7];
    const targetOct = oct + Math.floor(total / 7);
    let acc = '';
    if (tonic === 'g/4' && targetLetter === 'f') acc = '#';
    if (tonic === 'f/4' && targetLetter === 'b') acc = 'b';
    if (tonic === 'a/4' && targetLetter === 'g') acc = '#';
    return `${targetLetter}${acc}/${targetOct}`;
  };

  const topIntervalPitch = computeIntervalTopPitch(intervalTonic, intervalNum);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Interactive Practice Mode</h2>
          <p className="text-sm text-slate-600">
            Explore notes, scales, rhythms, intervals, triads, transposition, terms, and signs before taking a challenge.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onStartQuizForGame(activeTopic)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Play {GAME_METADATA.find((g) => g.id === activeTopic)?.shortTitle} Quiz
        </button>
      </div>

      {/* Topic Selector Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 rounded-xl">
        {GAME_METADATA.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveTopic(g.id)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTopic === g.id
                ? 'bg-white text-purple-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {g.number}. {g.shortTitle}
          </button>
        ))}
      </div>

      {/* GAME 1 SANDBOX */}
      {activeTopic === 'note-detective' && (
        <div className="space-y-5">
          <MascotGuide
            character="clef"
            message="Click any line, space, or ledger line on the treble staff!"
            subMessage="Lines from bottom to top: E – G – B – D – F. Spaces: F – A – C – E. Remember ledger lines A3, C4 (Middle C), and A5."
          />

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <MusicStaff
              interactive
              selectedPitches={[selectedPitch]}
              onStaffPitchClick={(p) => {
                setSelectedPitch(p);
                audioEngine.playNote(p, 0.7);
              }}
              config={{
                notes: [{ keys: [selectedPitch], duration: 'w', color: '#7C3AED', annotation: formatPitchDisplay(selectedPitch) }],
              }}
            />

            {currentPitchMeta && (
              <div className="flex flex-wrap items-center justify-between gap-4 bg-purple-50 border border-purple-100 rounded-xl px-4 py-3">
                <div>
                  <p className="font-display font-bold text-lg text-purple-950">{currentPitchMeta.label}</p>
                  <p className="text-sm text-purple-800">{currentPitchMeta.position}</p>
                </div>
                <button
                  type="button"
                  onClick={() => audioEngine.playNote(selectedPitch, 0.8)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Play Note
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {TREBLE_PITCHES_ORDERED.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => {
                    setSelectedPitch(p.key);
                    audioEngine.playNote(p.key, 0.65);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    selectedPitch === p.key
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {formatPitchDisplay(p.key)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GAME 2 SANDBOX */}
      {activeTopic === 'scales-keys' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['C Major', 'G Major', 'F Major', 'A Harmonic Minor'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setSelectedScale(sc)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
                  selectedScale === sc
                    ? 'bg-blue-600 text-white border-blue-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>
          <ScaleVisualExplorer scaleName={selectedScale} />
        </div>
      )}

      {/* GAME 3 SANDBOX */}
      {activeTopic === 'rhythm-time' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="font-display text-lg font-bold text-slate-900">Metronome & Beat Counter</h4>
                <p className="text-sm text-slate-600">Practice steady pulse in 4/4 (Simple quadruple), 3/4 (Simple triple), and 2/4 (Simple duple).</p>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-slate-700 font-mono-num">
                  Tempo: {bpm} BPM
                  <input
                    type="range"
                    min={60}
                    max={130}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="ml-2 align-middle"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMetronomeOn((prev) => !prev);
                    setBeatTick(0);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                    metronomeOn ? 'bg-rose-600 text-white' : 'bg-orange-500 text-white hover:bg-orange-600'
                  }`}
                >
                  {metronomeOn ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {metronomeOn ? 'Stop Metronome' : 'Start Metronome'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((b) => (
                <div
                  key={b}
                  className={`h-14 rounded-xl border flex items-center justify-center font-display font-bold text-lg transition-transform ${
                    metronomeOn && beatTick === b
                      ? 'bg-orange-500 text-white border-orange-600 scale-105'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  Beat {b}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {RHYTHM_VALUES.map((rv) => (
              <div key={rv.id} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-slate-900">{rv.name}</span>
                  <span className="text-xs font-medium text-slate-500 font-mono-num">
                    {rv.beats} beat{rv.beats === 1 ? '' : 's'} · {rv.grade}
                  </span>
                </div>
                <MusicStaff
                  config={{
                    width: 300,
                    notes: [{ keys: ['b/4'], duration: rv.duration }],
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GAME 4 SANDBOX */}
      {activeTopic === 'intervals' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-display text-lg font-bold text-slate-900">Diatonic Interval Explorer (1st–8th)</h4>
              <p className="text-sm text-slate-600">Select a tonic key from the syllabus and explore intervals by number only.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                audioEngine.playSequence(
                  [
                    { pitch: intervalTonic, durationBeats: 0.9 },
                    { pitch: topIntervalPitch, durationBeats: 1.4 },
                  ],
                  95
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Hear Interval
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { tonic: 'c/4' as const, label: 'C Major (Tonic C4)' },
              { tonic: 'g/4' as const, label: 'G Major (Tonic G4)' },
              { tonic: 'f/4' as const, label: 'F Major (Tonic F4)' },
              { tonic: 'a/4' as const, label: 'A Harmonic Minor (Tonic A4)' },
            ].map((item) => (
              <button
                key={item.tonic}
                type="button"
                onClick={() => setIntervalTonic(item.tonic)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  intervalTonic === item.tonic
                    ? 'bg-amber-500 text-slate-950 border-amber-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setIntervalNum(n)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  intervalNum === n
                    ? 'bg-purple-600 text-white border-purple-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {n === 1 ? 'Unison (1st)' : n === 8 ? 'Octave (8th)' : `${n}${n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`}
              </button>
            ))}
          </div>

          <MusicStaff
            config={{
              keySignature:
                intervalTonic === 'g/4' ? 'G' : intervalTonic === 'f/4' ? 'F' : intervalTonic === 'a/4' ? 'Am' : 'C',
              notes: [
                { keys: [intervalTonic], duration: 'h', annotation: '1 (Tonic)' },
                {
                  keys: [topIntervalPitch],
                  duration: 'h',
                  color: '#7C3AED',
                  annotation: String(intervalNum),
                },
              ],
            }}
          />
        </div>
      )}

      {/* GAME 5 SANDBOX */}
      {activeTopic === 'triads' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(TONIC_TRIADS).map(([name, triad]) => (
            <div key={name} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-display font-bold text-lg text-slate-900">{name} Tonic Triad</h4>
                  <p className="text-xs text-slate-600">{triad.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => audioEngine.playChord([...triad.keys])}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Play Chord
                </button>
              </div>
              <MusicStaff
                config={{
                  width: 340,
                  keySignature: triad.keySignature,
                  notes: [{ keys: [...triad.keys], duration: 'w', annotation: triad.labels.join('–') }],
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* GAME 6 SANDBOX */}
      {activeTopic === 'transposition' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-display font-bold text-lg text-slate-900">Worked Transposition Example</h4>
              <p className="text-sm text-slate-600">
                Keep the exact same scale degree numbers (1–2–3–5–3–1) when moving a melody from C Major to {transposeTarget === 'G' ? 'G Major' : 'F Major'}.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTransposeTarget('G')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  transposeTarget === 'G' ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                To G Major (1#)
              </button>
              <button
                type="button"
                onClick={() => setTransposeTarget('F')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  transposeTarget === 'F' ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                To F Major (1b)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Original: C Major</span>
                <button
                  type="button"
                  onClick={() =>
                    audioEngine.playSequence([
                      { pitch: 'c/4', durationBeats: 0.7 },
                      { pitch: 'd/4', durationBeats: 0.7 },
                      { pitch: 'e/4', durationBeats: 0.7 },
                      { pitch: 'g/4', durationBeats: 0.7 },
                      { pitch: 'e/4', durationBeats: 0.7 },
                      { pitch: 'c/4', durationBeats: 1.2 },
                    ])
                  }
                  className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                >
                  Hear Original
                </button>
              </div>
              <MusicStaff
                config={{
                  width: 420,
                  keySignature: 'C',
                  notes: [
                    { keys: ['c/4'], duration: 'q', annotation: '1' },
                    { keys: ['d/4'], duration: 'q', annotation: '2' },
                    { keys: ['e/4'], duration: 'q', annotation: '3' },
                    { keys: ['g/4'], duration: 'q', annotation: '5' },
                    { keys: ['e/4'], duration: 'q', annotation: '3' },
                    { keys: ['c/4'], duration: 'h', annotation: '1' },
                  ],
                }}
              />
            </div>

            <div className="bg-sky-50 rounded-xl p-3 border border-sky-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-900">
                  Transposed: {transposeTarget === 'G' ? 'G Major' : 'F Major'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const pitches =
                      transposeTarget === 'G'
                        ? ['g/4', 'a/4', 'b/4', 'd/5', 'b/4', 'g/4']
                        : ['f/4', 'g/4', 'a/4', 'c/5', 'a/4', 'f/4'];
                    audioEngine.playSequence(pitches.map((p, i) => ({ pitch: p, durationBeats: i === 5 ? 1.2 : 0.7 })));
                  }}
                  className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                >
                  Hear Transposed
                </button>
              </div>
              <MusicStaff
                config={{
                  width: 420,
                  keySignature: transposeTarget,
                  notes: (transposeTarget === 'G'
                    ? ['g/4', 'a/4', 'b/4', 'd/5', 'b/4', 'g/4']
                    : ['f/4', 'g/4', 'a/4', 'c/5', 'a/4', 'f/4']
                  ).map((k, i) => ({
                    keys: [k],
                    duration: i === 5 ? 'h' : 'q',
                    annotation: ['1', '2', '3', '5', '3', '1'][i],
                    color: '#0284C7',
                  })),
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* GAME 7 SANDBOX */}
      {activeTopic === 'terminology' && (
        <div className="space-y-4">
          <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-display font-bold text-base text-violet-950">
                ANZCA Grade One Official Terminology (Page 8)
              </h4>
              <p className="text-sm text-violet-800">
                Standard syllabus terms appear below. Teachers can add the official page 8 terminology list directly in the Teacher Dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTeacherGlossary}
              className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              Edit Teacher Vocabulary
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {vocabulary.map((term) => (
              <div key={term.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h5 className="font-display font-bold text-slate-900">{term.term}</h5>
                    <span className="text-xs text-slate-500">
                      · {term.source === 'teacher-added' ? 'Teacher Page 8 Term' : 'Syllabus Term'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{term.definition}</p>
                  {term.example && <p className="text-xs text-slate-500 mt-1">Example: {term.example}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => audioEngine.speakWord(term.term)}
                  className="p-2 rounded-lg bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-700 cursor-pointer shrink-0"
                  title={`Pronounce ${term.term}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GAME 8 SANDBOX */}
      {activeTopic === 'musical-signs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SIGNS_GALLERY.map((sign) => (
            <div key={sign.name} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display font-bold text-slate-900">{sign.name}</h4>
                <span className="text-xs font-medium text-slate-500">{sign.grade}</span>
              </div>
              <p className="text-sm text-slate-600">{sign.meaning}</p>
              <MusicStaff config={{ ...sign.staff, width: 340 }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
