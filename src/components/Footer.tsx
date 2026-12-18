import React from 'react';
import { useLms } from '../context/LmsContext';

export const Footer: React.FC = () => {
  const { navigate, isConnected } = useLms();

  return (
    <footer className="border-t border-slate-800 bg-[#0B1F3A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="font-display text-lg font-bold tracking-tight text-white">
              Meridian Academy
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              An accredited digital learning management platform combining structured coursework,
              timed examinations, faculty mentorship, and verifiable academic credentials.
            </p>
            <p className="text-xs text-slate-400">
              Backend Mode:{' '}
              <span className="text-sky-300 font-medium">
                {isConnected ? 'Connected to Google Sheets' : 'Catalog Preview (Sheets Not Connected)'}
              </span>
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Academic Programs</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('courses', 'Computer Science')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Computer Science
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('courses', 'Web Development')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Web Development
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('courses', 'Artificial Intelligence')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Artificial Intelligence
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('courses', 'Mathematics')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Mathematics & Sciences
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Browse All Courses
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Institution & Portals</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-sky-300 transition-colors"
                >
                  About Us & Faculty
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Student, Teacher & Admin Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('certificate-verify')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Verify Certificate
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('blog')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Educational News & Blog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="hover:text-sky-300 transition-colors"
                >
                  Contact Admissions
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Google Sheets Backend</h3>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              Connect your own 20-sheet Google Spreadsheet and Apps Script Web App to persist
              students, courses, grades, payments, and certificates.
            </p>
            <button
              type="button"
              onClick={() => navigate('sheets-setup')}
              className="mt-4 inline-flex items-center rounded-lg border border-sky-400/40 bg-sky-500/10 px-4 py-2 text-xs font-medium text-sky-200 hover:bg-sky-500/20 transition-colors"
            >
              Open Google Sheets Setup Guide
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Meridian Academy. All academic records and credentials verified.</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('certificate-verify')}
              className="hover:text-white transition-colors"
            >
              Credential Registry
            </button>
            <button
              type="button"
              onClick={() => navigate('sheets-setup')}
              className="hover:text-white transition-colors"
            >
              Apps Script API Guide
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="hover:text-white transition-colors"
            >
              Support Desk
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
