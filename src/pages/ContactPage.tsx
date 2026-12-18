import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send, XCircle } from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { useLms } from '../context/LmsContext';
import { gasPost } from '../services/gasApi';

export const ContactPage: React.FC = () => {
  const { isConnected, settings } = useLms();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mapsEmbedUrl = settings.googleMapsEmbedUrl || '';
  const isSafeMapsEmbed = mapsEmbedUrl.startsWith('https://www.google.com/maps/embed');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessId(null);
    setErrorMsg(null);
    try {
      const res = await gasPost<{ id: string }>('submitContact', {
        name,
        email,
        phone,
        subject,
        message,
      });
      setSuccessId(res.id);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to submit inquiry to Google Sheets.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-[#0284C7]">Admissions & Support</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
          Contact Meridian Academy
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Send an inquiry directly to our Google Sheets ContactMessages ledger. An admissions
          counselor will review your message and respond promptly.
        </p>
      </div>

      {!isConnected && (
        <BackendNotice
          title="Contact Form Requires Connected Google Sheets"
          message="Connect your Google Apps Script deployment URL to store incoming inquiries in the ContactMessages sheet. We never simulate fake form submissions."
        />
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="c-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Miller"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                id="c-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="c-phone" className="block text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                id="c-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 234-5678"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-subject" className="block text-xs font-semibold text-slate-700">
                Subject
              </label>
              <input
                id="c-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Course Admissions Inquiry"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="c-msg" className="block text-xs font-semibold text-slate-700">
              Message
            </label>
            <textarea
              id="c-msg"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question regarding courses, enrollment, or corporate cohorts..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          {successId && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <div>
                Message recorded in Google Sheets (Reference <span className="font-mono">{successId}</span>).
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#112D53] disabled:opacity-50 transition-colors"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Sending to Sheets...' : 'Send Message'}
          </button>
        </form>

        {/* Institutional Contact Info & Optional Google Maps Embed */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Campus & Support Desk</h2>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>{settings.contactEmail || 'admissions@meridianacademy.edu'}</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>{settings.contactPhone || '+1 (415) 890-4410'}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>
                  {settings.campusAddress ||
                    '450 Academic Plaza, Suite 300, San Francisco, CA 94105'}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-700">Official Channels</p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-[#0284C7]">
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:underline">
                  LinkedIn
                </a>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:underline">
                  YouTube Lectures
                </a>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:underline">
                  Academic Updates
                </a>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {isSafeMapsEmbed ? (
              <iframe
                title="Meridian Academy Campus Map"
                src={mapsEmbedUrl}
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="p-6 text-sm text-slate-600">
                <p className="font-display font-semibold text-[#0B1F3A]">Campus Map Embed</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  Administrators can configure an official Google Maps Embed URL in{' '}
                  <span className="font-mono text-slate-700">Admin Dashboard → Settings</span>{' '}
                  (<code className="font-mono">googleMapsEmbedUrl</code>) to display an interactive
                  campus map here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
