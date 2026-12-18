import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  PlayCircle,
} from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { useLms } from '../context/LmsContext';
import { gasGet, gasPost } from '../services/gasApi';
import type { Assignment, CertificateRecord, Course, Lesson, LessonProgress, Quiz } from '../types/lms';

function isSafeMediaUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export const LearningPlayerPage: React.FC = () => {
  const { routeParam, token, user, isConnected, navigate } = useLms();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savingProgress, setSavingProgress] = useState(false);
  const [certBusy, setCertBusy] = useState(false);
  const [certMsg, setCertMsg] = useState<string | null>(null);

  const lastTrackedSec = useRef<number>(0);

  useEffect(() => {
    if (!isConnected || !token || !routeParam) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    gasGet<{
      course: Course;
      lessons: Lesson[];
      progress: LessonProgress[];
      quizzes: Quiz[];
      assignments: Assignment[];
    }>('getCourseLearning', { courseId: routeParam }, token)
      .then((res) => {
        setCourse(res.course);
        setLessons(res.lessons);
        setProgress(res.progress);
        setQuizzes(res.quizzes);
        setAssignments(res.assignments);
        setActiveIndex(0);
      })
      .catch((err) => {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load course lessons.');
      })
      .finally(() => setLoading(false));
  }, [isConnected, token, routeParam]);

  const completedMap = useMemo(() => {
    const map = new Map<string, boolean>();
    progress.forEach((p) => {
      const done = p.completed === true || p.completed === 'TRUE' || p.completed === 'true';
      map.set(p.lessonId, done);
    });
    return map;
  }, [progress]);

  const activeLesson = lessons[activeIndex] || null;

  const completedCount = lessons.filter((l) => completedMap.get(l.id)).length;
  const progressPct = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  const toggleLessonComplete = async (lesson: Lesson, completed: boolean, watchedSeconds = 0) => {
    if (!token || !course) return;
    setSavingProgress(true);
    try {
      const updated = await gasPost<LessonProgress>(
        'markLessonProgress',
        {
          courseId: course.id,
          lessonId: lesson.id,
          completed,
          watchedSeconds,
        },
        token
      );
      setProgress((prev) => {
        const others = prev.filter((p) => p.lessonId !== lesson.id);
        return [...others, updated];
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save progress.');
    } finally {
      setSavingProgress(false);
    }
  };

  const handleVideoTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const current = Math.floor(e.currentTarget.currentTime);
    if (current - lastTrackedSec.current >= 15 && activeLesson && token && course) {
      lastTrackedSec.current = current;
      const alreadyDone = Boolean(completedMap.get(activeLesson.id));
      gasPost<LessonProgress>(
        'markLessonProgress',
        {
          courseId: course.id,
          lessonId: activeLesson.id,
          completed: alreadyDone,
          watchedSeconds: current,
        },
        token
      ).catch(() => {});
    }
  };

  const handleDownloadNotes = (lesson: Lesson) => {
    const content = [
      `MERIDIAN ACADEMY — LECTURE STUDY NOTES`,
      `Course: ${course?.title || ''}`,
      `Chapter: ${lesson.chapterTitle}`,
      `Lesson ${lesson.lessonOrder}: ${lesson.title}`,
      `----------------------------------------`,
      lesson.description,
      '',
      'Study Notes:',
      lesson.notesContent || 'Review the lecture video and complete the module assessment.',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lesson.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-notes.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClaimCertificate = async () => {
    if (!token || !course) return;
    setCertBusy(true);
    setCertMsg(null);
    setErrorMsg(null);
    try {
      const cert = await gasPost<CertificateRecord>(
        'issueCertificate',
        { courseId: course.id },
        token
      );
      setCertMsg(`Certificate issued: ${cert.certificateCode}`);
      navigate('certificate-verify', cert.certificateCode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Certificate could not be issued.');
    } finally {
      setCertBusy(false);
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
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">Sign In Required</h1>
        <p className="text-sm text-slate-600">
          Please sign in with your enrolled student account to access course videos and notes.
        </p>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Portal Login
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 space-y-4">
        <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
        <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (errorMsg && !course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 space-y-4">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
          {errorMsg}
        </div>
        <button
          type="button"
          onClick={() => navigate('student-dashboard')}
          className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Student Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Learning Breadcrumb & Course Progress Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate('student-dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Student Dashboard
          </button>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A]">
            {course?.title || 'Online Classroom'}
          </h1>
        </div>

        <div className="w-full sm:w-72 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span>Course Progress</span>
            <span className="font-mono tabular-nums">
              {completedCount}/{lessons.length} lessons ({progressPct}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-[#0284C7] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-900">
          {errorMsg}
        </div>
      )}
      {certMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          {certMsg}
        </div>
      )}

      {lessons.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">No Lessons Uploaded Yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            Instructors can add chapter lessons, video URLs, and PDF handouts from the Teacher
            Dashboard.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Video & Study Workspace */}
          <div className="lg:col-span-8 space-y-6">
            {activeLesson && (
              <>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#061325]">
                  {isSafeMediaUrl(activeLesson.videoUrl) ? (
                    <video
                      key={activeLesson.id}
                      controls
                      onTimeUpdate={handleVideoTimeUpdate}
                      onEnded={() => toggleLessonComplete(activeLesson, true)}
                      className="aspect-video w-full bg-black"
                      src={activeLesson.videoUrl}
                    />
                  ) : (
                    <div className="flex aspect-video w-full flex-col items-center justify-center p-8 text-center text-white">
                      <PlayCircle className="h-12 w-12 text-sky-400" />
                      <p className="mt-3 font-display text-lg font-semibold">
                        {activeLesson.title}
                      </p>
                      <p className="mt-1 max-w-md text-xs text-slate-300">
                        Lecture notes and study guide are ready below. An MP4 video URL can be
                        attached by the instructor in the Teacher Dashboard.
                      </p>
                    </div>
                  )}
                </div>

                {/* Lesson Details & Controls */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#0284C7]">
                        {activeLesson.chapterTitle} · Lesson {activeLesson.lessonOrder}
                      </p>
                      <h2 className="mt-1 font-display text-xl font-bold text-[#0B1F3A]">
                        {activeLesson.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      disabled={savingProgress}
                      onClick={() =>
                        toggleLessonComplete(
                          activeLesson,
                          !completedMap.get(activeLesson.id)
                        )
                      }
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        completedMap.get(activeLesson.id)
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {completedMap.get(activeLesson.id) ? 'Completed' : 'Mark as Completed'}
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {activeLesson.description}
                  </p>

                  {/* Study Materials & Notes */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A]">
                        <FileText className="h-4 w-4 text-[#0284C7]" />
                        {activeLesson.pdfTitle || 'Lecture Study Notes'}
                      </div>
                      <div className="flex items-center gap-2">
                        {isSafeMediaUrl(activeLesson.pdfUrl) && (
                          <a
                            href={activeLesson.pdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0B1F3A] hover:bg-slate-100"
                          >
                            Open PDF Material
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadNotes(activeLesson)}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#0284C7] px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download Notes
                        </button>
                      </div>
                    </div>
                    {activeLesson.notesContent && (
                      <p className="text-xs leading-relaxed text-slate-700">
                        {activeLesson.notesContent}
                      </p>
                    )}
                  </div>

                  {/* Previous / Next Navigation */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      disabled={activeIndex === 0}
                      onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Previous Lesson
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex >= lessons.length - 1}
                      onClick={() => setActiveIndex((i) => Math.min(lessons.length - 1, i + 1))}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#112D53] disabled:opacity-40"
                    >
                      Next Lesson <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Chapter Curriculum, Quizzes & Certificate Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Chapter Lessons
              </h2>
              <div className="mt-4 space-y-2">
                {lessons.map((les, idx) => {
                  const done = Boolean(completedMap.get(les.id));
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={les.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`flex w-full items-start justify-between gap-3 rounded-lg border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#0284C7] bg-sky-50'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-500 truncate">{les.chapterTitle}</p>
                        <p className="text-xs font-semibold text-[#0B1F3A]">
                          {les.lessonOrder}. {les.title}
                        </p>
                      </div>
                      <span
                        className={`mt-0.5 shrink-0 font-mono text-[11px] font-semibold ${
                          done ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {done ? 'Done' : `${les.durationMinutes}m`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {quizzes.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                  Course Examinations
                </h3>
                {quizzes.map((q) => (
                  <div key={q.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs font-semibold text-[#0B1F3A]">{q.title}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {q.durationMinutes} min · Pass {q.passingPercentage}%
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('quiz', q.id)}
                      className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#0284C7] py-2 text-xs font-semibold text-white hover:bg-sky-700"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" /> Start Examination
                    </button>
                  </div>
                ))}
              </div>
            )}

            {assignments.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                  Course Assignments ({assignments.length})
                </h3>
                <p className="text-xs text-slate-600">
                  Submit deliverables and check faculty marks in your Student Dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('student-dashboard')}
                  className="w-full rounded-lg border border-slate-300 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                >
                  Open Assignment Submissions
                </button>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-[#0B1F3A] p-5 text-white space-y-3">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-sky-400" />
                <h3 className="font-display text-base font-bold">Course Certificate</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Complete all lessons ({completedCount}/{lessons.length}) to generate your verified
                Meridian Academy certificate PDF.
              </p>
              <button
                type="button"
                disabled={certBusy || progressPct < 100}
                onClick={handleClaimCertificate}
                className="w-full rounded-lg bg-[#0284C7] py-2.5 text-xs font-semibold text-white hover:bg-sky-600 disabled:opacity-40"
              >
                {certBusy
                  ? 'Issuing Certificate...'
                  : progressPct < 100
                  ? 'Complete All Lessons to Unlock'
                  : 'Generate & View Certificate'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
