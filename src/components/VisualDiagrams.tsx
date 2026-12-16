import { Volume2 } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { SYLLABUS_SCALES } from '../utils/musicTheory';
import { MusicStaff } from './MusicStaff';

interface MascotGuideProps {
  character?: 'clef' | 'guitar';
  message: string;
  subMessage?: string;
}

export function MascotGuide({ character = 'clef', message, subMessage }: MascotGuideProps) {
  const imgSrc =
    character === 'clef'
      ? '/src/assets/images/mascot_clef_guide_1797429104340.jpg'
      : '/src/assets/images/mascot_guitar_buddy_1797429104428.jpg';

  return (
    <div className="flex items-center gap-4 bg-white border border-purple-100 rounded-2xl p-4 shadow-xs">
      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-purple-50 border border-purple-100">
        <img
          src={imgSrc}
          alt={character === 'clef' ? 'Treble Clef Guide Mascot' : 'Guitar Buddy Mascot'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="min-w-0">
        <p className="font-display font-semibold text-slate-900 text-base leading-snug">{message}</p>
        {subMessage && <p className="text-sm text-slate-600 mt-0.5 leading-snug">{subMessage}</p>}
      </div>
    </div>
  );
}

interface ScaleKeyboardDiagramProps {
  scaleName: keyof typeof SYLLABUS_SCALES;
}

const KEYBOARD_OCTAVE = [
  { note: 'C', pitch: 'c/4', isBlack: false },
  { note: 'C#', pitch: 'c#/4', isBlack: true },
  { note: 'D', pitch: 'd/4', isBlack: false },
  { note: 'D#', pitch: 'd#/4', isBlack: true },
  { note: 'E', pitch: 'e/4', isBlack: false },
  { note: 'F', pitch: 'f/4', isBlack: false },
  { note: 'F#', pitch: 'f#/4', isBlack: true },
  { note: 'G', pitch: 'g/4', isBlack: false },
  { note: 'G#', pitch: 'g#/4', isBlack: true },
  { note: 'A', pitch: 'a/4', isBlack: false },
  { note: 'Bb', pitch: 'bb/4', isBlack: true },
  { note: 'B', pitch: 'b/4', isBlack: false },
  { note: 'C5', pitch: 'c/5', isBlack: false },
];

export function ScaleVisualExplorer({ scaleName }: ScaleKeyboardDiagramProps) {
  const scale = SYLLABUS_SCALES[scaleName];

  const handlePlayScale = () => {
    audioEngine.playSequence(
      scale.notes.map((pitch) => ({ pitch, durationBeats: 0.65 })),
      105
    );
  };

  const normalizedLabels = new Set<string>(scale.labels.map((l) => l.toUpperCase()));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-display text-lg font-bold text-slate-900">{scaleName} — Visual Scale & Step Diagram</h4>
          <p className="text-sm text-slate-600">{scale.description}</p>
        </div>
        <button
          type="button"
          onClick={handlePlayScale}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" />
          Hear Scale
        </button>
      </div>

      {/* Real VexFlow Notation */}
      <MusicStaff
        config={{
          keySignature: scale.keySignature,
          notes: scale.notes.map((k, idx) => ({
            keys: [k],
            duration: 'q',
            annotation: String(idx === 7 ? 8 : idx + 1),
            color:
              scaleName === 'A Harmonic Minor' && idx === 6
                ? '#7C3AED'
                : undefined,
          })),
        }}
      />

      {/* Tone / Semitone step pattern */}
      <div className="grid grid-cols-7 gap-2 pt-1">
        {scale.pattern.map((step, i) => {
          const isHalf = step === 'Semitone';
          const isAugmented = step.includes('half');
          return (
            <div
              key={i}
              className={`rounded-xl px-2 py-2 text-center border text-xs font-semibold ${
                isAugmented
                  ? 'bg-orange-50 border-orange-200 text-orange-800'
                  : isHalf
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}
            >
              <div className="text-[11px] font-medium opacity-75">
                {scale.labels[i]} → {scale.labels[i + 1]}
              </div>
              <div className="mt-0.5">{step}</div>
            </div>
          );
        })}
      </div>

      {/* Interactive mini piano keyboard showing highlighted scale tones */}
      <div className="pt-2">
        <p className="text-xs font-medium text-slate-500 mb-2">
          Click any key to hear it — highlighted keys belong to {scaleName}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {KEYBOARD_OCTAVE.map((k) => {
            const cleanName = k.note.replace('5', '');
            const inScale =
              normalizedLabels.has(cleanName.toUpperCase()) ||
              (scaleName === 'G Major' && cleanName === 'F#') ||
              (scaleName === 'A Harmonic Minor' && cleanName === 'G#') ||
              (scaleName === 'F Major' && cleanName === 'Bb');

            return (
              <button
                key={k.note}
                type="button"
                onClick={() => audioEngine.playNote(k.pitch, 0.7)}
                className={`min-w-[44px] h-12 rounded-lg text-xs font-semibold border transition-transform active:scale-95 cursor-pointer ${
                  k.isBlack
                    ? inScale
                      ? 'bg-purple-700 text-white border-purple-800'
                      : 'bg-slate-800 text-slate-300 border-slate-900'
                    : inScale
                      ? 'bg-amber-100 text-slate-900 border-amber-400'
                      : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {k.note}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
