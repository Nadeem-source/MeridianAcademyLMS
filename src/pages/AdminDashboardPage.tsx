import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  LogOut,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { MEDIA_ASSETS } from '../data/catalogShowcase';
import { useLms } from '../context/LmsContext';
import { gasGet, gasPost } from '../services/gasApi';
import type {
  Announcement,
  Assignment,
  BlogPost,
  Category,
  CertificateRecord,
  ContactMessage,
  Course,
  EnrollmentRecord,
  Lesson,
  PaymentRecord,
  Quiz,
  QuizQuestion,
  QuizResult,
  Testimonial,
} from '../types/lms';

interface AdminDashboardData {
  metrics: {
    totalStudents: number;
    totalTeachers: number;
    totalCourses: number;
    totalEnrollments: number;
    totalRevenue: number;
    totalCertificates: number;
  };
  students: { id: string; fullName: string; email: string; mobile: string; status: string; createdAt: string }[];
  teachers: {
    id: string;
    fullName: string;
    email: string;
    mobile: string;
    specialization: string;
    title: string;
    status: string;
    createdAt: string;
  }[];
  courses: Course[];
  categories: Category[];
  enrollments: EnrollmentRecord[];
  lessons: Lesson[];
  quizzes: Quiz[];
  questions: QuizQuestion[];
  quizResults: QuizResult[];
  assignments: Assignment[];
  certificates: CertificateRecord[];
  payments: PaymentRecord[];
  testimonials: Testimonial[];
  announcements: Announcement[];
  contactMessages: ContactMessage[];
  blogPosts: BlogPost[];
  settings: { key: string; value: string }[];
}

type AdminTab =
  | 'analytics'
  | 'courses'
  | 'users'
  | 'exams'
  | 'certificates'
  | 'content'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { user, token, isConnected, navigate, logout, refreshCatalog } = useLms();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // Quick Add Forms
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [tName, setTName] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tSpec, setTSpec] = useState('Computer Science');
  const [tPass, setTPass] = useState('');

  const [bTitle, setBTitle] = useState('');
  const [bCat, setBCat] = useState('Study Tips');
  const [bExcerpt, setBExcerpt] = useState('');
  const [bContent, setBContent] = useState('');

  const [mapsUrl, setMapsUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const loadAdmin = useCallback(async () => {
    if (!isConnected || !token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrMsg(null);
    try {
      const res = await gasGet<AdminDashboardData>('getAdminDashboard', {}, token);
      setData(res);
      const mapSetting = res.settings.find((s) => s.key === 'googleMapsEmbedUrl');
      const mailSetting = res.settings.find((s) => s.key === 'contactEmail');
      const phoneSetting = res.settings.find((s) => s.key === 'contactPhone');
      setMapsUrl(mapSetting?.value || '');
      setContactEmail(mailSetting?.value || '');
      setContactPhone(phoneSetting?.value || '');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [isConnected, token]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const runAdminAction = async (
    action: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    if (!token) return;
    setBusy(true);
    setMsg(null);
    setErrMsg(null);
    try {
      await gasPost(action, payload, token);
      setMsg(successMsg);
      await loadAdmin();
      await refreshCatalog();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = async (sheetName: string) => {
    if (!token) return;
    setBusy(true);
    try {
      const res = await gasGet<{ sheetName: string; csv: string }>(
        'exportSheetCsv',
        { sheetName },
        token
      );
      const blob = new Blob([res.csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Meridian-${res.sheetName}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setBusy(false);
    }
  };

  // Real enrollment distribution by course for SVG chart
  const chartBars = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    data.enrollments.forEach((e) => {
      counts.set(e.courseTitle, (counts.get(e.courseTitle) || 0) + 1);
    });
    return data.courses.slice(0, 6).map((c) => ({
      label: c.title.slice(0, 22),
      value: counts.get(c.title) || 0,
    }));
  }, [data]);

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <BackendNotice />
      </div>
    );
  }

  if (!user || !token || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Administrator Authorization Required
        </h1>
        <p className="text-sm text-slate-600">
          Sign in with an Administrator account to manage students, faculty, courses, revenue,
          and system settings.
        </p>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Admin Login
        </button>
      </div>
    );
  }

  const q = searchFilter.trim().toLowerCase();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src={MEDIA_ASSETS.instructorMath}
            alt={user.fullName}
            referrerPolicy="no-referrer"
            className="h-14 w-14 rounded-full object-cover object-top border border-slate-200"
          />
          <div>
            <p className="text-xs font-semibold text-[#0284C7]">Academic Administration</p>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">Admin Dashboard</h1>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              runAdminAction(
                'seedCurriculumData',
                {},
                'Starter curriculum, categories, lessons, and quiz seeded to Google Sheets.'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0284C7] bg-sky-50 px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-sky-100"
          >
            <Database className="h-3.5 w-3.5 text-[#0284C7]" /> Seed Starter Curriculum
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

      {/* Tabs & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              ['analytics', 'Overview & Reports'],
              ['courses', 'Courses & Categories'],
              ['users', 'Students & Teachers'],
              ['exams', 'Exams & Questions'],
              ['certificates', 'Certificates & Payments'],
              ['content', 'Blog, Messages & Notices'],
              ['settings', 'Settings'],
            ] as [AdminTab, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                tab === k ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Filter records..."
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-[#0284C7] focus:outline-none"
          />
        </div>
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
        <div className="h-60 animate-pulse rounded-xl bg-slate-200" />
      ) : (
        <>
          {tab === 'analytics' && (
            <div className="space-y-8">
              {/* Live Metrics from Google Sheets */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
                {[
                  ['Total Students', data.metrics.totalStudents],
                  ['Male Teachers', data.metrics.totalTeachers],
                  ['Total Courses', data.metrics.totalCourses],
                  ['Enrollments', data.metrics.totalEnrollments],
                  ['Total Revenue', `$${data.metrics.totalRevenue.toFixed(2)}`],
                  ['Certificates', data.metrics.totalCertificates],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {val}
                    </p>
                  </div>
                ))}
              </div>

              {/* Real Data Bar Chart + Export Records */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Live Enrollments by Course
                  </h2>
                  {chartBars.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-600">
                      Add courses and enrollments to populate live chart analytics.
                    </p>
                  ) : (
                    <div className="mt-6 space-y-3">
                      {chartBars.map((bar) => {
                        const maxVal = Math.max(1, ...chartBars.map((b) => b.value));
                        const pct = Math.round((bar.value / maxVal) * 100);
                        return (
                          <div key={bar.label} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-slate-700">{bar.label}</span>
                              <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {bar.value}
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                              <div
                                className="h-full bg-[#0284C7]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Export Google Sheets CSV
                  </h2>
                  <p className="text-xs text-slate-600">
                    Download sanitized CSV snapshots directly from your spreadsheet tables.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      'Students',
                      'Teachers',
                      'Courses',
                      'Enrollments',
                      'Payments',
                      'QuizResults',
                      'Certificates',
                      'ContactMessages',
                    ].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleExportCsv(s)}
                        className="inline-flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-[#0B1F3A] hover:bg-slate-50"
                      >
                        <span>{s}</span>
                        <Download className="h-3.5 w-3.5 text-[#0284C7]" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'courses' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAdminAction(
                    'saveCategory',
                    { name: catName, description: catDesc },
                    'Category added to Categories sheet.'
                  );
                  setCatName('');
                  setCatDesc('');
                }}
                className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Add Category</h2>
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Short description"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3A] py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Save Category
                </button>
              </form>

              <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  All Courses ({data.courses.length})
                </h2>
                <div className="mt-4 divide-y divide-slate-200 text-xs">
                  {data.courses
                    .filter((c) => !q || c.title.toLowerCase().includes(q))
                    .map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-4 py-3">
                        <div>
                          <p className="font-semibold text-[#0B1F3A]">{c.title}</p>
                          <p className="text-slate-500">
                            {c.category} · {c.instructorName} · ${c.price}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction('deleteCourse', { courseId: c.id }, 'Course deleted.')
                          }
                          aria-label={`Delete ${c.title}`}
                          className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAdminAction(
                    'createTeacher',
                    {
                      fullName: tName,
                      email: tEmail,
                      specialization: tSpec,
                      password: tPass,
                      avatarUrl: MEDIA_ASSETS.professorCs,
                    },
                    'Male teacher account created with hashed password.'
                  );
                  setTName('');
                  setTEmail('');
                  setTPass('');
                }}
                className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-3"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Create Male Faculty Account
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={tEmail}
                  onChange={(e) => setTEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Specialization"
                  value={tSpec}
                  onChange={(e) => setTSpec(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Initial Password (min 8 chars)"
                  value={tPass}
                  onChange={(e) => setTPass(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white"
                >
                  Create Teacher Account
                </button>
              </form>

              <div className="lg:col-span-8 space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Registered Students ({data.students.length})
                  </h2>
                  <div className="mt-4 divide-y divide-slate-200 text-xs">
                    {data.students
                      .filter(
                        (s) =>
                          !q ||
                          s.fullName.toLowerCase().includes(q) ||
                          s.email.toLowerCase().includes(q)
                      )
                      .map((s) => (
                        <div key={s.id} className="flex items-center justify-between py-3">
                          <div>
                            <p className="font-semibold text-[#0B1F3A]">{s.fullName}</p>
                            <p className="text-slate-500">
                              {s.email} · {s.mobile}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              runAdminAction(
                                'manageUserStatus',
                                {
                                  userType: 'student',
                                  userId: s.id,
                                  status: s.status === 'active' ? 'suspended' : 'active',
                                },
                                'Student status updated.'
                              )
                            }
                            className="rounded border border-slate-300 px-2.5 py-1 font-mono text-[11px]"
                          >
                            {s.status}
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Faculty Directory ({data.teachers.length})
                  </h2>
                  <div className="mt-4 divide-y divide-slate-200 text-xs">
                    {data.teachers.map((t) => (
                      <div key={t.id} className="flex items-center justify-between py-3">
                        <div>
                          <p className="font-semibold text-[#0B1F3A]">{t.fullName}</p>
                          <p className="text-slate-500">
                            {t.email} · {t.specialization}
                          </p>
                        </div>
                        <span className="font-mono text-emerald-700">{t.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'exams' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Examination Question Bank ({data.questions.length} questions)
              </h2>
              <div className="divide-y divide-slate-200 text-xs">
                {data.questions.map((qs) => (
                  <div key={qs.id} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="font-semibold text-[#0B1F3A]">{qs.questionText}</p>
                      <p className="mt-1 text-slate-500">
                        Correct: <span className="font-mono font-semibold">{qs.correctOption}</span> ·
                        Marks: {qs.marks}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        runAdminAction('deleteQuestion', { questionId: qs.id }, 'Question removed.')
                      }
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'certificates' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Issued Certificates ({data.certificates.length})
                </h2>
                <div className="mt-4 divide-y divide-slate-200 text-xs">
                  {data.certificates.map((c) => (
                    <div key={c.certificateCode} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-mono font-bold text-[#0284C7]">{c.certificateCode}</p>
                        <p className="font-semibold text-[#0B1F3A]">
                          {c.studentName} — {c.courseTitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAdminAction(
                            'updateCertificateStatus',
                            {
                              certificateId: c.id,
                              status: c.status === 'valid' ? 'revoked' : 'valid',
                            },
                            'Certificate status updated.'
                          )
                        }
                        className="rounded border border-slate-300 px-2.5 py-1 font-mono"
                      >
                        {c.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Payment Ledger ({data.payments.length})
                </h2>
                <div className="mt-4 divide-y divide-slate-200 text-xs">
                  {data.payments.map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-mono font-semibold text-[#0B1F3A]">{p.orderId}</p>
                        <p className="text-slate-500">
                          {p.studentEmail} · {p.courseTitle}
                        </p>
                      </div>
                      <div className="text-right font-mono">
                        <p className="font-bold text-[#0B1F3A]">${p.amount}</p>
                        <p className="text-slate-500">{p.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'content' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAdminAction(
                    'saveBlogPost',
                    { title: bTitle, category: bCat, excerpt: bExcerpt, content: bContent },
                    'Educational blog post published.'
                  );
                  setBTitle('');
                  setBExcerpt('');
                  setBContent('');
                }}
                className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-3"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Publish Educational Article
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Article Title"
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <select
                  value={bCat}
                  onChange={(e) => setBCat(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="Study Tips">Study Tips</option>
                  <option value="Career Guidance">Career Guidance</option>
                  <option value="Programming Tutorials">Programming Tutorials</option>
                  <option value="Latest News">Latest News</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Short Excerpt"
                  value={bExcerpt}
                  onChange={(e) => setBExcerpt(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  placeholder="Full article content..."
                  value={bContent}
                  onChange={(e) => setBContent(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white"
                >
                  Publish Article
                </button>
              </form>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Contact Messages ({data.contactMessages.length})
                </h2>
                <div className="mt-4 divide-y divide-slate-200 text-xs">
                  {data.contactMessages.map((m) => (
                    <div key={m.id} className="py-3 space-y-1">
                      <div className="flex justify-between">
                        <span className="font-bold text-[#0B1F3A]">
                          {m.name} ({m.email})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(
                              'updateContactStatus',
                              { messageId: m.id, status: m.status === 'new' ? 'resolved' : 'new' },
                              'Message status updated.'
                            )
                          }
                          className="rounded border border-slate-300 px-2 py-0.5 font-mono"
                        >
                          {m.status}
                        </button>
                      </div>
                      <p className="font-medium text-[#0284C7]">{m.subject}</p>
                      <p className="text-slate-600">{m.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAdminAction(
                  'saveSettings',
                  {
                    entries: {
                      googleMapsEmbedUrl: mapsUrl,
                      contactEmail,
                      contactPhone,
                    },
                  },
                  'Website settings saved to Google Sheets.'
                );
              }}
              className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Website & Contact Settings
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Admissions Email
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Support Phone
                </label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Google Maps Embed URL (https://www.google.com/maps/embed?...)
                </label>
                <input
                  type="url"
                  value={mapsUrl}
                  onChange={(e) => setMapsUrl(e.target.value)}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Save Settings
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
};
