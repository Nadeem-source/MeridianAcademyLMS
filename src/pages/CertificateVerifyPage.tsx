import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Download, Search, XCircle } from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { useLms } from '../context/LmsContext';
import { gasGet } from '../services/gasApi';
import type { CertificateRecord } from '../types/lms';
import { downloadCertificatePdf } from '../utils/certificatePdf';

export const CertificateVerifyPage: React.FC = () => {
  const { isConnected, routeParam } = useLms();

  const [codeInput, setCodeInput] = useState(routeParam || '');
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [certificate, setCertificate] = useState<CertificateRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runVerification = async (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setSearching(true);
    setErrorMsg(null);
    setSearched(false);
    try {
      const res = await gasGet<{ found: boolean; certificate: CertificateRecord | null }>(
        'verifyCertificate',
        { certificateCode: trimmed }
      );
      setCertificate(res.found ? res.certificate : null);
      setSearched(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification lookup failed.');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (isConnected && routeParam) {
      setCodeInput(routeParam);
      runVerification(routeParam);
    }
  }, [isConnected, routeParam]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(codeInput);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-wide text-[#0284C7]">Credential Registry</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#0B1F3A]">
          Certificate Verification & Download
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Verify the authenticity of any Meridian Academy completion credential directly against
          our Google Sheets Certificates registry.
        </p>
      </div>

      {!isConnected && (
        <BackendNotice
          title="Connect Google Sheets to Verify Certificates"
          message="Certificate verification queries the Certificates sheet in real time. Connect your Apps Script URL to verify credential IDs."
        />
      )}

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            required
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Enter Certificate ID (e.g. MA-2026-A1B2C3)"
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 font-mono text-sm uppercase focus:border-[#0284C7] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="rounded-lg bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#112D53] disabled:opacity-50 whitespace-nowrap"
        >
          {searching ? 'Verifying...' : 'Verify Credential'}
        </button>
      </form>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <span>{errorMsg}</span>
        </div>
      )}

      {searched && !certificate && !errorMsg && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <XCircle className="mx-auto h-8 w-8 text-slate-400" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#0B1F3A]">
            Certificate ID Not Found
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            No issued record matches <span className="font-mono font-semibold">{codeInput}</span> in
            Google Sheets.
          </p>
        </div>
      )}

      {certificate && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              Verified Credential · Status: {certificate.status.toUpperCase()}
            </div>
            <button
              type="button"
              onClick={() => downloadCertificatePdf(certificate)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#112D53]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Certificate PDF
            </button>
          </div>

          {/* Academic Certificate Visual Frame */}
          <div className="rounded-xl border-4 border-[#0B1F3A] bg-white p-3">
            <div className="border border-[#0284C7] p-8 sm:p-12 text-center space-y-6">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-widest text-[#0284C7]">
                <Award className="h-4 w-4" />
                MERIDIAN ACADEMY · OFFICIAL CREDENTIAL
              </div>
              <h2 className="font-display text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                Certificate of Completion
              </h2>
              <p className="text-sm text-slate-500">This certifies that</p>
              <div className="mx-auto max-w-md border-b border-slate-300 pb-2 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
                {certificate.studentName}
              </div>
              <p className="text-sm text-slate-600">
                has successfully completed all coursework, assessments, and project requirements for
              </p>
              <div className="font-display text-xl font-bold text-[#0284C7] sm:text-2xl">
                {certificate.courseTitle}
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-3 text-xs">
                <div>
                  <p className="font-semibold text-[#0B1F3A]">{certificate.instructorName}</p>
                  <p className="mt-1 text-slate-500">Lead Course Instructor</p>
                </div>
                <div>
                  <p className="font-mono font-semibold text-[#0B1F3A]">
                    {certificate.completionDate}
                  </p>
                  <p className="mt-1 text-slate-500">Completion Date</p>
                </div>
                <div>
                  <p className="font-mono font-semibold text-[#0B1F3A]">
                    {certificate.certificateCode}
                  </p>
                  <p className="mt-1 text-slate-500">Certificate ID</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
