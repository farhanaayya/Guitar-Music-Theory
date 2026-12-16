import { useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Flame, RotateCcw, Trophy, Users } from 'lucide-react';
import type { DifficultyLevel, GameId, QuestionItem, TeamProfile } from '../types';
import { getQuestionsForGame } from '../data/questionBank';
import { GAME_METADATA } from '../utils/musicTheory';
import { audioEngine } from '../utils/audioEngine';
import { QuestionArena } from './QuestionArena';

interface TeamBattleArenaProps {
  teams: TeamProfile[];
  allQuestions: QuestionItem[];
  defaultDifficulty: DifficultyLevel;
  onUpdateTeams: (updated: TeamProfile[]) => void;
  onExit: () => void;
}

const TEAM_COLORS: Record<TeamProfile['color'], { card: string; accent: string; badge: string }> = {
  red: { card: 'border-rose-300 bg-rose-50/70', accent: 'text-rose-700', badge: 'bg-rose-600 text-white' },
  blue: { card: 'border-blue-300 bg-blue-50/70', accent: 'text-blue-700', badge: 'bg-blue-600 text-white' },
  yellow: { card: 'border-amber-300 bg-amber-50/70', accent: 'text-amber-800', badge: 'bg-amber-500 text-slate-950' },
  green: { card: 'border-emerald-300 bg-emerald-50/70', accent: 'text-emerald-700', badge: 'bg-emerald-600 text-white' },
};

export function TeamBattleArena({
  teams,
  allQuestions,
  defaultDifficulty,
  onUpdateTeams,
  onExit,
}: TeamBattleArenaProps) {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'finished'>('setup');
  const [activeTeamCount, setActiveTeamCount] = useState<number>(Math.min(4, Math.max(2, teams.length)));
  const [selectedCategory, setSelectedCategory] = useState<GameId | 'all'>('all');
  const [turnsPerTeam, setTurnsPerTeam] = useState<number>(3);
  const [battleTeams, setBattleTeams] = useState<TeamProfile[]>(teams);
  const [deck, setDeck] = useState<QuestionItem[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);

  const participatingTeams = battleTeams.slice(0, activeTeamCount);
  const totalRounds = participatingTeams.length * turnsPerTeam;

  const startBattle = () => {
    const resetTeams = battleTeams.map((t) => ({ ...t, score: 0, correctCount: 0 }));
    setBattleTeams(resetTeams);
    onUpdateTeams(resetTeams);

    let pool = getQuestionsForGame(selectedCategory, allQuestions, defaultDifficulty);
    while (pool.length < totalRounds) {
      pool = [...pool, ...getQuestionsForGame(selectedCategory, allQuestions, defaultDifficulty)];
    }
    setDeck(pool.slice(0, totalRounds));
    setQuestionIndex(0);
    setPhase('playing');
  };

  if (phase === 'setup') {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Guitar Team Battle Setup</h2>
            <p className="text-sm text-slate-600">
              Create 2–4 teams. Teams take turns answering questions with Bonus Rounds (20 pts) and a Final Team Challenge (30 pts).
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
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">Number of Teams</label>
            <div className="flex gap-2">
              {[2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setActiveTeamCount(num)}
                  className={`flex-1 py-2.5 rounded-xl font-semibold text-sm border cursor-pointer ${
                    activeTeamCount === num
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {num} Teams
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">Game Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as GameId | 'all')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-900"
            >
              <option value="all">All 8 ANZCA Grade One Games</option>
              {GAME_METADATA.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.number}. {g.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">Questions per Team</label>
            <div className="flex gap-2">
              {[2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTurnsPerTeam(n)}
                  className={`flex-1 py-2.5 rounded-xl font-semibold text-sm border cursor-pointer ${
                    turnsPerTeam === n
                      ? 'bg-blue-600 text-white border-blue-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {n} Turns
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {participatingTeams.map((team, idx) => (
            <div key={team.id} className={`rounded-xl border p-4 space-y-2 ${TEAM_COLORS[team.color].card}`}>
              <div className="flex items-center gap-2">
                <Users className={`w-4 h-4 ${TEAM_COLORS[team.color].accent}`} />
                <span className="text-xs font-semibold text-slate-600">Team {idx + 1}</span>
              </div>
              <input
                type="text"
                value={team.name}
                onChange={(e) => {
                  const next = [...battleTeams];
                  next[idx] = { ...next[idx], name: e.target.value };
                  setBattleTeams(next);
                  onUpdateTeams(next);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-900"
                aria-label={`Team ${idx + 1} name`}
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={startBattle}
            className="px-6 py-3 rounded-xl bg-orange-500 text-white font-display font-bold text-base hover:bg-orange-600 transition-colors cursor-pointer"
          >
            Start Team Battle ({totalRounds} Questions)
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'finished') {
    const sorted = [...participatingTeams].sort((a, b) => b.score - a.score);
    const topScore = sorted[0]?.score ?? 0;
    const winners = sorted.filter((t) => t.score === topScore);

    return (
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="relative h-56 w-full bg-purple-950">
          <img
            src="/src/assets/images/trophy_stage_banner_1797429104841.jpg"
            alt="Winning Team Trophy Stage"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent flex items-end p-6">
            <div>
              <p className="text-amber-300 font-semibold text-sm">Guitar Team Battle Complete</p>
              <h2 className="font-display text-3xl font-extrabold text-white">
                {winners.length > 1
                  ? `Tie Victory: ${winners.map((w) => w.name).join(' & ')}!`
                  : `${winners[0]?.name} Wins!`}
              </h2>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sorted.map((team, rank) => (
              <div key={team.id} className={`rounded-2xl border p-4 space-y-2 ${TEAM_COLORS[team.color].card}`}>
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-lg text-slate-900">{team.name}</span>
                  {rank === 0 && <Trophy className="w-5 h-5 text-amber-500" />}
                </div>
                <p className="font-mono-num text-3xl font-extrabold text-slate-900">{team.score} pts</p>
                <p className="text-xs text-slate-600">{team.correctCount} correct answers</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 justify-end">
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play Another Battle
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-semibold text-sm hover:bg-purple-700 cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentTeamIdx = questionIndex % participatingTeams.length;
  const currentTeam = participatingTeams[currentTeamIdx];
  const isFinalChallenge = questionIndex >= totalRounds - participatingTeams.length;
  const isBonusRound = !isFinalChallenge && questionIndex > 0 && questionIndex % 4 === 3;
  const pointValue = isFinalChallenge ? 30 : isBonusRound ? 20 : 10;
  const currentQuestion = deck[questionIndex];

  const handleNextTurn = () => {
    if (questionIndex + 1 >= deck.length) {
      audioEngine.playSuccess();
      try {
        confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
      } catch {
        // ignore
      }
      setPhase('finished');
    } else {
      setQuestionIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Team Scoreboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {participatingTeams.map((team, idx) => {
          const isTurn = idx === currentTeamIdx;
          return (
            <div
              key={team.id}
              className={`rounded-2xl border p-4 transition-all ${TEAM_COLORS[team.color].card} ${
                isTurn ? 'ring-2 ring-purple-600 shadow-sm' : 'opacity-85'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-slate-900 truncate">{team.name}</span>
                {isTurn && (
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${TEAM_COLORS[team.color].badge}`}>
                    Active Turn
                  </span>
                )}
              </div>
              <div className="font-mono-num text-2xl font-extrabold text-slate-900 mt-1">{team.score} pts</div>
            </div>
          );
        })}
      </div>

      {/* Turn / Bonus Round Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {isFinalChallenge ? (
            <Award className="w-5 h-5 text-amber-500" />
          ) : isBonusRound ? (
            <Flame className="w-5 h-5 text-orange-500" />
          ) : (
            <Trophy className="w-5 h-5 text-purple-600" />
          )}
          <div>
            <p className="font-display font-bold text-slate-900">
              {currentTeam.name}’s Turn
              {isFinalChallenge
                ? ' — Final Team Challenge (30 pts)'
                : isBonusRound
                  ? ' — Bonus Round (20 pts)'
                  : ' — Standard Round (10 pts)'}
            </p>
            <p className="text-xs text-slate-500 font-mono-num">
              Question {questionIndex + 1} of {deck.length}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          End Battle
        </button>
      </div>

      {currentQuestion && (
        <QuestionArena
          question={currentQuestion}
          pointsPerCorrect={pointValue}
          onAnswerSubmitted={({ correct, pointsEarned }) => {
            if (correct) {
              setBattleTeams((prev) => {
                const updated = prev.map((t, idx) =>
                  idx === currentTeamIdx
                    ? { ...t, score: t.score + pointsEarned, correctCount: t.correctCount + 1 }
                    : t
                );
                onUpdateTeams(updated);
                return updated;
              });
            }
          }}
          onNext={handleNextTurn}
        />
      )}
    </div>
  );
}
