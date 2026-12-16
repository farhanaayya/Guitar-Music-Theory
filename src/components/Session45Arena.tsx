import { useEffect, useState } from 'react';
import { Clock, Pause, Play, Plus, RotateCcw, SkipForward } from 'lucide-react';
import type { DifficultyLevel, GameId, QuestionItem } from '../types';
import { getQuestionsForGame } from '../data/questionBank';
import { SESSION_45_STAGES } from '../utils/musicTheory';
import { QuestionArena } from './QuestionArena';

interface Session45ArenaProps {
  allQuestions: QuestionItem[];
  difficulty: DifficultyLevel;
  onRecordAnswer: (gameId: GameId, correct: boolean, points: number) => void;
  onExit: () => void;
}

export function Session45Arena({
  allQuestions,
  difficulty,
  onRecordAnswer,
  onExit,
}: Session45ArenaProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [running, setRunning] = useState(true);
  const [stageSecondsLeft, setStageSecondsLeft] = useState(SESSION_45_STAGES[0].durationMinutes * 60);
  const [stageQuestionIdx, setStageQuestionIdx] = useState(0);
  const [stageDeck, setStageDeck] = useState<QuestionItem[]>(() => {
    const firstStage = SESSION_45_STAGES[0];
    return firstStage.gameIds.flatMap((gid) => getQuestionsForGame(gid, allQuestions, difficulty));
  });

  const currentStage = SESSION_45_STAGES[stageIndex];

  const loadStage = (idx: number) => {
    const stage = SESSION_45_STAGES[idx];
    setStageIndex(idx);
    setStageSecondsLeft(stage.durationMinutes * 60);
    const pool = stage.gameIds.flatMap((gid) => getQuestionsForGame(gid, allQuestions, difficulty));
    setStageDeck(pool);
    setStageQuestionIdx(0);
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setStageSecondsLeft((prev) => {
        if (prev <= 1) {
          if (stageIndex < SESSION_45_STAGES.length - 1) {
            loadStage(stageIndex + 1);
          } else {
            setRunning(false);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, stageIndex]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const overallProgressPct = Math.round(((stageIndex + 1) / SESSION_45_STAGES.length) * 100);
  const currentQuestion = stageDeck[stageQuestionIdx % Math.max(1, stageDeck.length)];

  return (
    <div className="space-y-5">
      {/* 45-Minute Session Header & Teacher Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-purple-700">
              45-Minute Classroom Learning Adventure · Stage {stageIndex + 1} of {SESSION_45_STAGES.length}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900">{currentStage.title}</h2>
            <p className="text-sm text-slate-600">{currentStage.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 border border-purple-200 font-mono-num text-lg font-bold text-purple-900">
              <Clock className="w-4 h-4 text-purple-700" />
              {formatClock(stageSecondsLeft)}
            </div>

            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pause' : 'Start'}
            </button>

            <button
              type="button"
              onClick={() => setStageSecondsLeft((s) => s + 120)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              title="Teacher Control: Extend activity by 2 minutes"
            >
              <Plus className="w-3.5 h-3.5" />
              +2 Min
            </button>

            <button
              type="button"
              disabled={stageIndex >= SESSION_45_STAGES.length - 1}
              onClick={() => loadStage(Math.min(SESSION_45_STAGES.length - 1, stageIndex + 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-45 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Skip Stage
            </button>

            <button
              type="button"
              onClick={() => {
                loadStage(0);
                setRunning(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>

            <button
              type="button"
              onClick={onExit}
              className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>

        {/* 45-min Session Progress Bar */}
        <div className="space-y-2">
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 via-blue-600 to-amber-500 transition-all"
              style={{ width: `${overallProgressPct}%` }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {SESSION_45_STAGES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => loadStage(idx)}
                className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                  idx === stageIndex
                    ? 'bg-purple-600 text-white border-purple-700'
                    : idx < stageIndex
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="text-[11px] font-mono-num opacity-80">{st.durationMinutes} min</div>
                <div className="text-xs font-semibold truncate">{st.title}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {currentQuestion && (
        <QuestionArena
          question={currentQuestion}
          onAnswerSubmitted={({ correct, pointsEarned }) => {
            onRecordAnswer(currentQuestion.gameId, correct, pointsEarned);
          }}
          onNext={() => setStageQuestionIdx((i) => i + 1)}
        />
      )}
    </div>
  );
}
