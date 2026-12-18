import React from 'react';
import { Award, BookOpen, CheckCircle2, ShieldCheck } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/catalogShowcase';
import { useLms } from '../context/LmsContext';

export const AboutPage: React.FC = () => {
  const { teachers, navigate } = useLms();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      {/* Institute Introduction */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold tracking-wide text-[#0284C7]">About Meridian Academy</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl text-balance">
            Rigorous Digital Education Built on Clarity and Mentorship
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Meridian Academy is an online learning institution founded by computer science,
            mathematics, and engineering educators. Our curriculum bridges foundational theory with
            practical execution through structured chapters, timed examinations, and direct faculty
            assessment.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112D53] transition-colors"
            >
              Explore Curriculum
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors"
            >
              Contact Admissions
            </button>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img
              src={MEDIA_ASSETS.heroProfessorStudent}
              alt="Senior male faculty mentoring a male scholar"
              referrerPolicy="no-referrer"
              className="h-72 w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission, Vision, Educational Goals */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-7">
          <BookOpen className="h-6 w-6 text-[#0284C7]" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">Our Mission</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Deliver accessible, university-caliber technical and analytical education supported by
            transparent progress tracking and verifiable credentials.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-7">
          <Award className="h-6 w-6 text-[#0284C7]" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">Our Vision</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Empower learners worldwide to master high-leverage disciplines and demonstrate verified
            competence to employers and academic committees.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-7">
          <ShieldCheck className="h-6 w-6 text-[#0284C7]" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">Educational Goals</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Maintain 100% syllabus accountability: every module includes structured lecture video,
            written study notes, formative quizzes, and practical project evaluation.
          </p>
        </div>
      </section>

      {/* Teaching Methodology */}
      <section className="rounded-xl border border-slate-200 bg-white p-8">
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Teaching Methodology</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4">
          {[
            {
              step: '01. Concept Briefing',
              desc: 'Focused video lectures breaking down complex theorems and architectures step by step.',
            },
            {
              step: '02. Study Compendium',
              desc: 'Downloadable PDF lecture notes and reference sheets for offline review.',
            },
            {
              step: '03. Diagnostic Exams',
              desc: 'Timed multiple-choice examinations with immediate scoring and detailed explanations.',
            },
            {
              step: '04. Faculty Evaluation',
              desc: 'Written assignments reviewed directly by instructors with numerical marks and feedback.',
            },
          ].map((item) => (
            <div key={item.step} className="space-y-2">
              <div className="font-mono text-sm font-semibold text-[#0284C7]">{item.step}</div>
              <p className="text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Male Faculty & Management Profiles */}
      <section>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Male Faculty & Academic Leadership
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Our academic council consists of experienced male professors, researchers, and engineering
          practitioners.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {teachers.map((t, idx) => {
            const fallbackAvatars = [
              MEDIA_ASSETS.professorCs,
              MEDIA_ASSETS.instructorData,
              MEDIA_ASSETS.instructorMath,
            ];
            return (
              <div key={t.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="aspect-square w-full overflow-hidden bg-slate-100">
                  <img
                    src={t.avatarUrl || fallbackAvatars[idx % fallbackAvatars.length]}
                    alt={`${t.fullName} — ${t.title}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-6">
                  <div className="text-xs font-medium text-[#0284C7]">{t.specialization}</div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                    {t.fullName}
                  </h3>
                  <p className="text-xs text-slate-500">{t.title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{t.bio}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements & Certifications */}
      <section className="rounded-xl border border-slate-200 bg-[#0B1F3A] p-8 text-white">
        <h2 className="font-display text-2xl font-bold">Achievements & Quality Standards</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            'Verifiable Certificate ID Registry with PDF Export',
            'Role-Based Academic Governance (Student, Faculty, Admin)',
            'Transparent Google Sheets Ledger & Exam Audit Trail',
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
