import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  BookText,
  Brain,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Search,
  Sigma,
  TrendingUp,
  Atom,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CourseArtwork } from '../components/CourseArtwork';
import { MEDIA_ASSETS } from '../data/catalogShowcase';
import { useLms } from '../context/LmsContext';

const CATEGORY_ICONS: Record<string, React.FC<{ className?: string }>> = {
  Cpu,
  Globe,
  Code2,
  BarChart3,
  Brain,
  Sigma,
  Atom,
  BookText,
  Award,
  TrendingUp,
};

export const HomePage: React.FC = () => {
  const {
    navigate,
    courses,
    categories,
    teachers,
    testimonials,
    announcements,
    blogPosts,
    stats,
    isConnected,
    user,
  } = useLms();

  const [heroSearch, setHeroSearch] = useState('');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('courses', heroSearch.trim() ? `search:${heroSearch.trim()}` : '');
  };

  const featuredCourses = courses.slice(0, 4);

  const successRateDisplay =
    isConnected && stats.totalEnrollments && stats.totalEnrollments > 0 && stats.totalCertificates !== null
      ? `${Math.min(100, Math.round((stats.totalCertificates / stats.totalEnrollments) * 100))}%`
      : isConnected
      ? '0%'
      : 'Live via Sheets';

  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <p className="text-xs font-semibold tracking-wide text-[#0284C7]">
                Meridian Academy · Online Learning Management System
              </p>
              <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-5xl text-balance leading-[1.1]">
                Learn Today, Lead Tomorrow.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                Master computer science, software engineering, artificial intelligence, and applied
                mathematics through structured video curricula, timed examinations, graded
                assignments, and verified academic credentials.
              </p>

              {/* Hero Course Search */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center max-w-xl"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search courses (e.g. Algorithms, React, AI)..."
                    aria-label="Search courses"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-sky-200"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Search
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112D53] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Courses
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate(user ? 'student-dashboard' : 'auth')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  {user ? 'Go to Dashboard' : 'Join Now'}
                </button>
              </div>
            </motion.div>

            {/* Hero Editorial Photo (Male Professor & Male Student) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative h-72 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-96 lg:h-full lg:min-h-[420px]">
                <img
                  src={MEDIA_ASSETS.heroProfessorStudent}
                  alt="Male professor mentoring a male university student at an academic study table"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061325]/90 via-[#061325]/45 to-transparent p-6">
                  <p className="text-xs font-medium text-sky-300">
                    Faculty-Led Mentorship · Verified Credentials
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-white">
                    Direct guidance from experienced male professors and industry practitioners.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Full-width 4-Column KPI Strip below hero split */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-200 pt-8 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">Total Students</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                {isConnected && stats.totalStudents !== null ? stats.totalStudents : 'Sheets Pending'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isConnected ? 'Live Students sheet count' : 'Connect Google Sheets for live total'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">Courses Offered</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                {stats.totalCourses}
              </p>
              <p className="mt-1 text-xs text-slate-500">Across 10 academic disciplines</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">Male Faculty Instructors</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                {stats.totalTeachers}
              </p>
              <p className="mt-1 text-xs text-slate-500">Subject-matter professors</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">Completion Rate</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0284C7] tabular-nums">
                {successRateDisplay}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isConnected ? 'Certificates / active enrollments' : 'Calculated from live enrollments'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#0284C7]">Academic Tracks</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
              Popular Categories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('courses')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline whitespace-nowrap"
          >
            View all courses <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.slice(0, 10).map((cat) => {
            const IconComp = CATEGORY_ICONS[cat.iconName] || BookOpen;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('courses', `cat:${cat.name}`)}
                className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#0284C7] hover:bg-sky-50/40"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-[#0284C7] group-hover:bg-[#0284C7] group-hover:text-white transition-colors">
                  <IconComp className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-sm font-semibold text-[#0B1F3A]">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                  {cat.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0284C7]">
                Structured Curriculum
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
                Featured Courses
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline whitespace-nowrap"
            >
              Browse full catalog <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((course) => (
              <article
                key={course.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
              >
                <CourseArtwork
                  themeKey={course.thumbnailKey}
                  title={course.title}
                  category={course.category}
                  className="h-44 w-full"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{course.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.duration}</span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#0B1F3A] leading-snug">
                    {course.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-slate-600 line-clamp-2">
                    {course.shortDescription}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="text-xs text-slate-600 truncate pr-2">
                      {course.instructorName}
                    </div>
                    <div className="font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums shrink-0">
                      {Number(course.price) === 0 ? 'Free' : `$${course.price}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('course-detail', course.id)}
                    className="mt-4 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white transition-colors"
                  >
                    View Syllabus & Enroll
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us & Student Achievements */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-[#0284C7]">Academic Standards</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl text-balance">
              Built for Measurable Mastery, Not Passive Watching
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Every Meridian Academy course combines chapter-by-chapter video instruction,
              downloadable lecture notes, timed examinations, and human-evaluated assignments.
            </p>
            <div className="mt-6 space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>Real-time lesson completion and quiz grading persisted in Google Sheets.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>Direct assignment evaluation and written feedback from male faculty.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>Unique Certificate IDs verifiable publicly with instant PDF download.</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">01.</p>
              <h3 className="mt-3 font-display text-base font-bold text-[#0B1F3A]">
                Structured Video & PDF Classroom
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Navigate modules sequentially with chapter checklists, downloadable study guides,
                and persistent progress tracking.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">02.</p>
              <h3 className="mt-3 font-display text-base font-bold text-[#0B1F3A]">
                Timed Online Examinations
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Countdown timers, instant grading, question-by-question review, and longitudinal
                score history stored in your transcript.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">03.</p>
              <h3 className="mt-3 font-display text-base font-bold text-[#0B1F3A]">
                Faculty-Graded Assignments
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Submit project deliverables before deadlines and receive numerical marks, letter
                grades, and tailored critique.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">04.</p>
              <h3 className="mt-3 font-display text-base font-bold text-[#0B1F3A]">
                Verified Academic Certificates
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Earn cryptographically indexed completion IDs with public employer verification and
                one-click PDF generation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Experienced Male Instructors */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0284C7]">Faculty Leadership</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
                Experienced Male Instructors
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline whitespace-nowrap"
            >
              Meet full faculty <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {teachers.slice(0, 3).map((teacher, idx) => {
              const fallbackAvatars = [
                MEDIA_ASSETS.professorCs,
                MEDIA_ASSETS.instructorData,
                MEDIA_ASSETS.instructorMath,
              ];
              const portrait = teacher.avatarUrl || fallbackAvatars[idx % fallbackAvatars.length];
              return (
                <article
                  key={teacher.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  <div className="aspect-square w-full overflow-hidden bg-slate-200">
                    <img
                      src={portrait}
                      alt={`${teacher.fullName} — ${teacher.title}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-medium text-[#0284C7]">{teacher.specialization}</p>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                      {teacher.fullName}
                    </h3>
                    <p className="text-xs text-slate-500">{teacher.title}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{teacher.bio}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Male Student Testimonials & Achievements */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0284C7]">Scholar Outcomes</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
            Student Testimonials & Achievements
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {testimonials.slice(0, 2).map((t, idx) => {
            const portrait =
              t.avatarUrl ||
              (idx === 0 ? MEDIA_ASSETS.studentPortrait1 : MEDIA_ASSETS.studentPortrait2);
            return (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-7"
              >
                <p className="text-sm leading-relaxed text-slate-700">“{t.quote}”</p>
                <footer className="mt-6 flex items-center gap-4 border-t border-slate-100 pt-5">
                  <img
                    src={portrait}
                    alt={`${t.studentName} portrait`}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-full object-cover object-top bg-slate-200"
                  />
                  <div>
                    <div className="font-display text-sm font-bold text-[#0B1F3A]">
                      {t.studentName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {t.role} · {t.organization}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[#0284C7]">
                      Completed: {t.courseTitle}
                    </div>
                  </div>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </section>

      {/* Latest Educational News & Announcements */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-[#0284C7]">Notice Board</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A]">
                Announcements
              </h2>
              <div className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/50">
                {announcements.slice(0, 4).map((ann) => (
                  <div key={ann.id} className="p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono">{ann.publishedAt.slice(0, 10)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ann.authorName}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-sm font-bold text-[#0B1F3A]">
                      {ann.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{ann.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#0284C7]">
                    Academic Journal
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A]">
                    Latest Educational Articles
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('blog')}
                  className="text-sm font-semibold text-[#0284C7] hover:underline"
                >
                  All articles
                </button>
              </div>
              <div className="mt-6 space-y-4">
                {blogPosts.slice(0, 3).map((post) => (
                  <article
                    key={post.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#0284C7]">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#0B1F3A]">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600">{post.excerpt}</p>
                    <button
                      type="button"
                      onClick={() => navigate('blog', post.id)}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-[#0284C7]"
                    >
                      Read article <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
