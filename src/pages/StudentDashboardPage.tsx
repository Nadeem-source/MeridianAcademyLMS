import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  LogOut,
  PlayCircle,
  Send,
  User,
} from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { MEDIA_ASSETS } from '../data/catalogShowcase';
import { useLms } from '../context/LmsContext';
import { gasGet, gasPost } from '../services/gasApi';
import type {
  Announcement,
  Assignment,
  AssignmentSubmission,
  CertificateRecord,
  Course,
  EnrollmentRecord,
  Lesson,
  LessonProgress,
  PaymentRecord,
  Quiz,
  QuizResult,
} from '../types/lms';
import { downloadCertificatePdf } from '../utils/certificatePdf';

interface StudentDashboardData {
  enrollments: EnrollmentRecord[];
  enrolledCourses: {
    course: Course;
    totalLessons: number;
    completedLessons: number;
    pendingLessons: number;
    progressPercent: number;
  }[];
  progress: LessonProgress[];
  quizzes: Quiz[];
  quizResults: QuizResult[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  certificates: CertificateRecord[];
  announcements: Announcement[];
  payments: PaymentRecord[];
  lessons: Lesson[];
}

type StudentTab =
  | 'overview'
  | 'courses'
  | 'assignments'
  | 'quizzes'
  | 'certificates'
  | 'profile';

export const StudentDashboardPage: React.FC = () => {
  const { user, token, isConnected, navigate, logout, setSession } = useLms();

  const [tab, setTab] = useState<StudentTab>('overview');
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Assignment submission state
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);
  const [subText, setSubText] = useState('');
  const [subFileName, setSubFileName] = useState('');
  const [subFileUrl, setSubFileUrl] = useState('');
  const [subBusy, setSubBusy] = useState(false);
  const [subNotice, setSubNotice] = useState<string | null>(null);

  // Profile form state
  const [profName, setProfName] = useState(user?.fullName || '');
  const [profMobile, setProfMobile] = useState(user?.mobile || '');
  const [profBio, setProfBio] = useState(user?.bio || '');
  const [profSaving, setProfSaving] = useState(false);
  const [profMsg, setProfMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!isConnected || !token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await gasGet<StudentDashboardData>('getStudentDashboard', {}, token);
      setData(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [isConnected, token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignment || !token) return;
    setSubBusy(true);
    setSubNotice(null);
    setErrorMsg(null);
    try {
      await gasPost(
        'submitAssignment',
        {
          assignmentId: activeAssignment.id,
          submissionText: subText,
          fileName: subFileName,
          fileUrl: subFileUrl,
        },
        token
      );
      setSubNotice(`Assignment "${activeAssignment.title}" submitted to Google Sheets.`);
      setActiveAssignment(null);
      setSubText('');
      setSubFileName('');
      setSubFileUrl('');
      await loadDashboard();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !user) return;
    setProfSaving(true);
    setProfMsg(null);
    try {
      const updated = await gasPost<typeof user>(
        'updateProfile',
        { fullName: profName, mobile: profMobile, bio: profBio },
        token
      );
      setSession({ ...user, ...updated }, token);
      setProfMsg('Profile updated in Google Sheets.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setProfSaving(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <BackendNotice />
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">Student Sign In Required</h1>
        <p className="text-sm text-slate-600">Sign in to access your courses, exams, and grades.</p>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Portal Login
        </button>
      </div>
    );
  }

  const totalCompletedLessons =
    data?.enrolledCourses.reduce((sum, c) => sum + c.completedLessons, 0) ?? 0;
  const totalPendingLessons =
    data?.enrolledCourses.reduce((sum, c) => sum + c.pendingLessons, 0) ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src={user.avatarUrl || MEDIA_ASSETS.studentPortrait1}
            alt={user.fullName}
            referrerPolicy="no-referrer"
            className="h-14 w-14 rounded-full object-cover object-top border border-slate-200"
          />
          <div>
            <p className="text-xs font-semibold text-[#0284C7]">Student Portal</p>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
              Welcome back, {user.fullName}
            </h1>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('courses')}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
          >
            Browse Courses
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
        {(
          [
            ['overview', 'Overview'],
            ['courses', 'Enrolled Courses'],
            ['assignments', 'Assignments'],
            ['quizzes', 'Exams & Results'],
            ['certificates', 'Certificates'],
            ['profile', 'Profile'],
          ] as [StudentTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === key ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-900">
          {errorMsg}
        </div>
      )}
      {subNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          {subNotice}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      ) : !data ? null : (
        <>
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Enrolled Courses</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                    {data.enrolledCourses.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Completed Lessons</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                    {totalCompletedLessons}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Pending Lessons</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#0284C7] tabular-nums">
                    {totalPendingLessons}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Earned Certificates</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                    {data.certificates.length}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Course Progress + Study Materials */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                      Active Course Progress
                    </h2>
                    {data.enrolledCourses.length === 0 ? (
                      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
                        <p className="text-sm text-slate-600">
                          You have not enrolled in any courses yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('courses')}
                          className="mt-3 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Explore Courses
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 space-y-4">
                        {data.enrolledCourses.map((ec) => (
                          <div
                            key={ec.course.id}
                            className="rounded-lg border border-slate-200 p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <p className="text-xs text-[#0284C7] font-medium">
                                  {ec.course.category}
                                </p>
                                <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                                  {ec.course.title}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => navigate('learn', ec.course.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#112D53] shrink-0"
                              >
                                <PlayCircle className="h-3.5 w-3.5" /> Resume
                              </button>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs text-slate-600">
                                <span>
                                  {ec.completedLessons} of {ec.totalLessons} lessons completed
                                </span>
                                <span className="font-mono font-semibold tabular-nums">
                                  {ec.progressPercent}%
                                </span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                                <div
                                  className="h-full bg-[#0284C7]"
                                  style={{ width: `${ec.progressPercent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Downloadable Study Materials */}
                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                      Downloadable Study Materials
                    </h2>
                    {data.lessons.length === 0 ? (
                      <p className="mt-3 text-xs text-slate-500">
                        Study guides from your enrolled courses will appear here.
                      </p>
                    ) : (
                      <div className="mt-4 divide-y divide-slate-200">
                        {data.lessons.slice(0, 6).map((l) => (
                          <div key={l.id} className="flex items-center justify-between py-3 text-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText className="h-4 w-4 shrink-0 text-[#0284C7]" />
                              <span className="truncate font-medium text-[#0B1F3A]">
                                {l.pdfTitle || `${l.title} — Study Guide`}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => navigate('learn', l.courseId)}
                              className="text-[#0284C7] font-semibold hover:underline shrink-0"
                            >
                              Open Lesson
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Announcements & Learning History */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                      Campus Announcements
                    </h2>
                    {data.announcements.length === 0 ? (
                      <p className="mt-3 text-xs text-slate-500">No active announcements.</p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {data.announcements.slice(0, 4).map((a) => (
                          <div key={a.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                            <p className="text-[11px] font-mono text-slate-500">
                              {a.publishedAt.slice(0, 10)} · {a.authorName}
                            </p>
                            <p className="mt-1 text-xs font-bold text-[#0B1F3A]">{a.title}</p>
                            <p className="mt-1 text-xs text-slate-600">{a.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                      Learning & Payment History
                    </h2>
                    {data.enrollments.length === 0 ? (
                      <p className="mt-3 text-xs text-slate-500">No enrollment history yet.</p>
                    ) : (
                      <div className="mt-4 divide-y divide-slate-200 text-xs">
                        {data.enrollments.map((enr) => (
                          <div key={enr.id} className="py-2.5 flex justify-between gap-2">
                            <div>
                              <p className="font-semibold text-[#0B1F3A]">{enr.courseTitle}</p>
                              <p className="text-slate-500 font-mono">
                                {enr.enrolledAt.slice(0, 10)} · Payment: {enr.paymentStatus}
                              </p>
                            </div>
                            <span className="font-mono text-emerald-700 font-semibold">
                              {enr.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'courses' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.enrolledCourses.length === 0 ? (
                <div className="col-span-full rounded-xl border border-slate-200 bg-white p-10 text-center">
                  <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-3 text-sm text-slate-600">No enrolled courses yet.</p>
                </div>
              ) : (
                data.enrolledCourses.map((ec) => (
                  <div
                    key={ec.course.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#0284C7]">{ec.course.category}</p>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                        {ec.course.title}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600">
                        {ec.completedLessons} completed · {ec.pendingLessons} pending
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('learn', ec.course.id)}
                      className="w-full rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white hover:bg-[#112D53]"
                    >
                      Open Online Learning System
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'assignments' && (
            <div className="space-y-6">
              {data.assignments.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
                  No assignments posted for your enrolled courses yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {data.assignments.map((asn) => {
                    const sub = data.submissions.find((s) => s.assignmentId === asn.id);
                    return (
                      <div key={asn.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-mono text-slate-500">
                              Due: {asn.dueDate || 'Flexible'} · Max Marks: {asn.maxMarks}
                            </p>
                            <h3 className="mt-1 font-display text-base font-bold text-[#0B1F3A]">
                              {asn.title}
                            </h3>
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#0284C7]">
                            {sub ? sub.status : 'Pending'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600">{asn.description}</p>

                        {sub ? (
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
                            <p className="font-semibold text-[#0B1F3A]">
                              Submitted on {sub.submittedAt.slice(0, 10)}
                            </p>
                            {sub.fileName && <p>File: {sub.fileName}</p>}
                            {sub.status === 'evaluated' ? (
                              <div className="border-t border-slate-200 pt-2 mt-2 space-y-1">
                                <p className="font-semibold text-emerald-700">
                                  Marks: {sub.marks} / {asn.maxMarks} (Grade: {sub.grade})
                                </p>
                                <p className="text-slate-700">Feedback: {sub.feedback}</p>
                              </div>
                            ) : (
                              <p className="text-slate-500">Awaiting faculty evaluation.</p>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveAssignment(asn)}
                            className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#112D53]"
                          >
                            Submit Assignment
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeAssignment && (
                <form
                  onSubmit={handleSubmitAssignment}
                  className="rounded-xl border border-[#0284C7] bg-white p-6 space-y-4"
                >
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Submit: {activeAssignment.title}
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Written Solution / Summary
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={subText}
                      onChange={(e) => setSubText(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Attachment File Name (Optional)
                      </label>
                      <input
                        type="file"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setSubFileName(f.name);
                        }}
                        className="mt-1.5 w-full text-xs text-slate-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Deliverable Link (Google Drive / Document URL)
                      </label>
                      <input
                        type="url"
                        value={subFileUrl}
                        onChange={(e) => setSubFileUrl(e.target.value)}
                        placeholder="https://..."
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={subBusy}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {subBusy ? 'Submitting...' : 'Submit Assignment'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveAssignment(null)}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {tab === 'quizzes' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Available Examinations
                </h2>
                {data.quizzes.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-600">No examinations available yet.</p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {data.quizzes.map((q) => (
                      <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                        <h3 className="font-display text-base font-bold text-[#0B1F3A]">{q.title}</h3>
                        <p className="text-xs text-slate-600">{q.description}</p>
                        <p className="font-mono text-xs text-slate-500">
                          {q.durationMinutes} min · Pass {q.passingPercentage}%
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('quiz', q.id)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0284C7] py-2 text-xs font-semibold text-white hover:bg-sky-700"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" /> Take Exam
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Result History</h2>
                {data.quizResults.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-600">No exam attempts recorded yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Examination</th>
                          <th className="px-4 py-3 font-semibold text-right">Score</th>
                          <th className="px-4 py-3 font-semibold text-right">Percentage</th>
                          <th className="px-4 py-3 font-semibold">Outcome</th>
                          <th className="px-4 py-3 font-semibold">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {data.quizResults.map((r) => {
                          const passed = r.passed === true || r.passed === 'TRUE' || r.passed === 'true';
                          return (
                            <tr key={r.id}>
                              <td className="px-4 py-3 font-medium text-[#0B1F3A]">{r.quizTitle}</td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums">
                                {r.score} / {r.totalMarks}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums">
                                {r.percentage}%
                              </td>
                              <td className="px-4 py-3 font-semibold">
                                <span className={passed ? 'text-emerald-700' : 'text-red-700'}>
                                  {passed ? 'Passed' : 'Failed'}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-mono text-slate-500">
                                {r.submittedAt.slice(0, 10)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'certificates' && (
            <div className="space-y-4">
              {data.certificates.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
                  <Award className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="text-sm text-slate-600">
                    Complete all lessons in any enrolled course to unlock your PDF certificate.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.certificates.map((cert) => (
                    <div
                      key={cert.certificateCode}
                      className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#0284C7]">
                          ID: {cert.certificateCode}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                          {cert.courseTitle}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Issued: {cert.completionDate} · Instructor: {cert.instructorName}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => downloadCertificatePdf(cert)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#112D53]"
                        >
                          <Download className="h-3.5 w-3.5" /> Download PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('certificate-verify', cert.certificateCode)}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                        >
                          Public Verification Page
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#0B1F3A]">
                <User className="h-5 w-5 text-[#0284C7]" />
                <h2 className="font-display text-lg font-bold">Student Profile Management</h2>
              </div>
              {profMsg && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  {profMsg}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Mobile Number</label>
                <input
                  type="tel"
                  value={profMobile}
                  onChange={(e) => setProfMobile(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Academic Bio</label>
                <textarea
                  rows={3}
                  value={profBio}
                  onChange={(e) => setProfBio(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={profSaving}
                className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#112D53]"
              >
                {profSaving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
};
