import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Clock, FileCheck2, RotateCcw, XCircle } from 'lucide-react';
import type { DifficultyLevel, GameId, MockExamResult, QuestionItem } from '../types';
import { generateMockExamQuestions } from '../data/questionBank';
import { GAME_METADATA } from '../utils/musicTheory';
import { audioEngine } from '../utils/audioEngine';
import { QuestionArena } from './QuestionArena';

interface MockExamArenaProps {
  studentName: string;
  allQuestions: QuestionItem[];
  onSaveResult: (result: MockExamResult) => void;
  onExit: () => void;
}

interface ExamAnswerRecord {
  selectedAnswer: string;
  correct: boolean;
}

const DIFFICULTY_OPTIONS: { id: DifficultyLevel; title: string; minutes: number; desc: string }[] = [
  { id: 'easy', title: 'Easy Practice', minutes: 30, desc: 'Foundational Grade One questions with gentle pacing.' },
  { id: 'intermediate', title: 'Intermediate Practice', minutes: 25, desc: 'Balanced Grade One notation, scales, rhythm, and intervals.' },
  { id: 'exam', title: 'ANZCA Grade One Exam Simulation', minutes: 20, desc: 'Full syllabus mix matching official ANZCA Grade One exam rigor.' },
];

export function MockExamArena({
  studentName,
  allQuestions,
  onSaveResult,
  onExit,
}: MockExamArenaProps) {
  const [phase, setPhase] = useState<'intro' | 'testing' | 'results'>('intro');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('exam');
  const [examQuestions, setExamQuestions] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ExamAnswerRecord>>({});
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [totalDurationSeconds, setTotalDurationSeconds] = useState(20 * 60);
  const [savedResult, setSavedResult] = useState<MockExamResult | null>(null);

  useEffect(() => {
    if (phase !== 'testing') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const startExam = () => {
    const selectedDiff = DIFFICULTY_OPTIONS.find((d) => d.id === difficulty) ?? DIFFICULTY_OPTIONS[2];
    const generated = generateMockExamQuestions(allQuestions, difficulty);
    setExamQuestions(generated);
    setAnswers({});
    setCurrentIndex(0);
    const secs = selectedDiff.minutes * 60;
    setSecondsLeft(secs);
    setTotalDurationSeconds(secs);
    setSavedResult(null);
    setPhase('testing');
  };

  const finishExam = () => {
    const breakdown: Record<GameId, { correct: number; total: number }> = {
      'note-detective': { correct: 0, total: 0 },
      'scales-keys': { correct: 0, total: 0 },
      'rhythm-time': { correct: 0, total: 0 },
      intervals: { correct: 0, total: 0 },
      triads: { correct: 0, total: 0 },
      transposition: { correct: 0, total: 0 },
      terminology: { correct: 0, total: 0 },
      'musical-signs': { correct: 0, total: 0 },
    };

    let correctCount = 0;
    examQuestions.forEach((q) => {
      const rec = answers[q.id];
      breakdown[q.gameId].total += 1;
      if (rec?.correct) {
        correctCount += 1;
        breakdown[q.gameId].correct += 1;
      }
    });

    const weakTopics = (Object.keys(breakdown) as GameId[]).filter((gid) => {
      const b = breakdown[gid];
      return b.total > 0 && b.correct / b.total < 0.7;
    });

    const percentage = Math.round((correctCount / Math.max(1, examQuestions.length)) * 100);
    const result: MockExamResult = {
      id: `exam-${Date.now()}`,
      studentName,
      difficulty,
      dateIso: new Date().toISOString(),
      totalQuestions: examQuestions.length,
      correctCount,
      percentage,
      timeUsedSeconds: Math.max(1, totalDurationSeconds - secondsLeft),
      categoryBreakdown: breakdown,
      weakTopics,
    };

    setSavedResult(result);
    onSaveResult(result);
    setPhase('results');
    if (percentage >= 65) {
      audioEngine.playSuccess();
      try {
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      } catch {
        // ignore
      }
    }
  };

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (phase === 'testing' && secondsLeft === 0) {
      finishExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (phase === 'intro') {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">ANZCA Grade One Mock Examination</h2>
            <p className="text-sm text-slate-600">
              30 randomized questions covering all eight syllabus categories. Answers stay hidden until you submit.
            </p>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Back Home
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DIFFICULTY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDifficulty(opt.id)}
              className={`rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                difficulty === opt.id
                  ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-200'
                  : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
              }`}
            >
              <div className="font-display font-bold text-lg text-slate-900">{opt.title}</div>
              <div className="text-xs font-semibold text-purple-700 mt-1 font-mono-num">
                30 Questions · {opt.minutes} Minutes
              </div>
              <p className="text-sm text-slate-600 mt-2">{opt.desc}</p>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="text-sm text-slate-600">
            Examinee: <span className="font-semibold text-slate-900">{studentName}</span>
          </div>
          <button
            type="button"
            onClick={startExam}
            className="px-6 py-3 rounded-xl bg-purple-600 text-white font-display font-bold text-base hover:bg-purple-700 transition-colors cursor-pointer"
          >
            Begin 30-Question Mock Exam
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'results' && savedResult) {
    const incorrectCount = savedResult.totalQuestions - savedResult.correctCount;
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-purple-700">ANZCA Grade One Mock Exam Report</p>
              <h2 className="font-display text-3xl font-extrabold text-slate-900">
                Score: {savedResult.correctCount} / {savedResult.totalQuestions} ({savedResult.percentage}%)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Student: {savedResult.studentName} · Time used: {formatTimer(savedResult.timeUsedSeconds)}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={startExam}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retake Exam
              </button>
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>

          {/* Summary KPI strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <div className="text-xs text-slate-500">Total Score</div>
              <div className="font-mono-num text-2xl font-bold text-slate-900">{savedResult.correctCount * 10} pts</div>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
              <div className="text-xs text-emerald-700">Correct Answers</div>
              <div className="font-mono-num text-2xl font-bold text-emerald-900">{savedResult.correctCount}</div>
            </div>
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4">
              <div className="text-xs text-rose-700">Incorrect Answers</div>
              <div className="font-mono-num text-2xl font-bold text-rose-900">{incorrectCount}</div>
            </div>
            <div className="rounded-xl bg-purple-50 border border-purple-200 p-4">
              <div className="text-xs text-purple-700">Percentage</div>
              <div className="font-mono-num text-2xl font-bold text-purple-900">{savedResult.percentage}%</div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-lg text-slate-900">Performance by Category</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {GAME_METADATA.map((g) => {
                const stat = savedResult.categoryBreakdown[g.id];
                const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                return (
                  <div key={g.id} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-900">{g.title}</span>
                      <span className="font-mono-num font-bold text-slate-700">
                        {stat.correct}/{stat.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${pct >= 70 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Topics needing more practice */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
            <h4 className="font-display font-bold text-slate-900">Topics That Need More Practice</h4>
            {savedResult.weakTopics.length === 0 ? (
              <p className="text-sm text-emerald-800 mt-1">
                Outstanding! You scored 70% or higher across every single ANZCA Grade One category.
              </p>
            ) : (
              <p className="text-sm text-slate-800 mt-1">
                Recommended review:{' '}
                {savedResult.weakTopics
                  .map((id) => GAME_METADATA.find((g) => g.id === id)?.title ?? id)
                  .join(' · ')}
              </p>
            )}
          </div>
        </div>

        {/* Full Question-by-Question Review */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-display font-bold text-xl text-slate-900">Answer Review & Explanations</h3>
          <div className="space-y-3">
            {examQuestions.map((q, idx) => {
              const rec = answers[q.id];
              const isRight = rec?.correct ?? false;
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-slate-900 text-sm">
                      Q{idx + 1}. {q.prompt}
                    </p>
                    {isRight ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600">
                    Your answer: <span className="font-semibold">{rec?.selectedAnswer || 'Not answered'}</span> · Correct answer:{' '}
                    <span className="font-semibold text-emerald-700">{q.correctAnswer}</span>
                  </p>
                  <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-2.5 mt-1">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = examQuestions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-5">
      {/* Exam Header Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display font-bold text-slate-900">
            Question {currentIndex + 1} of {examQuestions.length}
          </p>
          <p className="text-xs text-slate-500 font-mono-num">
            {answeredCount} of {examQuestions.length} answered · Answers hidden until submission
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-mono-num text-sm font-bold ${
              secondsLeft <= 120
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatTimer(secondsLeft)}
          </div>
          <button
            type="button"
            onClick={finishExam}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileCheck2 className="w-4 h-4" />
            Submit Exam
          </button>
        </div>
      </div>

      {/* Question Navigator Strip */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-2xl p-3">
        {examQuestions.map((q, idx) => {
          const isAnswered = Boolean(answers[q.id]);
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`w-8 h-8 rounded-lg text-xs font-mono-num font-bold border cursor-pointer transition-colors ${
                isCurrent
                  ? 'bg-purple-600 text-white border-purple-700'
                  : isAnswered
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {currentQuestion && (
        <QuestionArena
          question={currentQuestion}
          examMode
          initialExamAnswer={answers[currentQuestion.id]?.selectedAnswer ?? ''}
          onAnswerSubmitted={({ correct, selectedAnswer }) => {
            setAnswers((prev) => ({
              ...prev,
              [currentQuestion.id]: { correct, selectedAnswer },
            }));
          }}
          showNextButton={false}
        />
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45 cursor-pointer"
        >
          Previous Question
        </button>

        {currentIndex < examQuestions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.min(examQuestions.length - 1, i + 1))}
            className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
          >
            Next Question
          </button>
        ) : (
          <button
            type="button"
            onClick={finishExam}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
          >
            Finish & View Results
          </button>
        )}
      </div>
    </div>
  );
}
