import { Award, Star, Trophy } from 'lucide-react';
import type { MockExamResult, StudentProfile, TeamProfile } from '../types';
import { ACHIEVEMENT_DEFINITIONS, GAME_METADATA } from '../utils/musicTheory';

interface ScoreboardViewProps {
  students: StudentProfile[];
  activeStudent: StudentProfile;
  teams: TeamProfile[];
  examResults: MockExamResult[];
  onSelectStudent: (id: string) => void;
}

export function ScoreboardView({
  students,
  activeStudent,
  teams,
  examResults,
  onSelectStudent,
}: ScoreboardViewProps) {
  const sortedStudents = [...students].sort((a, b) => b.score - a.score);
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  const hasCompletedExam = examResults.some(
    (e) => e.studentName.toLowerCase() === activeStudent.name.toLowerCase()
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Scoreboard & Achievements</h2>
          <p className="text-sm text-slate-600">
            Track individual stars, topic mastery across all 8 ANZCA Grade One modules, and classroom team standings.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-500">Active Musician</div>
            <div className="font-display font-bold text-lg text-purple-700">{activeStudent.name}</div>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-center">
            <div className="text-xs text-amber-800">Stars Earned</div>
            <div className="font-mono-num font-extrabold text-xl text-amber-900 flex items-center justify-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              {activeStudent.stars}
            </div>
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display font-bold text-lg text-slate-900">Achievements for {activeStudent.name}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ACHIEVEMENT_DEFINITIONS.map((ach) => {
            let unlocked = false;
            if (ach.thresholdScore) unlocked = activeStudent.score >= ach.thresholdScore;
            if (ach.gameId && ach.thresholdGame) {
              unlocked = (activeStudent.topicStats[ach.gameId]?.correct ?? 0) >= ach.thresholdGame;
            }
            if (ach.requiresExam) unlocked = hasCompletedExam;

            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 space-y-1.5 transition-all ${
                  unlocked
                    ? 'bg-amber-50/80 border-amber-300'
                    : 'bg-slate-50 border-slate-200 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award className={`w-5 h-5 ${unlocked ? 'text-amber-500' : 'text-slate-400'}`} />
                  <span className="text-xs font-semibold text-slate-600">
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <div className="font-display font-bold text-sm text-slate-900">{ach.title}</div>
                <p className="text-xs text-slate-600">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Topic Mastery Breakdown */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display font-bold text-lg text-slate-900">Topic Progress for {activeStudent.name}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {GAME_METADATA.map((g) => {
            const st = activeStudent.topicStats[g.id] ?? { correct: 0, attempts: 0 };
            const pct = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
            return (
              <div key={g.id} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-900">
                    {g.number}. {g.title}
                  </span>
                  <span className="font-mono-num text-xs font-bold text-slate-700">
                    {st.correct}✓ / {st.attempts} tries ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-purple-600" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-lg text-slate-900">Student Leaderboard</h3>
          <div className="divide-y divide-slate-100">
            {sortedStudents.map((st, idx) => (
              <div key={st.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 font-mono-num font-bold text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectStudent(st.id)}
                      className="font-semibold text-slate-900 hover:text-purple-700 cursor-pointer"
                    >
                      {st.name}
                    </button>
                    <p className="text-xs text-slate-500">
                      {st.correctCount} correct · {st.stars} stars
                    </p>
                  </div>
                </div>
                <div className="font-mono-num font-bold text-lg text-slate-900">{st.score} pts</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-lg text-slate-900">Team Standings</h3>
          <div className="divide-y divide-slate-100">
            {sortedTeams.map((t, idx) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {idx === 0 ? (
                    <Trophy className="w-5 h-5 text-amber-500" />
                  ) : (
                    <span className="w-5 text-center font-mono-num text-xs font-bold text-slate-500">{idx + 1}</span>
                  )}
                  <span className="font-semibold text-slate-900">{t.name}</span>
                </div>
                <div className="font-mono-num font-bold text-lg text-slate-900">{t.score} pts</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
