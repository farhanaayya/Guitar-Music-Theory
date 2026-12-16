import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Clock,
  Compass,
  FileCheck2,
  Gamepad2,
  GraduationCap,
  Music,
  Play,
  SlidersHorizontal,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import { MockExamArena } from './components/MockExamArena';
import { PracticeSandbox } from './components/PracticeSandbox';
import { QuestionArena } from './components/QuestionArena';
import { ScoreboardView } from './components/ScoreboardView';
import { Session45Arena } from './components/Session45Arena';
import { TeacherDashboard } from './components/TeacherDashboard';
import { TeamBattleArena } from './components/TeamBattleArena';
import { MascotGuide } from './components/VisualDiagrams';
import { buildStaticQuestions, getQuestionsForGame } from './data/questionBank';
import type {
  AppView,
  DifficultyLevel,
  GameId,
  MockExamResult,
  QuestionItem,
  StudentProfile,
  TeamProfile,
  VocabularyTerm,
} from './types';
import { audioEngine } from './utils/audioEngine';
import { DEFAULT_VOCABULARY, GAME_METADATA } from './utils/musicTheory';

const STORAGE_KEY = 'treble-clef-adventure-v1';

function createEmptyTopicStats(): StudentProfile['topicStats'] {
  return {
    'note-detective': { correct: 0, attempts: 0 },
    'scales-keys': { correct: 0, attempts: 0 },
    'rhythm-time': { correct: 0, attempts: 0 },
    intervals: { correct: 0, attempts: 0 },
    triads: { correct: 0, attempts: 0 },
    transposition: { correct: 0, attempts: 0 },
    terminology: { correct: 0, attempts: 0 },
    'musical-signs': { correct: 0, attempts: 0 },
  };
}

const DEFAULT_STUDENTS: StudentProfile[] = [
  {
    id: 'student-1',
    name: 'Guitar Explorer',
    score: 0,
    stars: 0,
    correctCount: 0,
    incorrectCount: 0,
    topicStats: createEmptyTopicStats(),
    achievements: [],
  },
];

const DEFAULT_TEAMS: TeamProfile[] = [
  { id: 'team-red', name: 'Team Red', color: 'red', score: 0, correctCount: 0 },
  { id: 'team-blue', name: 'Team Blue', color: 'blue', score: 0, correctCount: 0 },
  { id: 'team-yellow', name: 'Team Yellow', color: 'yellow', score: 0, correctCount: 0 },
  { id: 'team-green', name: 'Team Green', color: 'green', score: 0, correctCount: 0 },
];

interface SavedState {
  students: StudentProfile[];
  activeStudentId: string;
  teams: TeamProfile[];
  difficulty: DifficultyLevel;
  soundEnabled: boolean;
  musicEnabled: boolean;
  vocabulary: VocabularyTerm[];
  customQuestions: QuestionItem[];
  examResults: MockExamResult[];
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedState>;
      return {
        students: parsed.students && parsed.students.length > 0 ? parsed.students : DEFAULT_STUDENTS,
        activeStudentId: parsed.activeStudentId || DEFAULT_STUDENTS[0].id,
        teams: parsed.teams && parsed.teams.length >= 2 ? parsed.teams : DEFAULT_TEAMS,
        difficulty: parsed.difficulty || 'intermediate',
        soundEnabled: parsed.soundEnabled ?? true,
        musicEnabled: parsed.musicEnabled ?? true,
        vocabulary: parsed.vocabulary && parsed.vocabulary.length > 0 ? parsed.vocabulary : DEFAULT_VOCABULARY,
        customQuestions: parsed.customQuestions || [],
        examResults: parsed.examResults || [],
      };
    }
  } catch {
    // fallback to defaults
  }
  return {
    students: DEFAULT_STUDENTS,
    activeStudentId: DEFAULT_STUDENTS[0].id,
    teams: DEFAULT_TEAMS,
    difficulty: 'intermediate',
    soundEnabled: true,
    musicEnabled: true,
    vocabulary: DEFAULT_VOCABULARY,
    customQuestions: [],
    examResults: [],
  };
}

export default function App() {
  const initial = useMemo(() => loadSavedState(), []);

  const [view, setView] = useState<AppView>('home');
  const [students, setStudents] = useState<StudentProfile[]>(initial.students);
  const [activeStudentId, setActiveStudentId] = useState<string>(initial.activeStudentId);
  const [teams, setTeams] = useState<TeamProfile[]>(initial.teams);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(initial.difficulty);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initial.soundEnabled);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(initial.musicEnabled);
  const [vocabulary, setVocabulary] = useState<VocabularyTerm[]>(initial.vocabulary);
  const [customQuestions, setCustomQuestions] = useState<QuestionItem[]>(initial.customQuestions);
  const [examResults, setExamResults] = useState<MockExamResult[]>(initial.examResults);
  const [teacherInitialTab, setTeacherInitialTab] = useState<'classroom' | 'vocabulary' | 'questions' | 'exams'>('classroom');

  // Individual Challenge state
  const [selectedGameId, setSelectedGameId] = useState<GameId | 'all'>('note-detective');
  const [challengeDeck, setChallengeDeck] = useState<QuestionItem[]>([]);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);

  // Sync audio settings
  useEffect(() => {
    audioEngine.soundEnabled = soundEnabled;
    audioEngine.musicEnabled = musicEnabled;
  }, [soundEnabled, musicEnabled]);

  // Persist session state
  useEffect(() => {
    try {
      const payload: SavedState = {
        students,
        activeStudentId,
        teams,
        difficulty,
        soundEnabled,
        musicEnabled,
        vocabulary,
        customQuestions,
        examResults,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [students, activeStudentId, teams, difficulty, soundEnabled, musicEnabled, vocabulary, customQuestions, examResults]);

  const allQuestions = useMemo(() => {
    return [...buildStaticQuestions(vocabulary), ...customQuestions];
  }, [vocabulary, customQuestions]);

  const activeStudent = students.find((s) => s.id === activeStudentId) ?? students[0];

  const recordStudentAnswer = (gameId: GameId, correct: boolean, pointsEarned: number) => {
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== activeStudent.id) return st;
        const currentTopic = st.topicStats[gameId] ?? { correct: 0, attempts: 0 };
        const newScore = st.score + pointsEarned;
        return {
          ...st,
          score: newScore,
          stars: Math.floor(newScore / 20),
          correctCount: st.correctCount + (correct ? 1 : 0),
          incorrectCount: st.incorrectCount + (correct ? 0 : 1),
          topicStats: {
            ...st.topicStats,
            [gameId]: {
              correct: currentTopic.correct + (correct ? 1 : 0),
              attempts: currentTopic.attempts + 1,
            },
          },
        };
      })
    );
  };

  const startIndividualGame = (gameId: GameId | 'all') => {
    setSelectedGameId(gameId);
    const deck = getQuestionsForGame(gameId, allQuestions, difficulty);
    setChallengeDeck(deck);
    setChallengeIdx(0);
    setSessionPoints(0);
    setView('individual');
  };

  const currentIndividualQuestion =
    challengeDeck[challengeIdx % Math.max(1, challengeDeck.length)];

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f5fb] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('home')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-purple-700 hover:text-purple-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Treble Clef Adventure
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setView('home')}
              className={`hover:text-purple-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'home' ? 'text-purple-700 underline underline-offset-4' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setView('choose-game')}
              className={`hover:text-purple-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'choose-game' || view === 'individual' ? 'text-purple-700 underline underline-offset-4' : ''
              }`}
            >
              Games
            </button>
            <button
              type="button"
              onClick={() => setView('mock-exam')}
              className={`hover:text-purple-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'mock-exam' ? 'text-purple-700 underline underline-offset-4' : ''
              }`}
            >
              Mock Exam
            </button>
            <button
              type="button"
              onClick={() => setView('scoreboard')}
              className={`hover:text-purple-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'scoreboard' ? 'text-purple-700 underline underline-offset-4' : ''
              }`}
            >
              Scoreboard
            </button>
            <button
              type="button"
              onClick={() => {
                setTeacherInitialTab('classroom');
                setView('teacher');
              }}
              className={`hover:text-purple-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'teacher' ? 'text-purple-700 underline underline-offset-4' : ''
              }`}
            >
              Teacher
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setView('adventure-45')}
              className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs sm:text-sm font-semibold hover:bg-purple-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              45-Min Session
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* HOME SCREEN */}
        {view === 'home' && (
          <div className="space-y-8">
            {/* Hero Section (2-column balanced split with items-stretch) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-purple-700">
                    ANZCA Grade One · Treble Clef (G Clef) · Guitar Theory Challenge
                  </p>
                  <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight text-balance">
                    Master Grade One Music Theory Through Play
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                    Read real treble staff notation, build tonic triads, test your rhythm with live beats, transpose melodies, and prepare for your ANZCA Grade One exam.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setView('adventure-45')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-purple-600 text-white font-display font-bold text-base hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Play className="w-5 h-5" />
                    Start Learning Adventure
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('choose-game')}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-amber-400 text-slate-950 font-display font-bold text-base hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Gamepad2 className="w-5 h-5" />
                    Choose Your Game
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 bg-purple-100 min-h-[260px]">
                <img
                  src="/src/assets/images/hero_guitar_adventure_1797429105028.jpg"
                  alt="Acoustic guitar surrounded by treble clefs and floating musical notes"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </section>

            {/* Active Student Quick Toolbar (below hero) */}
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/src/assets/images/mascot_guitar_buddy_1797429104428.jpg"
                  alt="Guitar Buddy"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-xl object-cover border border-purple-100"
                />
                <div>
                  <div className="text-xs font-medium text-slate-500">Active Musician</div>
                  <div className="flex items-center gap-2">
                    <select
                      value={activeStudent.id}
                      onChange={(e) => setActiveStudentId(e.target.value)}
                      className="font-display font-bold text-base text-slate-900 bg-transparent border-b border-slate-300 pr-2 py-0.5 cursor-pointer"
                      aria-label="Select active student"
                    >
                      {students.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-sm font-semibold">
                <div className="font-mono-num text-slate-700">
                  Score: <span className="text-purple-700 font-bold">{activeStudent.score} pts</span>
                </div>
                <div className="font-mono-num text-slate-700 flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  <span>{activeStudent.stars} stars</span>
                </div>
                <div className="text-slate-600">
                  Difficulty: <span className="capitalize text-slate-900">{difficulty}</span>
                </div>
              </div>
            </section>

            {/* All 8 Home Screen Mode Destinations */}
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">Adventure Modes & Tools</h2>
                <p className="text-sm text-slate-600">Pick how you want to learn, compete, or test your Grade One skills today.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setView('adventure-45')}
                  className="text-left bg-white border border-slate-200 hover:border-purple-400 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-purple-600 text-white flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">1. Start Learning Adventure</h3>
                    <p className="text-sm text-slate-600 mt-1">Guided 45-minute classroom session across all 7 timed stages.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setView('choose-game')}
                  className="text-left bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">2. Choose Your Game</h3>
                    <p className="text-sm text-slate-600 mt-1">Browse all 8 ANZCA Grade One interactive music theory modules.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => startIndividualGame('all')}
                  className="text-left bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center">
                    <Music className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">3. Individual Challenge</h3>
                    <p className="text-sm text-slate-600 mt-1">Solo play with points, stars, retries, and instant explanations.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setView('team-battle')}
                  className="text-left bg-white border border-slate-200 hover:border-orange-400 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-orange-500 text-white flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">4. Team Battle</h3>
                    <p className="text-sm text-slate-600 mt-1">2–4 guitar teams compete with bonus rounds and trophy confetti.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setView('practice')}
                  className="text-left bg-white border border-slate-200 hover:border-sky-400 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-sky-600 text-white flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">5. Practice Mode</h3>
                    <p className="text-sm text-slate-600 mt-1">Interactive staff, keyboard, metronome, chord, and sign sandboxes.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setView('mock-exam')}
                  className="text-left bg-white border border-slate-200 hover:border-emerald-400 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">6. ANZCA Mock Examination</h3>
                    <p className="text-sm text-slate-600 mt-1">30-question timed exam across all 8 topics with detailed report.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTeacherInitialTab('classroom');
                    setView('teacher');
                  }}
                  className="text-left bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">7. Teacher Dashboard</h3>
                    <p className="text-sm text-slate-600 mt-1">Edit students, teams, Page 8 glossary, custom questions & audio.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setView('scoreboard')}
                  className="text-left bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-violet-600 text-white flex items-center justify-center">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">8. Scoreboard & Achievements</h3>
                    <p className="text-sm text-slate-600 mt-1">Stars, topic mastery bars, badges, and team standings.</p>
                  </div>
                </button>
              </div>
            </section>

            {/* Quick Glance at the 8 Games */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">Eight ANZCA Grade One Games</h2>
                  <p className="text-sm text-slate-600">Treble clef (G clef) notation only, aligned to Pathway to Grade One.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('choose-game')}
                  className="text-sm font-semibold text-purple-700 hover:underline cursor-pointer"
                >
                  View all game details
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {GAME_METADATA.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => startIndividualGame(g.id)}
                    className="text-left bg-white border border-slate-200 hover:border-purple-400 rounded-2xl p-4 space-y-2 transition-all hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div className="text-xs font-medium text-slate-500">
                      Game {g.number} · Treble Clef
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900">{g.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{g.subtitle}</p>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* CHOOSE YOUR GAME CATALOG */}
        {view === 'choose-game' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Choose Your Game</h2>
                <p className="text-sm text-slate-600">Select any of the eight ANZCA Grade One modules to play solo or explore in Practice Mode.</p>
              </div>
              <button
                type="button"
                onClick={() => startIndividualGame('all')}
                className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
              >
                Play Mixed All-Games Challenge
              </button>
            </div>

            <MascotGuide
              character="clef"
              message="Which music theory skill would you like to master first?"
              subMessage="Every correct answer earns 10 points and unlocks musical stars!"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {GAME_METADATA.map((g) => {
                const stats = activeStudent.topicStats[g.id];
                return (
                  <div
                    key={g.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                        <span>Game {g.number} · ANZCA Grade One</span>
                        <span className="font-mono-num">
                          {stats?.correct ?? 0}✓ / {stats?.attempts ?? 0} tries
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-slate-900">{g.title}</h3>
                      <p className="text-sm text-slate-600">{g.subtitle}</p>
                      <ul className="text-xs text-slate-600 space-y-1 pt-1">
                        {g.topics.map((t) => (
                          <li key={t}>• {t}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => startIndividualGame(g.id)}
                        className="flex-1 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
                      >
                        Play Challenge
                      </button>
                      <button
                        type="button"
                        onClick={() => setView('practice')}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                      >
                        Practice
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* INDIVIDUAL CHALLENGE MODE */}
        {view === 'individual' && (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-6 h-6 text-purple-600" />
                <div>
                  <h2 className="font-display font-bold text-lg text-slate-900">
                    Individual Challenge:{' '}
                    {selectedGameId === 'all'
                      ? 'All 8 Games Mixed'
                      : GAME_METADATA.find((g) => g.id === selectedGameId)?.title}
                  </h2>
                  <p className="text-xs text-slate-500 font-mono-num">
                    Student: {activeStudent.name} · Session Points: {sessionPoints} · Total Score: {activeStudent.score} pts
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedGameId}
                  onChange={(e) => startIndividualGame(e.target.value as GameId | 'all')}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                  aria-label="Switch game category"
                >
                  <option value="all">All 8 Games Mixed</option>
                  {GAME_METADATA.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.number}. {g.shortTitle}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setView('choose-game')}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  All Games
                </button>
              </div>
            </div>

            {selectedGameId === 'terminology' && (
              <div className="bg-violet-50 border border-violet-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-violet-900">
                  Teachers can add or edit official page 8 ANZCA Grade One terminology directly in the Teacher Dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTeacherInitialTab('vocabulary');
                    setView('teacher');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 cursor-pointer"
                >
                  Open Vocabulary Editor
                </button>
              </div>
            )}

            {currentIndividualQuestion && (
              <QuestionArena
                question={currentIndividualQuestion}
                onAnswerSubmitted={({ correct, pointsEarned }) => {
                  recordStudentAnswer(currentIndividualQuestion.gameId, correct, pointsEarned);
                  if (correct) setSessionPoints((p) => p + pointsEarned);
                }}
                onNext={() => setChallengeIdx((i) => i + 1)}
              />
            )}
          </div>
        )}

        {/* 45-MINUTE LEARNING SESSION */}
        {view === 'adventure-45' && (
          <Session45Arena
            allQuestions={allQuestions}
            difficulty={difficulty}
            onRecordAnswer={recordStudentAnswer}
            onExit={() => setView('home')}
          />
        )}

        {/* TEAM BATTLE */}
        {view === 'team-battle' && (
          <TeamBattleArena
            teams={teams}
            allQuestions={allQuestions}
            defaultDifficulty={difficulty}
            onUpdateTeams={setTeams}
            onExit={() => setView('home')}
          />
        )}

        {/* PRACTICE MODE */}
        {view === 'practice' && (
          <PracticeSandbox
            vocabulary={vocabulary}
            onStartQuizForGame={(gid) => startIndividualGame(gid)}
            onOpenTeacherGlossary={() => {
              setTeacherInitialTab('vocabulary');
              setView('teacher');
            }}
          />
        )}

        {/* MOCK EXAMINATION */}
        {view === 'mock-exam' && (
          <MockExamArena
            studentName={activeStudent.name}
            allQuestions={allQuestions}
            onSaveResult={(res) => {
              setExamResults((prev) => [res, ...prev]);
              recordStudentAnswer('note-detective', res.percentage >= 50, res.correctCount * 10);
            }}
            onExit={() => setView('home')}
          />
        )}

        {/* TEACHER DASHBOARD */}
        {view === 'teacher' && (
          <TeacherDashboard
            students={students}
            activeStudentId={activeStudent.id}
            teams={teams}
            difficulty={difficulty}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            vocabulary={vocabulary}
            customQuestions={customQuestions}
            examResults={examResults}
            initialTab={teacherInitialTab}
            onAddStudent={(name) => {
              const id = `student-${Date.now()}`;
              setStudents((prev) => [
                ...prev,
                {
                  id,
                  name,
                  score: 0,
                  stars: 0,
                  correctCount: 0,
                  incorrectCount: 0,
                  topicStats: createEmptyTopicStats(),
                  achievements: [],
                },
              ]);
              setActiveStudentId(id);
            }}
            onEditStudentName={(id, name) => {
              setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
            }}
            onSelectStudent={(id) => setActiveStudentId(id)}
            onUpdateTeams={setTeams}
            onSetDifficulty={setDifficulty}
            onToggleSound={() => setSoundEnabled((s) => !s)}
            onToggleMusic={() => setMusicEnabled((m) => !m)}
            onResetScores={() => {
              setStudents((prev) =>
                prev.map((s) => ({
                  ...s,
                  score: 0,
                  stars: 0,
                  correctCount: 0,
                  incorrectCount: 0,
                  topicStats: createEmptyTopicStats(),
                }))
              );
              setTeams((prev) => prev.map((t) => ({ ...t, score: 0, correctCount: 0 })));
            }}
            onLaunchMode={(mode, gid) => {
              if (mode === 'team') setView('team-battle');
              else startIndividualGame(gid ?? 'note-detective');
            }}
            onAddVocabulary={(t) => {
              setVocabulary((prev) => [
                {
                  id: `teacher-term-${Date.now()}`,
                  term: t.term,
                  definition: t.definition,
                  example: t.example,
                  source: 'teacher-added',
                },
                ...prev,
              ]);
            }}
            onEditVocabulary={(id, term, definition, example) => {
              setVocabulary((prev) =>
                prev.map((v) => (v.id === id ? { ...v, term, definition, example } : v))
              );
            }}
            onDeleteVocabulary={(id) => {
              setVocabulary((prev) => prev.filter((v) => v.id !== id));
            }}
            onAddCustomQuestion={(q) => setCustomQuestions((prev) => [q, ...prev])}
            onDeleteCustomQuestion={(id) =>
              setCustomQuestions((prev) => prev.filter((q) => q.id !== id))
            }
          />
        )}

        {/* SCOREBOARD & ACHIEVEMENTS */}
        {view === 'scoreboard' && (
          <ScoreboardView
            students={students}
            activeStudent={activeStudent}
            teams={teams}
            examResults={examResults}
            onSelectStudent={(id) => setActiveStudentId(id)}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden sticky bottom-0 z-30 bg-white border-t border-slate-200 px-2 py-1.5 grid grid-cols-5 gap-1">
        {[
          { id: 'home' as AppView, label: 'Home', icon: Music },
          { id: 'choose-game' as AppView, label: 'Games', icon: Gamepad2 },
          { id: 'practice' as AppView, label: 'Practice', icon: BookOpen },
          { id: 'mock-exam' as AppView, label: 'Exam', icon: Award },
          { id: 'teacher' as AppView, label: 'Teacher', icon: SlidersHorizontal },
        ].map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                active ? 'text-purple-700 bg-purple-50' : 'text-slate-600'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
