import React from 'react';
import { AlertTriangle, Database, ArrowRight } from 'lucide-react';
import { useLms } from '../context/LmsContext';

interface BackendNoticeProps {
  title?: string;
  message?: string;
  compact?: boolean;
}

export const BackendNotice: React.FC<BackendNoticeProps> = ({
  title = 'Google Sheets Backend Not Connected',
  message = 'Connect your Google Apps Script Web App URL to enable live registration, authentication, course enrollments, quizzes, dashboards, and form submissions.',
  compact = false,
}) => {
  const { navigate, connectionError } = useLms();

  return (
    <div
      role="alert"
      className={`rounded-xl border border-amber-200 bg-amber-50/90 text-slate-900 ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="space-y-1">
            <h3 className="font-display text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{message}</p>
            {connectionError && (
              <p className="text-xs font-mono text-red-700 mt-1">
                Last error: {connectionError}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('sheets-setup')}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-medium text-white hover:bg-[#112D53] transition-colors whitespace-nowrap shrink-0"
        >
          <Database className="h-3.5 w-3.5" />
          Configure Sheets API
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
