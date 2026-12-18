import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { CourseArtwork } from '../components/CourseArtwork';
import { MEDIA_ASSETS } from '../data/catalogShowcase';
import { useLms } from '../context/LmsContext';
import { gasGet, gasPost } from '../services/gasApi';
import type { Course, Lesson, PaymentRecord, TeacherProfile } from '../types/lms';

export const CourseDetailPage: React.FC = () => {
  const { routeParam, courses, teachers, user, token, isConnected, navigate } = useLms();

  const localCourse = courses.find((c) => c.id === routeParam || c.slug === routeParam) || courses[0];

  const [course, setCourse] = useState<Course>(localCourse);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [instructor, setInstructor] = useState<TeacherProfile | null>(null);
  const [related, setRelated] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);

  // Checkout / Enrollment state
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentIntent, setPaymentIntent] = useState<PaymentRecord | null>(null);
  const [gatewayMethod, setGatewayMethod] = useState<'stripe' | 'razorpay' | 'voucher'>('stripe');
  const [transactionRef, setTransactionRef] = useState('');
  const [gatewayCode, setGatewayCode] = useState('');
  const [enrollBusy, setEnrollBusy] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [enrollSuccess, setEnrollSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (localCourse) setCourse(localCourse);
  }, [localCourse]);

  useEffect(() => {
    if (!isConnected || !routeParam) {
      setRelated(
        courses
          .filter((c) => c.id !== localCourse?.id && c.category === localCourse?.category)
          .slice(0, 3)
      );
      const matchedTeacher = teachers.find(
        (t) => t.id === localCourse?.instructorId || t.fullName === localCourse?.instructorName
      );
      setInstructor(matchedTeacher || teachers[0] || null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    gasGet<{
      course: Course;
      lessons: Lesson[];
      instructor: TeacherProfile | null;
      relatedCourses: Course[];
    }>('getCourseDetail', { courseId: routeParam })
      .then((res) => {
        if (cancelled) return;
        setCourse(res.course);
        setLessons(res.lessons);
        setInstructor(res.instructor);
        setRelated(res.relatedCourses);
      })
      .catch(() => {
        // Fallback to catalog entry if sheet row hasn't been seeded yet
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isConnected, routeParam, courses, teachers, localCourse]);

  if (!course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-slate-600">Course not found.</p>
        <button
          type="button"
          onClick={() => navigate('courses')}
          className="mt-4 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm text-white"
        >
          Back to Courses
        </button>
      </div>
    );
  }

  let syllabusList: string[] = [];
  try {
    const parsed = JSON.parse(course.syllabusJson || '[]');
    if (Array.isArray(parsed)) syllabusList = parsed;
  } catch {
    syllabusList = [];
  }

  const startEnrollment = async () => {
    setEnrollError(null);
    setEnrollSuccess(null);

    if (!isConnected) {
      setEnrollError(
        'Cannot enroll while Google Sheets backend is disconnected. Configure your Apps Script URL first.'
      );
      return;
    }
    if (!user || !token) {
      navigate('auth', `course:${course.id}`);
      return;
    }

    setEnrollBusy(true);
    try {
      const res = await gasPost<{ payment: PaymentRecord }>(
        'createPaymentIntent',
        { courseId: course.id, gateway: gatewayMethod },
        token
      );
      setPaymentIntent(res.payment);
      setCheckoutOpen(true);
    } catch (err) {
      setEnrollError(err instanceof Error ? err.message : 'Unable to start enrollment.');
    } finally {
      setEnrollBusy(false);
    }
  };

  const confirmEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentIntent || !token) return;
    setEnrollBusy(true);
    setEnrollError(null);
    try {
      await gasPost(
        'confirmVerifiedEnrollment',
        {
          orderId: paymentIntent.orderId,
          transactionRef: Number(course.price) === 0 ? `FREE-${paymentIntent.orderId}` : transactionRef,
          gatewayConfirmationCode:
            Number(course.price) === 0 ? 'FREE_CONFIRMED' : gatewayCode,
        },
        token
      );
      setCheckoutOpen(false);
      setEnrollSuccess(
        'Enrollment verified and recorded in Google Sheets. You can start learning now.'
      );
    } catch (err) {
      setEnrollError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setEnrollBusy(false);
    }
  };

  const teacherPortrait =
    instructor?.avatarUrl || course.instructorAvatar || MEDIA_ASSETS.professorCs;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <button
        type="button"
        onClick={() => navigate('courses')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Courses
      </button>

      {!isConnected && (
        <BackendNotice
          compact
          title="Connect Google Sheets to Enroll"
          message="You can inspect the full syllabus below. To enroll, track lessons, or verify payments, connect your Google Apps Script backend."
        />
      )}

      {/* Course Overview Split */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <CourseArtwork
              themeKey={course.thumbnailKey}
              title={course.title}
              category={course.category}
              className="h-64 w-full sm:h-80"
            />
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#0284C7]">{course.category}</span>
                <span aria-hidden="true">·</span>
                <span>{course.level}</span>
                <span aria-hidden="true">·</span>
                <span>{course.duration}</span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
                {course.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {course.fullDescription || course.shortDescription}
              </p>
            </div>
          </div>

          {/* Complete Syllabus */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Complete Syllabus</h2>
            {syllabusList.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">Syllabus modules will appear here.</p>
            ) : (
              <ol className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                {syllabusList.map((mod, idx) => (
                  <li key={idx} className="flex items-center justify-between py-4 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-[#0284C7]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-slate-800">{mod}</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {/* Lessons Preview */}
            <h3 className="mt-8 font-display text-lg font-bold text-[#0B1F3A]">
              Lessons & Chapters {loading && '(Loading...)'}
            </h3>
            {lessons.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">
                Detailed lesson videos and PDF handouts unlock inside the Online Learning System
                after enrollment.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {lessons.map((les) => (
                  <div
                    key={les.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="text-xs text-slate-500">{les.chapterTitle}</p>
                      <p className="font-medium text-[#0B1F3A]">
                        {les.lessonOrder}. {les.title}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500">
                      {les.durationMinutes} min
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Enrollment & Instructor Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <span className="text-sm font-medium text-slate-600">Course Tuition</span>
              <span className="font-mono text-3xl font-bold text-[#0B1F3A] tabular-nums">
                {Number(course.price) === 0 ? 'Free' : `$${course.price}`}
              </span>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <Clock className="h-4 w-4" /> Duration
                </span>
                <span className="font-medium text-[#0B1F3A]">{course.duration}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <BookOpen className="h-4 w-4" /> Difficulty
                </span>
                <span className="font-medium text-[#0B1F3A]">{course.level}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <ShieldCheck className="h-4 w-4" /> Certificate
                </span>
                <span className="font-medium text-[#0B1F3A]">Included (PDF + ID)</span>
              </div>
            </div>

            {enrollError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                {enrollError}
              </div>
            )}

            {enrollSuccess && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 space-y-2">
                <div className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  Enrolled Successfully
                </div>
                <p>{enrollSuccess}</p>
                <button
                  type="button"
                  onClick={() => navigate('learn', course.id)}
                  className="w-full rounded-md bg-emerald-700 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Launch Online Learning Player
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={enrollBusy}
              onClick={startEnrollment}
              className="w-full rounded-lg bg-[#0B1F3A] py-3 text-sm font-semibold text-white hover:bg-[#112D53] disabled:opacity-50 transition-colors"
            >
              {enrollBusy
                ? 'Preparing Enrollment...'
                : Number(course.price) === 0
                ? 'Enroll Now (Free)'
                : `Enroll Now — $${course.price}`}
            </button>

            <p className="text-xs text-slate-500 text-center">
              {Number(course.price) === 0
                ? 'Instant enrollment recorded to Google Sheets.'
                : 'Requires verified payment confirmation before activation.'}
            </p>
          </div>

          {/* Male Instructor Profile Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-semibold tracking-wide text-[#0284C7]">Course Instructor</p>
            <div className="mt-4 flex items-center gap-4">
              <img
                src={teacherPortrait}
                alt={course.instructorName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full object-cover object-top bg-slate-200"
              />
              <div>
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                  {instructor?.fullName || course.instructorName}
                </h3>
                <p className="text-xs text-slate-500">
                  {instructor?.title || 'Faculty Instructor'}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {instructor?.bio ||
                'Experienced male professor specializing in structured technical curricula and applied assessment.'}
            </p>
          </div>
        </aside>
      </div>

      {/* Related Courses */}
      {related.length > 0 && (
        <section className="border-t border-slate-200 pt-10">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Related Courses</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((rel) => (
              <div
                key={rel.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs text-[#0284C7] font-medium">{rel.category}</div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#0B1F3A]">
                    {rel.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2">{rel.shortDescription}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('course-detail', rel.id)}
                  className="mt-4 w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                >
                  View Course
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Payment-Ready Enrollment Verification Modal */}
      {checkoutOpen && paymentIntent && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-[#0284C7]">
                  Order {paymentIntent.orderId}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#0B1F3A]">
                  {Number(course.price) === 0 ? 'Confirm Free Enrollment' : 'Payment Verification'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={confirmEnrollment} className="mt-5 space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Course</span>
                  <span className="font-semibold text-[#0B1F3A]">{course.title}</span>
                </div>
                <div className="mt-2 flex justify-between">
                  <span className="text-slate-600">Amount Due</span>
                  <span className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                    ${Number(course.price).toFixed(2)} USD
                  </span>
                </div>
                <div className="mt-2 flex justify-between">
                  <span className="text-slate-600">Payment Status</span>
                  <span className="font-mono text-xs text-amber-700">{paymentIntent.status}</span>
                </div>
              </div>

              {Number(course.price) > 0 && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Payment Gateway Interface
                    </label>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['stripe', 'razorpay', 'voucher'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGatewayMethod(g)}
                          className={`rounded-lg border py-2 text-xs font-medium capitalize ${
                            gatewayMethod === g
                              ? 'border-[#0284C7] bg-sky-50 text-[#0B1F3A]'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Verified Gateway Transaction Reference (min 6 chars)
                    </label>
                    <input
                      type="text"
                      required
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="e.g. TXN_STRIPE_984210"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Gateway Authorization / Receipt Confirmation Code
                    </label>
                    <input
                      type="text"
                      required
                      value={gatewayCode}
                      onChange={(e) => setGatewayCode(e.target.value)}
                      placeholder="Enter verified receipt code"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>

                  <p className="flex items-start gap-2 text-xs text-slate-500">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    Enrollment remains pending until a verified gateway transaction reference is
                    recorded in the Payments sheet.
                  </p>
                </>
              )}

              {enrollError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  {enrollError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={enrollBusy}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#112D53] disabled:opacity-50"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  {enrollBusy ? 'Verifying...' : 'Verify & Complete Enrollment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
