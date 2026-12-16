import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { QuestionItem, StaffConfig } from '../types';
import { audioEngine } from '../utils/audioEngine';
import {
  ENCOURAGING_MESSAGES,
  RHYTHM_VALUES,
  RETRY_MESSAGES,
  TREBLE_PITCHES_ORDERED,
  formatPitchDisplay,
} from '../utils/musicTheory';
import { MusicStaff } from './MusicStaff';

interface QuestionArenaProps {
  question: QuestionItem;
  pointsPerCorrect?: number;
  /** In exam mode, do not reveal answers immediately and just report selection */
  examMode?: boolean;
  /** Pre-filled answer in exam mode when navigating back */
  initialExamAnswer?: string;
  onAnswerSubmitted: (result: {
    correct: boolean;
    pointsEarned: number;
    selectedAnswer: string;
    attemptsUsed: number;
  }) => void;
  onNext?: () => void;
  showNextButton?: boolean;
}

interface RhythmBlock {
  uid: string;
  id: string;
  name: string;
  duration: string;
  beats: number;
}

export function QuestionArena({
  question,
  pointsPerCorrect = 10,
  examMode = false,
  initialExamAnswer = '',
  onAnswerSubmitted,
  onNext,
  showNextButton = true,
}: QuestionArenaProps) {
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'idle' | 'correct' | 'retry' | 'revealed'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [selectedOption, setSelectedOption] = useState<string>(initialExamAnswer);

  // Staff-click state
  const [clickedPitch, setClickedPitch] = useState<string | null>(
    question.interactionType === 'staff-click' && initialExamAnswer ? initialExamAnswer : null
  );

  // Multi-note triad builder state
  const [builtPitches, setBuiltPitches] = useState<string[]>(
    question.interactionType === 'multi-note-build' && initialExamAnswer
      ? initialExamAnswer.split(',').filter(Boolean)
      : []
  );

  // Rhythm builder state
  const [rhythmBlocks, setRhythmBlocks] = useState<RhythmBlock[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  // Transpose builder state
  const [transposeNotes, setTransposeNotes] = useState<string[]>(() => {
    if (question.interactionType === 'transpose-builder') {
      if (initialExamAnswer) return initialExamAnswer.split(',').filter(Boolean);
      const count = question.targetNotes?.length ?? 4;
      const startPitch = question.targetKey === 'F' ? 'f/4' : 'g/4';
      return Array(count).fill(startPitch);
    }
    return [];
  });
  const [activeTransposeIdx, setActiveTransposeIdx] = useState<number>(0);

  // Reset state whenever question.id changes
  useEffect(() => {
    setAttempts(0);
    setStatus('idle');
    setFeedbackMsg('');
    setSelectedOption(initialExamAnswer);
    setClickedPitch(
      question.interactionType === 'staff-click' && initialExamAnswer ? initialExamAnswer : null
    );
    setBuiltPitches(
      question.interactionType === 'multi-note-build' && initialExamAnswer
        ? initialExamAnswer.split(',').filter(Boolean)
        : []
    );
    setRhythmBlocks([]);
    if (question.interactionType === 'transpose-builder') {
      if (initialExamAnswer) {
        setTransposeNotes(initialExamAnswer.split(',').filter(Boolean));
      } else {
        const count = question.targetNotes?.length ?? 4;
        const startPitch = question.targetKey === 'F' ? 'f/4' : 'g/4';
        setTransposeNotes(Array(count).fill(startPitch));
      }
      setActiveTransposeIdx(0);
    }
  }, [question.id, question.interactionType, question.targetKey, question.targetNotes, initialExamAnswer]);

  const playQuestionAudio = () => {
    if (question.audioNotes && question.audioNotes.length > 0) {
      audioEngine.playSequence(question.audioNotes, 95);
    } else if (question.pronounceText) {
      audioEngine.speakWord(question.pronounceText);
    }
  };

  const triggerSuccessCelebration = () => {
    audioEngine.playSuccess();
    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.68 },
      });
    } catch {
      // ignore if canvas-confetti fails in headless DOM
    }
  };

  const evaluateAnswer = (candidate: string, isCorrect: boolean) => {
    if (examMode) {
      setSelectedOption(candidate);
      onAnswerSubmitted({
        correct: isCorrect,
        pointsEarned: isCorrect ? pointsPerCorrect : 0,
        selectedAnswer: candidate,
        attemptsUsed: 1,
      });
      return;
    }

    if (status === 'correct' || status === 'revealed') return;

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setSelectedOption(candidate);

    if (isCorrect) {
      const msg = ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];
      setFeedbackMsg(msg);
      setStatus('correct');
      triggerSuccessCelebration();
      onAnswerSubmitted({
        correct: true,
        pointsEarned: pointsPerCorrect,
        selectedAnswer: candidate,
        attemptsUsed: nextAttempts,
      });
    } else {
      audioEngine.playError();
      if (nextAttempts >= 2) {
        setFeedbackMsg('Here is the correct answer and explanation:');
        setStatus('revealed');
        onAnswerSubmitted({
          correct: false,
          pointsEarned: 0,
          selectedAnswer: candidate,
          attemptsUsed: nextAttempts,
        });
      } else {
        const msg = RETRY_MESSAGES[Math.floor(Math.random() * RETRY_MESSAGES.length)];
        setFeedbackMsg(msg);
        setStatus('retry');
      }
    }
  };

  const handleStaffPitchClick = (pitchKey: string) => {
    audioEngine.playNote(pitchKey, 0.55);

    if (question.interactionType === 'staff-click') {
      if (!examMode && (status === 'correct' || status === 'revealed')) return;
      setClickedPitch(pitchKey);
      if (examMode) {
        const isCorrect = pitchKey.toLowerCase() === question.correctAnswer.toLowerCase();
        onAnswerSubmitted({
          correct: isCorrect,
          pointsEarned: isCorrect ? pointsPerCorrect : 0,
          selectedAnswer: pitchKey,
          attemptsUsed: 1,
        });
      }
    } else if (question.interactionType === 'multi-note-build') {
      if (!examMode && (status === 'correct' || status === 'revealed')) return;
      setBuiltPitches((prev) => {
        const exists = prev.includes(pitchKey);
        const next = exists
          ? prev.filter((p) => p !== pitchKey)
          : prev.length < 3
            ? [...prev, pitchKey]
            : [...prev.slice(1), pitchKey];

        if (examMode) {
          const sortedTarget = [...(question.targetNotes ?? [])].sort().join(',');
          const sortedBuilt = [...next].sort().join(',');
          onAnswerSubmitted({
            correct: sortedBuilt === sortedTarget,
            pointsEarned: sortedBuilt === sortedTarget ? pointsPerCorrect : 0,
            selectedAnswer: next.join(','),
            attemptsUsed: 1,
          });
        }
        return next;
      });
    }
  };

  // Build dynamic StaffConfig for interactive staff-click / multi-note-build / rhythm-builder
  const renderStaffConfig = (): StaffConfig | null => {
    if (question.interactionType === 'staff-click') {
      const baseNotes = question.staff?.notes ? [...question.staff.notes] : [];
      if (clickedPitch) {
        baseNotes.push({
          keys: [clickedPitch],
          duration: 'w',
          color:
            status === 'correct'
              ? '#059669'
              : status === 'retry'
                ? '#DC2626'
                : '#7C3AED',
        });
      } else if (status === 'revealed') {
        baseNotes.push({
          keys: [question.correctAnswer],
          duration: 'w',
          color: '#059669',
          annotation: formatPitchDisplay(question.correctAnswer),
        });
      }
      return {
        ...question.staff,
        notes: baseNotes,
      };
    }

    if (question.interactionType === 'multi-note-build') {
      const displayKeys =
        status === 'revealed' && question.targetNotes
          ? question.targetNotes
          : builtPitches;
      return {
        keySignature: question.staff?.keySignature ?? 'C',
        notes:
          displayKeys.length > 0
            ? [
                {
                  keys: [...displayKeys].sort((a, b) => {
                    const idxA = TREBLE_PITCHES_ORDERED.findIndex((p) => p.key === a);
                    const idxB = TREBLE_PITCHES_ORDERED.findIndex((p) => p.key === b);
                    return idxA - idxB;
                  }),
                  duration: 'w',
                  color:
                    status === 'correct' || status === 'revealed'
                      ? '#059669'
                      : '#7C3AED',
                },
              ]
            : [],
      };
    }

    return question.staff ?? null;
  };

  const currentBeatsTotal = rhythmBlocks.reduce((sum, b) => sum + b.beats, 0);
  const targetBeats = question.targetBeats ?? 4;

  const addRhythmBlock = (item: (typeof RHYTHM_VALUES)[number]) => {
    if (!examMode && (status === 'correct' || status === 'revealed')) return;
    if (currentBeatsTotal + item.beats > targetBeats + 0.01) {
      audioEngine.playError();
      setFeedbackMsg(`That would exceed ${targetBeats} beats! Remove a note or try a smaller value.`);
      setStatus('retry');
      return;
    }
    audioEngine.playMetronomeTick(true);
    const updated = [
      ...rhythmBlocks,
      {
        uid: `${item.id}-${Date.now()}-${Math.random()}`,
        id: item.id,
        name: item.name,
        duration: item.duration,
        beats: item.beats,
      },
    ];
    setRhythmBlocks(updated);
    if (status === 'retry') {
      setStatus('idle');
      setFeedbackMsg('');
    }
    if (examMode) {
      const sum = updated.reduce((s, b) => s + b.beats, 0);
      const isCorrect = Math.abs(sum - targetBeats) < 0.01;
      onAnswerSubmitted({
        correct: isCorrect,
        pointsEarned: isCorrect ? pointsPerCorrect : 0,
        selectedAnswer: String(sum),
        attemptsUsed: 1,
      });
    }
  };

  const shiftTransposeNote = (delta: number) => {
    if (!examMode && (status === 'correct' || status === 'revealed')) return;
    setTransposeNotes((prev) => {
      const currentKey = prev[activeTransposeIdx] ?? 'g/4';
      const curIdx = TREBLE_PITCHES_ORDERED.findIndex((p) => p.key === currentKey);
      const nextIdx = Math.max(0, Math.min(TREBLE_PITCHES_ORDERED.length - 1, (curIdx === -1 ? 6 : curIdx) + delta));
      const newKey = TREBLE_PITCHES_ORDERED[nextIdx].key;
      const playPitch = question.targetKey === 'F' && newKey === 'b/4' ? 'bb/4' : newKey;
      audioEngine.playNote(playPitch, 0.55);

      const nextArr = [...prev];
      nextArr[activeTransposeIdx] = newKey;
      if (examMode) {
        const expected = (question.targetNotes ?? []).join(',');
        const actual = nextArr.join(',');
        onAnswerSubmitted({
          correct: actual === expected,
          pointsEarned: actual === expected ? pointsPerCorrect : 0,
          selectedAnswer: actual,
          attemptsUsed: 1,
        });
      }
      return nextArr;
    });
  };

  const staffConfig = renderStaffConfig();
  const isLocked = !examMode && (status === 'correct' || status === 'revealed');

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs">
      {/* Header metadata line (zero-pill unboxed text) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-medium text-slate-500 flex items-center gap-2">
          <span>{question.activityTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{question.difficulty}</span>
          {question.isCustom && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-purple-700 font-semibold">Teacher Question</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {question.pronounceText && (
            <button
              type="button"
              onClick={() => audioEngine.speakWord(question.pronounceText!)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Pronounce Term
            </button>
          )}
          {question.audioNotes && question.audioNotes.length > 0 && (
            <button
              type="button"
              onClick={playQuestionAudio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              {question.interactionType === 'tone-semitone-audio' ? 'Play Two Notes' : 'Hear Music'}
            </button>
          )}
        </div>
      </div>

      {/* Prompt */}
      <h3 className="font-display text-xl md:text-2xl font-bold text-slate-900 leading-snug text-balance">
        {question.prompt}
      </h3>

      {/* Standard or Interactive Staff */}
      {staffConfig && question.interactionType !== 'rhythm-builder' && question.interactionType !== 'transpose-builder' && (
        <div className="space-y-2">
          <MusicStaff
            config={staffConfig}
            interactive={
              question.interactionType === 'staff-click' ||
              question.interactionType === 'multi-note-build'
            }
            selectedPitches={
              question.interactionType === 'staff-click'
                ? clickedPitch
                  ? [clickedPitch]
                  : []
                : builtPitches
            }
            onStaffPitchClick={handleStaffPitchClick}
          />
          {(question.interactionType === 'staff-click' || question.interactionType === 'multi-note-build') && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-sm text-slate-600">
                {question.interactionType === 'staff-click'
                  ? clickedPitch
                    ? `Selected note: ${formatPitchDisplay(clickedPitch)}`
                    : 'Click directly on a line, space, or ledger line above.'
                  : `Selected chord notes (${builtPitches.length}/3): ${
                      builtPitches.length > 0 ? builtPitches.map(formatPitchDisplay).join(' – ') : 'None yet'
                    }`}
              </p>

              {!examMode && (
                <div className="flex items-center gap-2">
                  {question.interactionType === 'multi-note-build' && builtPitches.length > 0 && !isLocked && (
                    <button
                      type="button"
                      onClick={() => audioEngine.playChord(builtPitches)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Hear Triad
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={
                      isLocked ||
                      (question.interactionType === 'staff-click' ? !clickedPitch : builtPitches.length !== 3)
                    }
                    onClick={() => {
                      if (question.interactionType === 'staff-click' && clickedPitch) {
                        evaluateAnswer(
                          clickedPitch,
                          clickedPitch.toLowerCase() === question.correctAnswer.toLowerCase()
                        );
                      } else if (question.interactionType === 'multi-note-build') {
                        const sortedTarget = [...(question.targetNotes ?? [])].sort().join(',');
                        const sortedBuilt = [...builtPitches].sort().join(',');
                        evaluateAnswer(builtPitches.join(','), sortedBuilt === sortedTarget);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Check Answer
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Multiple choice / Tone-Semitone options */}
      {(question.interactionType === 'multiple-choice' || question.interactionType === 'tone-semitone-audio') &&
        question.options && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrectOpt = opt === question.correctAnswer;
              let btnStyle =
                'border-slate-200 bg-slate-50/70 hover:bg-purple-50 hover:border-purple-300 text-slate-900';

              if (examMode && isSelected) {
                btnStyle = 'border-purple-600 bg-purple-50 text-purple-950 ring-2 ring-purple-200';
              } else if (!examMode && isSelected && status === 'correct') {
                btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
              } else if (!examMode && isSelected && status === 'retry') {
                btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
              } else if (!examMode && status === 'revealed' && isCorrectOpt) {
                btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
              }

              return (
                <button
                  key={`${opt}-${idx}`}
                  type="button"
                  disabled={isLocked}
                  onClick={() => evaluateAnswer(opt, opt === question.correctAnswer)}
                  className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left font-medium text-base transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {!examMode && (isSelected && status === 'correct' || (status === 'revealed' && isCorrectOpt)) && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {!examMode && isSelected && status === 'retry' && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}

      {/* Drag & Drop Rhythm Bar Builder */}
      {question.interactionType === 'rhythm-builder' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            <div className="text-sm font-semibold text-slate-700">
              Time Signature: <span className="text-purple-700 font-bold">{question.targetKey ?? '4/4'}</span>
            </div>
            <div className="font-mono-num text-sm font-bold text-slate-900">
              Beats in bar: {currentBeatsTotal} / {targetBeats}
            </div>
          </div>

          {/* Drop Zone & Live Staff */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const itemId = e.dataTransfer.getData('text/plain');
              const found = RHYTHM_VALUES.find((r) => r.id === itemId);
              if (found) addRhythmBlock(found);
            }}
            className={`rounded-2xl border-2 border-dashed p-3 transition-colors ${
              isDragOver ? 'border-purple-500 bg-purple-50/70' : 'border-slate-300 bg-slate-50/50'
            }`}
          >
            <MusicStaff
              config={{
                timeSignature: question.targetKey ?? '4/4',
                autoBeam: true,
                notes:
                  rhythmBlocks.length > 0
                    ? rhythmBlocks.map((b) => ({
                        keys: ['b/4'],
                        duration: b.duration,
                      }))
                    : [{ keys: ['b/4'], duration: 'qr', color: '#94A3B8', annotation: 'Drop here' }],
              }}
            />

            {rhythmBlocks.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3 justify-center">
                {rhythmBlocks.map((b, i) => (
                  <button
                    key={b.uid}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      const next = rhythmBlocks.filter((_, idx) => idx !== i);
                      setRhythmBlocks(next);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
                  >
                    <span>{b.name} ({b.beats})</span>
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Palette of draggable/tappable rhythm values */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">
              Drag a note/rest onto the bar above, or tap to add it:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {RHYTHM_VALUES.filter((r) => r.beats <= targetBeats).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  draggable={!isLocked}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                  onClick={() => addRhythmBlock(item)}
                  disabled={isLocked}
                  className="px-3 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left transition-colors cursor-grab active:cursor-grabbing disabled:opacity-50"
                >
                  <div className="text-xs font-bold text-slate-900 truncate">{item.name}</div>
                  <div className="text-[11px] font-medium text-amber-800 font-mono-num">
                    {item.beats === 0.5 ? '½' : item.beats === 1.5 ? '1½' : item.beats} beat{item.beats === 1 ? '' : 's'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {!examMode && (
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={isLocked || rhythmBlocks.length === 0}
                onClick={() => setRhythmBlocks([])}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer disabled:opacity-45"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Bar
              </button>
              <button
                type="button"
                disabled={isLocked || rhythmBlocks.length === 0}
                onClick={() => {
                  const isCorrect = Math.abs(currentBeatsTotal - targetBeats) < 0.01;
                  evaluateAnswer(`${currentBeatsTotal} beats`, isCorrect);
                }}
                className="px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 disabled:opacity-45 cursor-pointer"
              >
                Check Rhythm Bar
              </button>
            </div>
          )}
        </div>
      )}

      {/* Interactive Melody Transposition Builder */}
      {question.interactionType === 'transpose-builder' && (
        <div className="space-y-4">
          {question.staff && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1.5">
                Original Melody (C Major)
              </p>
              <MusicStaff config={question.staff} />
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <p className="text-xs font-semibold text-purple-700">
                Target Melody ({question.targetKey === 'F' ? 'F Major — 1 flat Bb' : 'G Major — 1 sharp F#'}) — click a note below then move it up or down
              </p>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSequence(
                    transposeNotes.map((p) => ({
                      pitch: question.targetKey === 'F' && p === 'b/4' ? 'bb/4' : p,
                      durationBeats: 0.9,
                    })),
                    100
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-semibold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Preview My Melody
              </button>
            </div>

            <MusicStaff
              config={{
                keySignature: question.targetKey ?? 'G',
                notes: (status === 'revealed' && question.targetNotes ? question.targetNotes : transposeNotes).map(
                  (k, idx) => ({
                    keys: [k],
                    duration: 'q',
                    color:
                      status === 'correct' || status === 'revealed'
                        ? '#059669'
                        : idx === activeTransposeIdx
                          ? '#7C3AED'
                          : '#0F172A',
                    annotation: formatPitchDisplay(
                      question.targetKey === 'F' && k === 'b/4' ? 'bb/4' : k
                    ),
                  })
                ),
              }}
              activeNoteIndex={isLocked ? null : activeTransposeIdx}
              onNoteIndexClick={(idx) => {
                if (!isLocked) setActiveTransposeIdx(idx);
              }}
            />

            {!isLocked && (
              <div className="flex flex-wrap items-center justify-between gap-3 mt-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="flex items-center gap-2 flex-wrap">
                  {transposeNotes.map((k, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveTransposeIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        activeTransposeIdx === idx
                          ? 'bg-purple-600 text-white border-purple-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Note {idx + 1}: {formatPitchDisplay(question.targetKey === 'F' && k === 'b/4' ? 'bb/4' : k)}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => shiftTransposeNote(-1)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    Step Down
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftTransposeNote(1)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    Step Up
                  </button>
                  {!examMode && (
                    <button
                      type="button"
                      onClick={() => {
                        const expected = (question.targetNotes ?? []).join(',');
                        const actual = transposeNotes.join(',');
                        evaluateAnswer(actual, actual === expected);
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 cursor-pointer"
                    >
                      Check Transposition
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Automatic Feedback Banner (not shown in examMode before submission) */}
      {!examMode && status !== 'idle' && (
        <div
          className={`animate-pop-in rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            status === 'correct'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : status === 'retry'
                ? 'bg-rose-50 border-rose-200 text-rose-950'
                : 'bg-amber-50 border-amber-200 text-slate-900'
          }`}
        >
          <div className="flex items-start gap-3">
            {status === 'correct' ? (
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 font-bold text-lg">
                ✓
              </div>
            ) : status === 'retry' ? (
              <div className="w-9 h-9 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0 font-bold text-lg">
                ✗
              </div>
            ) : (
              <Sparkles className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            )}

            <div>
              <p className="font-display font-bold text-base">
                {feedbackMsg}
                {status === 'correct' && ` +${pointsPerCorrect} points`}
              </p>
              {(status === 'correct' || status === 'revealed') && (
                <p className="text-sm text-slate-700 mt-1">{question.explanation}</p>
              )}
              {status === 'retry' && (
                <p className="text-xs text-rose-800 mt-0.5">No points deducted — give it another try!</p>
              )}
            </div>
          </div>

          {showNextButton && (status === 'correct' || status === 'revealed') && onNext && (
            <button
              type="button"
              onClick={onNext}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Next Question
            </button>
          )}
        </div>
      )}
    </div>
  );
}
