import { useState } from 'react';
import {
  BookOpen,
  Plus,
  RotateCcw,
  Trash2,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  DifficultyLevel,
  GameId,
  MockExamResult,
  QuestionItem,
  StudentProfile,
  TeamProfile,
  VocabularyTerm,
} from '../types';
import { GAME_METADATA, TREBLE_PITCHES_ORDERED } from '../utils/musicTheory';

interface TeacherDashboardProps {
  students: StudentProfile[];
  activeStudentId: string;
  teams: TeamProfile[];
  difficulty: DifficultyLevel;
  soundEnabled: boolean;
  musicEnabled: boolean;
  vocabulary: VocabularyTerm[];
  customQuestions: QuestionItem[];
  examResults: MockExamResult[];
  initialTab?: 'classroom' | 'vocabulary' | 'questions' | 'exams';
  onAddStudent: (name: string) => void;
  onEditStudentName: (id: string, name: string) => void;
  onSelectStudent: (id: string) => void;
  onUpdateTeams: (teams: TeamProfile[]) => void;
  onSetDifficulty: (d: DifficultyLevel) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onResetScores: () => void;
  onLaunchMode: (mode: 'individual' | 'team', gameId?: GameId) => void;
  onAddVocabulary: (term: Omit<VocabularyTerm, 'id' | 'source'>) => void;
  onEditVocabulary: (id: string, term: string, definition: string, example?: string) => void;
  onDeleteVocabulary: (id: string) => void;
  onAddCustomQuestion: (q: QuestionItem) => void;
  onDeleteCustomQuestion: (id: string) => void;
}

export function TeacherDashboard({
  students,
  activeStudentId,
  teams,
  difficulty,
  soundEnabled,
  musicEnabled,
  vocabulary,
  customQuestions,
  examResults,
  initialTab = 'classroom',
  onAddStudent,
  onEditStudentName,
  onSelectStudent,
  onUpdateTeams,
  onSetDifficulty,
  onToggleSound,
  onToggleMusic,
  onResetScores,
  onLaunchMode,
  onAddVocabulary,
  onEditVocabulary,
  onDeleteVocabulary,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
}: TeacherDashboardProps) {
  const [tab, setTab] = useState<'classroom' | 'vocabulary' | 'questions' | 'exams'>(initialTab);
  const [newStudentName, setNewStudentName] = useState('');
  const [launchGameId, setLaunchGameId] = useState<GameId>('note-detective');

  // Vocabulary editor state
  const [termInput, setTermInput] = useState('');
  const [defInput, setDefInput] = useState('');
  const [exampleInput, setExampleInput] = useState('');
  const [editingTermId, setEditingTermId] = useState<string | null>(null);

  // Custom question creator state
  const [qCategory, setQCategory] = useState<GameId>('note-detective');
  const [qPrompt, setQPrompt] = useState('');
  const [qStaffPitch, setQStaffPitch] = useState<string>('none');
  const [qKeySig, setQKeySig] = useState<string>('C');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qOpt4, setQOpt4] = useState('');
  const [qCorrectIdx, setQCorrectIdx] = useState(0);
  const [qExplanation, setQExplanation] = useState('');

  const handleSaveTerm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termInput.trim() || !defInput.trim()) return;
    if (editingTermId) {
      onEditVocabulary(editingTermId, termInput.trim(), defInput.trim(), exampleInput.trim() || undefined);
      setEditingTermId(null);
    } else {
      onAddVocabulary({
        term: termInput.trim(),
        definition: defInput.trim(),
        example: exampleInput.trim() || undefined,
      });
    }
    setTermInput('');
    setDefInput('');
    setExampleInput('');
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const opts = [qOpt1.trim(), qOpt2.trim(), qOpt3.trim(), qOpt4.trim()].filter(Boolean);
    if (!qPrompt.trim() || opts.length < 2) return;
    const correct = opts[Math.min(qCorrectIdx, opts.length - 1)];

    const newQ: QuestionItem = {
      id: `custom-${Date.now()}`,
      gameId: qCategory,
      activityTitle: 'Teacher Custom Exercise',
      prompt: qPrompt.trim(),
      interactionType: 'multiple-choice',
      difficulty,
      staff:
        qStaffPitch !== 'none'
          ? {
              keySignature: qKeySig,
              notes: [{ keys: [qStaffPitch], duration: 'w' }],
            }
          : undefined,
      options: opts,
      correctAnswer: correct,
      explanation: qExplanation.trim() || `The correct answer is ${correct}.`,
      isCustom: true,
    };

    onAddCustomQuestion(newQ);
    setQPrompt('');
    setQOpt1('');
    setQOpt2('');
    setQOpt3('');
    setQOpt4('');
    setQExplanation('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Teacher Dashboard</h2>
          <p className="text-sm text-slate-600">
            Manage students, teams, difficulty, audio controls, Page 8 ANZCA terminology, custom questions, and exam results.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
              soundEnabled
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            SFX: {soundEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
              musicEnabled
                ? 'bg-blue-50 border-blue-200 text-blue-800'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            {musicEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            Note Audio: {musicEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={onResetScores}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Scores
          </button>
        </div>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 rounded-xl">
        {[
          { id: 'classroom' as const, label: 'Students, Teams & Controls' },
          { id: 'vocabulary' as const, label: `Official Page 8 Terminology (${vocabulary.length})` },
          { id: 'questions' as const, label: `Custom Questions (${customQuestions.length})` },
          { id: 'exams' as const, label: `Mock Exam Results (${examResults.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tab === t.id ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CLASSROOM CONTROLS */}
      {tab === 'classroom' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Students Section */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-900">Students & Progress</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newStudentName.trim()) {
                  onAddStudent(newStudentName.trim());
                  setNewStudentName('');
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Add new student name..."
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Add
              </button>
            </form>

            <div className="space-y-2.5">
              {students.map((st) => {
                const isActive = st.id === activeStudentId;
                return (
                  <div
                    key={st.id}
                    className={`rounded-xl border p-3.5 space-y-2 ${
                      isActive ? 'border-purple-400 bg-purple-50/50' : 'border-slate-200 bg-slate-50/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        type="text"
                        value={st.name}
                        onChange={(e) => onEditStudentName(st.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-900 w-44"
                        aria-label="Edit student name"
                      />
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs font-bold text-slate-700">
                          {st.score} pts · {st.correctCount}✓ / {st.incorrectCount}✗
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectStudent(st.id)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                            isActive
                              ? 'bg-purple-600 text-white'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isActive ? 'Active' : 'Select'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Teams, Difficulty & Quick Launch */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-bold text-lg text-slate-900">Team Names</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {teams.map((team, idx) => (
                  <div key={team.id} className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      Team {idx + 1} ({team.color})
                    </label>
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => {
                        const updated = [...teams];
                        updated[idx] = { ...updated[idx], name: e.target.value };
                        onUpdateTeams(updated);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-bold text-lg text-slate-900">Session Difficulty & Launch</h3>
              <div className="flex gap-2">
                {(['easy', 'intermediate', 'exam'] as DifficultyLevel[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onSetDifficulty(d)}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border capitalize cursor-pointer ${
                      difficulty === d
                        ? 'bg-blue-600 text-white border-blue-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {d === 'exam' ? 'Exam Level' : d}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600">Select Game Category</label>
                <select
                  value={launchGameId}
                  onChange={(e) => setLaunchGameId(e.target.value as GameId)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white"
                >
                  {GAME_METADATA.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.number}. {g.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => onLaunchMode('individual', launchGameId)}
                  className="flex-1 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
                >
                  Launch Individual Mode
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchMode('team')}
                  className="flex-1 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 cursor-pointer"
                >
                  Launch Team Battle
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: OFFICIAL PAGE 8 VOCABULARY EDITOR */}
      {tab === 'vocabulary' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <form
            onSubmit={handleSaveTerm}
            className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-600" />
              <h3 className="font-display font-bold text-lg text-slate-900">
                {editingTermId ? 'Edit Musical Term' : 'Add Official ANZCA Page 8 Term'}
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Add official Grade One terminology and definitions from page 8 of your ANZCA publication. They immediately appear in Game 7 (Music Terminology Quest) and Mock Exams.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Musical Term</label>
                <input
                  type="text"
                  required
                  placeholder="Enter official term..."
                  value={termInput}
                  onChange={(e) => setTermInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Definition</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Enter official ANZCA definition..."
                  value={defInput}
                  onChange={(e) => setDefInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Optional Example</label>
                <input
                  type="text"
                  placeholder="Musical context or clue..."
                  value={exampleInput}
                  onChange={(e) => setExampleInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
              >
                {editingTermId ? 'Save Changes' : 'Add Term to Game 7'}
              </button>
              {editingTermId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTermId(null);
                    setTermInput('');
                    setDefInput('');
                    setExampleInput('');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-lg text-slate-900">Active Vocabulary Bank</h3>
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {vocabulary.map((v) => (
                <div
                  key={v.id}
                  className="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-slate-900">{v.term}</span>
                      <span className="text-xs text-slate-500">
                        · {v.source === 'teacher-added' ? 'Teacher Page 8' : 'Syllabus Core'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mt-0.5">{v.definition}</p>
                    {v.example && <p className="text-xs text-slate-500 mt-0.5">Example: {v.example}</p>}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTermId(v.id);
                        setTermInput(v.term);
                        setDefInput(v.definition);
                        setExampleInput(v.example ?? '');
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Edit
                    </button>
                    {v.source === 'teacher-added' && (
                      <button
                        type="button"
                        onClick={() => onDeleteVocabulary(v.id)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete term"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOM QUESTIONS */}
      {tab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <form
            onSubmit={handleCreateQuestion}
            className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 h-fit"
          >
            <h3 className="font-display font-bold text-lg text-slate-900">Create Additional Question</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Game Category</label>
              <select
                value={qCategory}
                onChange={(e) => setQCategory(e.target.value as GameId)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {GAME_METADATA.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.number}. {g.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Question Prompt</label>
              <textarea
                required
                rows={2}
                placeholder="Ask your students a music theory question..."
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Optional Staff Note</label>
                <select
                  value={qStaffPitch}
                  onChange={(e) => setQStaffPitch(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="none">No staff visual</option>
                  {TREBLE_PITCHES_ORDERED.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Key Signature</label>
                <select
                  value={qKeySig}
                  onChange={(e) => setQKeySig(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="C">C Major / A Minor</option>
                  <option value="G">G Major (1#)</option>
                  <option value="F">F Major (1b)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">Answer Choices (pick the correct radio)</label>
              {[qOpt1, qOpt2, qOpt3, qOpt4].map((val, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={qCorrectIdx === idx}
                    onChange={() => setQCorrectIdx(idx)}
                  />
                  <input
                    type="text"
                    required={idx < 2}
                    placeholder={`Choice ${idx + 1}`}
                    value={val}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (idx === 0) setQOpt1(v);
                      if (idx === 1) setQOpt2(v);
                      if (idx === 2) setQOpt3(v);
                      if (idx === 3) setQOpt4(v);
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Explanation</label>
              <input
                type="text"
                placeholder="Shown after answering..."
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Question to Bank
            </button>
          </form>

          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-lg text-slate-900">Teacher-Created Questions</h3>
            {customQuestions.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No custom questions added yet. Use the form on the left to add questions tailored to your guitar class!
              </p>
            ) : (
              <div className="space-y-2.5">
                {customQuestions.map((cq) => (
                  <div
                    key={cq.id}
                    className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-purple-700">
                        {GAME_METADATA.find((g) => g.id === cq.gameId)?.title}
                      </p>
                      <p className="font-semibold text-slate-900 text-sm mt-0.5">{cq.prompt}</p>
                      <p className="text-xs text-emerald-700 mt-1">Correct: {cq.correctAnswer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomQuestion(cq.id)}
                      className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: MOCK EXAM RESULTS */}
      {tab === 'exams' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <h3 className="font-display font-bold text-lg text-slate-900">Mock Examination History</h3>
          {examResults.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No mock examinations submitted yet. Students can take a 30-question exam from the ANZCA Mock Examination mode.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-4">Student</th>
                    <th className="py-2.5 pr-4">Level</th>
                    <th className="py-2.5 pr-4">Score</th>
                    <th className="py-2.5 pr-4">Percentage</th>
                    <th className="py-2.5 pr-4">Needs Practice</th>
                    <th className="py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {examResults.map((res) => (
                    <tr key={res.id}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{res.studentName}</td>
                      <td className="py-3 pr-4 capitalize text-slate-600">{res.difficulty}</td>
                      <td className="py-3 pr-4 font-mono-num font-bold text-slate-900">
                        {res.correctCount}/{res.totalQuestions}
                      </td>
                      <td className="py-3 pr-4 font-mono-num font-bold text-purple-700">{res.percentage}%</td>
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {res.weakTopics.length === 0
                          ? 'All topics strong'
                          : res.weakTopics
                              .map((id) => GAME_METADATA.find((g) => g.id === id)?.shortTitle ?? id)
                              .join(', ')}
                      </td>
                      <td className="py-3 text-xs text-slate-500 font-mono-num">
                        {new Date(res.dateIso).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
