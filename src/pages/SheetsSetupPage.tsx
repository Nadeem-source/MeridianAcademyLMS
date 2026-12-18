import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import appsScriptSource from '../../google-apps-script/Code.gs?raw';
import { useLms } from '../context/LmsContext';
import { testAppsScriptConnection } from '../services/gasApi';

const TWENTY_SHEETS = [
  'Students',
  'Teachers',
  'Admins',
  'Courses',
  'Categories',
  'Enrollments',
  'Lessons',
  'Progress',
  'Quizzes',
  'Questions',
  'QuizResults',
  'Assignments',
  'Submissions',
  'Certificates',
  'Payments',
  'Testimonials',
  'Announcements',
  'ContactMessages',
  'BlogPosts',
  'Settings',
];

export const SheetsSetupPage: React.FC = () => {
  const {
    gasUrl,
    isConnected,
    healthInfo,
    configureGasUrl,
    disconnectGasUrl,
    navigate,
  } = useLms();

  const [inputUrl, setInputUrl] = useState(gasUrl);
  const [testing, setTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const handleTestAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setTesting(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const result = await configureGasUrl(inputUrl);
      setStatusMessage(
        `Connected to "${result.spreadsheetName}" (${result.sheetCount} sheets verified).`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Connection failed.');
    } finally {
      setTesting(false);
    }
  };

  const handleQuickTest = async () => {
    setTesting(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const result = await testAppsScriptConnection(inputUrl);
      setStatusMessage(
        `Live ping succeeded on "${result.spreadsheetName}". ${
          result.missingSheets.length === 0
            ? 'All 20 database sheets are present.'
            : `Missing sheets: ${result.missingSheets.join(', ')}`
        }`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Ping failed.');
    } finally {
      setTesting(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(appsScriptSource);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setShowCode(true);
    }
  };

  const handleDownloadCode = () => {
    const blob = new Blob([appsScriptSource], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MeridianAcademy-Code.gs';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wide text-[#0284C7]">
            Database & Backend Integration
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl text-balance">
            Google Sheets & Apps Script Connection
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Meridian Academy stores all 20 relational tables in your Google Spreadsheet via a
            self-hosted Google Apps Script Web App. Follow the four steps below to deploy your
            database and connect it live.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isConnected ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              Connected: {healthInfo?.spreadsheetName || 'Google Sheets'}
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700">
              <XCircle className="h-4 w-4 text-slate-400" />
              Not Connected
            </div>
          )}
        </div>
      </div>

      {/* URL Configuration & Live Connection Test */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Configure & Test Web App Deployment URL
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Paste the deployed <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">/exec</code> URL from Google Apps Script (or set{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">VITE_APPS_SCRIPT_URL</code> in your environment).
            </p>
          </div>
          {isConnected && (
            <button
              type="button"
              onClick={() => {
                disconnectGasUrl();
                setInputUrl('');
                setStatusMessage('Disconnected from Google Sheets.');
              }}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Disconnect Backend
            </button>
          )}
        </div>

        <form onSubmit={handleTestAndSave} className="mt-6 space-y-4">
          <div>
            <label htmlFor="gas-url-input" className="block text-sm font-medium text-slate-700">
              Apps Script Web App URL
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id="gas-url-input"
                type="url"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-sky-200"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleQuickTest}
                  disabled={testing}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                >
                  <RefreshCw className={`h-4 w-4 ${testing ? 'animate-spin' : ''}`} />
                  Test Ping
                </button>
                <button
                  type="submit"
                  disabled={testing}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#112D53] disabled:opacity-50 whitespace-nowrap"
                >
                  <Database className="h-4 w-4" />
                  {testing ? 'Connecting...' : 'Save & Connect'}
                </button>
              </div>
            </div>
          </div>

          {statusMessage && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <div>
                <p className="font-medium">{statusMessage}</p>
                {healthInfo && !healthInfo.hasAdmin && (
                  <p className="mt-1 text-xs text-emerald-800">
                    Next step: Open{' '}
                    <button
                      type="button"
                      onClick={() => navigate('auth')}
                      className="underline font-semibold"
                    >
                      Portal Login → Admin Setup
                    </button>{' '}
                    to claim your first Administrator account and optionally seed starter curriculum courses.
                  </p>
                )}
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 flex items-start gap-2.5">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{errorMessage}</span>
            </div>
          )}
        </form>
      </section>

      {/* Step-by-step Instructions + Code.gs Export */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Step-by-Step Deployment Guide
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? 'Copied Code.gs' : 'Copy Code.gs'}
              </button>
              <button
                type="button"
                onClick={handleDownloadCode}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3 py-2 text-xs font-medium text-white hover:bg-sky-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download .gs
              </button>
            </div>
          </div>

          <ol className="space-y-5 text-sm text-slate-700">
            <li className="flex gap-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-100 font-mono text-xs font-semibold text-[#0B1F3A]">
                1
              </span>
              <div>
                <p className="font-semibold text-slate-900">Create a Google Spreadsheet</p>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Go to{' '}
                  <a
                    href="https://sheets.new"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#0284C7] underline"
                  >
                    sheets.new <ExternalLink className="h-3 w-3" />
                  </a>{' '}
                  and name it <strong>Meridian Academy Database</strong>. You do not need to create
                  tabs manually—the script creates all 20 sheets and headers automatically.
                </p>
              </div>
            </li>

            <li className="flex gap-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-100 font-mono text-xs font-semibold text-[#0B1F3A]">
                2
              </span>
              <div>
                <p className="font-semibold text-slate-900">Open Apps Script & Paste Backend Code</p>
                <p className="mt-1 leading-relaxed text-slate-600">
                  In your spreadsheet, select <strong>Extensions → Apps Script</strong>. Delete any
                  starter function in <code className="font-mono text-xs bg-slate-100 px-1 rounded">Code.gs</code>,
                  click <strong>Copy Code.gs</strong> above, and paste the complete script. Save
                  with Ctrl+S / Cmd+S.
                </p>
              </div>
            </li>

            <li className="flex gap-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-100 font-mono text-xs font-semibold text-[#0B1F3A]">
                3
              </span>
              <div>
                <p className="font-semibold text-slate-900">Initialize the 20 Sheets</p>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Select <code className="font-mono text-xs bg-slate-100 px-1 rounded">setupDatabase</code> in the
                  toolbar function dropdown and click <strong>Run</strong> once. Authorize the
                  spreadsheet permissions when Google prompts you.
                </p>
              </div>
            </li>

            <li className="flex gap-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-100 font-mono text-xs font-semibold text-[#0B1F3A]">
                4
              </span>
              <div>
                <p className="font-semibold text-slate-900">Deploy as Web App</p>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Click <strong>Deploy → New deployment → Web app</strong>. Set{' '}
                  <strong>Execute as: Me</strong> and <strong>Who has access: Anyone</strong>.
                  Copy the generated Web App URL ending in{' '}
                  <code className="font-mono text-xs bg-slate-100 px-1 rounded">/exec</code> and
                  save it in the form above.
                </p>
              </div>
            </li>
          </ol>

          <div className="border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => setShowCode((prev) => !prev)}
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              {showCode ? 'Hide Full Code.gs Source' : 'Inspect Full Code.gs Source in Browser'}
            </button>
            {showCode && (
              <pre className="mt-3 max-h-96 overflow-auto rounded-lg border border-slate-800 bg-[#061325] p-4 font-mono text-xs text-slate-200">
                {appsScriptSource}
              </pre>
            )}
          </div>
        </div>

        {/* 20-Sheet Schema Inventory & Security Guarantees */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              20 Managed Google Sheets
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Auto-provisioned with frozen bold headers and formula-injection sanitization:
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-mono text-slate-700">
              {TWENTY_SHEETS.map((sheetName, idx) => (
                <div
                  key={sheetName}
                  className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5"
                >
                  <span>
                    {String(idx + 1).padStart(2, '0')}. {sheetName}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#0B1F3A]">
              <ShieldCheck className="h-5 w-5 text-[#0284C7]" />
              <h3 className="font-display text-base font-bold">Security Architecture</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <li>
                • <strong>No Plaintext Passwords:</strong> Student, teacher, and admin passwords use
                per-user random salts and iterated SHA-256 hashing inside Apps Script.
              </li>
              <li>
                • <strong>Signed Session Tokens:</strong> Logins issue HMAC-SHA256 signed tokens
                verified server-side on every protected request.
              </li>
              <li>
                • <strong>Role-Based Authorization:</strong> Student, Teacher, and Admin APIs
                strictly verify role claims before reading or mutating sheets.
              </li>
              <li>
                • <strong>First-Run Admin Claim:</strong> Zero hardcoded admin credentials; claim
                the initial administrator account directly after connecting.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
