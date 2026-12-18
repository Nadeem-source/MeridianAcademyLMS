import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, LogOut, Plus, Users } from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { MEDIA_ASSETS } from '../data/catalogShowcase';
import { useLms } from '../context/LmsContext';
import { gasGet, gasPost } from '../services/gasApi';
import type {
  Announcement,
  Assignment,
  AssignmentSubmission,
  Category,
  Course,
  EnrollmentRecord,
  Lesson,
  Quiz,
} from '../types/lms';

interface TeacherDashboardData {
  courses: Course[];
  enrollments: EnrollmentRecord[];
  lessons: Lesson[];
  quizzes: Quiz[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  announcements: Announcement[];
  categories: Category[];
}

type TeacherTab = 'courses' | 'lessons' | 'quizzes' | 'assignments' | 'students' | 'announcements';

export const TeacherDashboardPage: React.FC = () => {
  const { user, token, isConnected, navigate, logout, refreshCatalog } = useLms();

  const [tab, setTab] = useState<TeacherTab>('courses');
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Course form
  const [cTitle, setCTitle] = useState('');
  const [cCategory, setCCategory] = useState('Computer Science');
  const [cPrice, setCPrice] = useState('99');
  const [cDuration, setCDuration] = useState('8 Weeks');
  const [cLevel, setCLevel] = useState('Intermediate');
  const [cDesc, setCDesc] = useState('');

  // Lesson form
  const [lCourseId, setLCourseId] = useState('');
  const [lChapter, setLChapter] = useState('Module 1');
  const [lTitle, setLTitle] = useState('');
  const [lVideo, setLVideo] = useState('');
  const [lPdfUrl, setLPdfUrl] = useState('');
  const [lNotes, setLNotes] = useState('');

  // Quiz & Question form
  const [qCourseId, setQCourseId] = useState('');
  const [qTitle, setQTitle] = useState('');
  const [qDuration, setQDuration] = useState('20');
  const [qsQuizId, setQsQuizId] = useState('');
  const [qsText, setQsText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOpt, setCorrectOpt] = useState('A');

  // Assignment & Evaluation
  const [aCourseId, setACourseId] = useState('');
  const [aTitle, setATitle] = useState('');
  const [aDue, setADue] = useState('2026-12-30');
  const [aDesc, setADesc] = useState('');
  const [evalSubId, setEvalSubId] = useState('');
  const [evalMarks, setEvalMarks] = useState('90');
  const [evalGrade, setEvalGrade] = useState('A');
  const [evalFeedback, setEvalFeedback] = useState('');

  // Announcement
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  const loadData = useCallback(async () => {
    if (!isConnected || !token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await gasGet<TeacherDashboardData>('getTeacherDashboard', {}, token);
      setData(res);
      if (res.courses.length > 0) {
        const firstId = res.courses[0].id;
        setLCourseId((prev) => prev || firstId);
        setQCourseId((prev) => prev || firstId);
        setACourseId((prev) => prev || firstId);
      }
      if (res.quizzes.length > 0) {
        setQsQuizId((prev) => prev || res.quizzes[0].id);
      }
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to load faculty dashboard.');
    } finally {
      setLoading(false);
    }
  }, [isConnected, token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const runAction = async (action: string, payload: Record<string, unknown>, successText: string) => {
    if (!token) return;
    setBusy(true);
    setMsg(null);
    setErrMsg(null);
    try {
      await gasPost(action, payload, token);
      setMsg(successText);
      await loadData();
      await refreshCatalog();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <BackendNotice />
      </div>
    );
  }

  if (!user || !token || (user.role !== 'teacher' && user.role !== 'admin')) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">Faculty Access Required</h1>
        <p className="text-sm text-slate-600">
          Please sign in with an authorized Male Faculty / Teacher or Admin account.
        </p>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src={user.avatarUrl || MEDIA_ASSETS.professorCs}
            alt={user.fullName}
            referrerPolicy="no-referrer"
            className="h-14 w-14 rounded-full object-cover object-top border border-slate-200"
          />
          <div>
            <p className="text-xs font-semibold text-[#0284C7]">Male Faculty Portal</p>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{user.fullName}</h1>
            <p className="text-xs text-slate-500">
              {user.title || 'Professor'} · {user.email}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 self-start"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

      <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
        {(
          [
            ['courses', 'Courses'],
            ['lessons', 'Lessons & PDFs'],
            ['quizzes', 'Quizzes & Questions'],
            ['assignments', 'Assignments & Grading'],
            ['students', 'Enrolled Students'],
            ['announcements', 'Announcements'],
          ] as [TeacherTab, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold ${
              tab === k ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" /> {msg}
        </div>
      )}
      {errMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-900">
          {errMsg}
        </div>
      )}

      {loading || !data ? (
        <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
      ) : (
        <>
          {tab === 'courses' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(
                    'saveCourse',
                    {
                      title: cTitle,
                      category: cCategory,
                      price: Number(cPrice),
                      duration: cDuration,
                      level: cLevel,
                      shortDescription: cDesc,
                    },
                    'Course saved to Google Sheets.'
                  );
                  setCTitle('');
                  setCDesc('');
                }}
                className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Add New Course</h2>
                <input
                  type="text"
                  required
                  placeholder="Course Title"
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={cCategory}
                    onChange={(e) => setCCategory(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  >
                    {[
                      'Computer Science',
                      'Web Development',
                      'Programming',
                      'Data Science',
                      'Artificial Intelligence',
                      'Mathematics',
                      'Science',
                      'English Language',
                      'Competitive Exams',
                      'Digital Marketing',
                    ].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    placeholder="Price ($)"
                    value={cPrice}
                    onChange={(e) => setCPrice(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Duration (e.g. 8 Weeks)"
                    value={cDuration}
                    onChange={(e) => setCDuration(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <select
                    value={cLevel}
                    onChange={(e) => setCLevel(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Short course description..."
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-4 w-4" /> Publish Course
                </button>
              </form>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Your Assigned Courses ({data.courses.length})
                </h2>
                {data.courses.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-600">No courses assigned yet.</p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-200">
                    {data.courses.map((c) => (
                      <div key={c.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#0284C7]">{c.category}</p>
                          <p className="font-semibold text-sm text-[#0B1F3A]">{c.title}</p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-700">
                          ${c.price}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'lessons' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(
                    'saveLesson',
                    {
                      courseId: lCourseId,
                      chapterTitle: lChapter,
                      title: lTitle,
                      videoUrl: lVideo,
                      pdfUrl: lPdfUrl,
                      notesContent: lNotes,
                    },
                    'Lesson uploaded to Google Sheets.'
                  );
                  setLTitle('');
                  setLNotes('');
                }}
                className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Upload Lesson & Study Material
                </h2>
                <select
                  required
                  value={lCourseId}
                  onChange={(e) => setLCourseId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">Select Course...</option>
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Chapter Title"
                  value={lChapter}
                  onChange={(e) => setLChapter(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Lesson Title"
                  value={lTitle}
                  onChange={(e) => setLTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="url"
                  placeholder="Video MP4 URL (https://...)"
                  value={lVideo}
                  onChange={(e) => setLVideo(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="url"
                  placeholder="PDF Material URL (https://...)"
                  value={lPdfUrl}
                  onChange={(e) => setLPdfUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Written study notes..."
                  value={lNotes}
                  onChange={(e) => setLNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white"
                >
                  Save Lesson
                </button>
              </form>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Uploaded Lessons ({data.lessons.length})
                </h2>
                <div className="mt-4 divide-y divide-slate-200 text-xs">
                  {data.lessons.map((l) => (
                    <div key={l.id} className="py-3 flex justify-between gap-4">
                      <div>
                        <p className="text-slate-500">{l.chapterTitle}</p>
                        <p className="font-semibold text-[#0B1F3A]">
                          {l.lessonOrder}. {l.title}
                        </p>
                      </div>
                      <span className="font-mono text-slate-500">{l.durationMinutes} min</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'quizzes' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(
                    'saveQuiz',
                    { courseId: qCourseId, title: qTitle, durationMinutes: Number(qDuration) },
                    'Quiz created in Google Sheets.'
                  );
                  setQTitle('');
                }}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Create Quiz</h2>
                <select
                  required
                  value={qCourseId}
                  onChange={(e) => setQCourseId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">Select Course...</option>
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Quiz / Exam Title"
                  value={qTitle}
                  onChange={(e) => setQTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="number"
                  min="5"
                  value={qDuration}
                  onChange={(e) => setQDuration(e.target.value)}
                  placeholder="Duration (minutes)"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white"
                >
                  Create Quiz
                </button>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(
                    'saveQuestion',
                    {
                      quizId: qsQuizId,
                      questionText: qsText,
                      optionA: optA,
                      optionB: optB,
                      optionC: optC,
                      optionD: optD,
                      correctOption: correctOpt,
                      marks: 5,
                    },
                    'Question added to examination bank.'
                  );
                  setQsText('');
                  setOptA('');
                  setOptB('');
                  setOptC('');
                  setOptD('');
                }}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-3"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Add MCQ Question
                </h2>
                <select
                  required
                  value={qsQuizId}
                  onChange={(e) => setQsQuizId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">Select Quiz...</option>
                  {data.quizzes.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Question text..."
                  value={qsText}
                  onChange={(e) => setQsText(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Option A"
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Option B"
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Option C"
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Option D"
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <select
                  value={correctOpt}
                  onChange={(e) => setCorrectOpt(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="A">Correct Answer: A</option>
                  <option value="B">Correct Answer: B</option>
                  <option value="C">Correct Answer: C</option>
                  <option value="D">Correct Answer: D</option>
                </select>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-[#0284C7] py-2.5 text-xs font-semibold text-white"
                >
                  Add Question
                </button>
              </form>
            </div>
          )}

          {tab === 'assignments' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(
                    'saveAssignment',
                    { courseId: aCourseId, title: aTitle, dueDate: aDue, description: aDesc },
                    'Assignment created.'
                  );
                  setATitle('');
                  setADesc('');
                }}
                className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Create Assignment
                </h2>
                <select
                  required
                  value={aCourseId}
                  onChange={(e) => setACourseId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">Select Course...</option>
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Assignment Title"
                  value={aTitle}
                  onChange={(e) => setATitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="date"
                  value={aDue}
                  onChange={(e) => setADue(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Assignment instructions..."
                  value={aDesc}
                  onChange={(e) => setADesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white"
                >
                  Publish Assignment
                </button>
              </form>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Evaluate Student Submissions ({data.submissions.length})
                </h2>
                {data.submissions.length === 0 ? (
                  <p className="text-sm text-slate-600">No student submissions yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.submissions.map((s) => (
                      <div key={s.id} className="rounded-lg border border-slate-200 p-4 text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="font-bold text-[#0B1F3A]">{s.studentName}</span>
                          <span className="font-mono text-[#0284C7]">{s.status}</span>
                        </div>
                        <p className="text-slate-600">{s.submissionText}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setEvalSubId(s.id);
                            setEvalMarks(String(s.marks || '90'));
                            setEvalGrade(s.grade || 'A');
                            setEvalFeedback(s.feedback || '');
                          }}
                          className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-[#0B1F3A]"
                        >
                          Grade Submission
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {evalSubId && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runAction(
                        'evaluateSubmission',
                        {
                          submissionId: evalSubId,
                          marks: Number(evalMarks),
                          grade: evalGrade,
                          feedback: evalFeedback,
                        },
                        'Marks and feedback saved.'
                      );
                      setEvalSubId('');
                    }}
                    className="rounded-lg border border-[#0284C7] bg-sky-50/40 p-4 space-y-3"
                  >
                    <p className="text-xs font-bold text-[#0B1F3A]">Update Marks & Feedback</p>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        value={evalMarks}
                        onChange={(e) => setEvalMarks(e.target.value)}
                        placeholder="Marks"
                        className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={evalGrade}
                        onChange={(e) => setEvalGrade(e.target.value)}
                        placeholder="Grade (e.g. A)"
                        className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={evalFeedback}
                      onChange={(e) => setEvalFeedback(e.target.value)}
                      placeholder="Written feedback..."
                      className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Save Evaluation
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {tab === 'students' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#0284C7]" />
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Enrolled Students ({data.enrollments.length})
                </h2>
              </div>
              {data.enrollments.length === 0 ? (
                <p className="mt-4 text-sm text-slate-600">No students enrolled yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-2.5">Student</th>
                        <th className="px-4 py-2.5">Email</th>
                        <th className="px-4 py-2.5">Course</th>
                        <th className="px-4 py-2.5">Enrolled</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {data.enrollments.map((e) => (
                        <tr key={e.id}>
                          <td className="px-4 py-2.5 font-semibold text-[#0B1F3A]">{e.studentName}</td>
                          <td className="px-4 py-2.5 text-slate-600">{e.studentEmail}</td>
                          <td className="px-4 py-2.5">{e.courseTitle}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-500">
                            {e.enrolledAt.slice(0, 10)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'announcements' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(
                    'saveAnnouncement',
                    { title: annTitle, body: annBody, audience: 'all' },
                    'Announcement published.'
                  );
                  setAnnTitle('');
                  setAnnBody('');
                }}
                className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Publish Course Announcement
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Headline"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  placeholder="Message body..."
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white"
                >
                  Post Announcement
                </button>
              </form>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Recent Notices</h2>
                {data.announcements.map((a) => (
                  <div key={a.id} className="rounded-lg border border-slate-200 p-4 text-xs">
                    <p className="font-mono text-slate-500">{a.publishedAt.slice(0, 10)}</p>
                    <p className="mt-1 font-bold text-[#0B1F3A]">{a.title}</p>
                    <p className="mt-1 text-slate-600">{a.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
