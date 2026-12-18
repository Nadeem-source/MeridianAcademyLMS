import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Send, XCircle } from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { useLms } from '../context/LmsContext';
import { gasGet, gasPost } from '../services/gasApi';
import type { Quiz, QuizQuestion, QuizResult } from '../types/lms';

interface BreakdownItem {
  questionId: string;
  questionText: string;
  selectedOption: string;
  correctOption: string;
  isCorrect: boolean;
  explanation: string;
}

export const QuizExamPage: React.FC = () => {
  const { routeParam, token, user, isConnected, navigate } = useLms();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [submittedResult, setSubmittedResult] = useState<QuizResult | null>(null);
  const [breakdown, setBreakdown] = useState<BreakdownItem[]>([]);

  useEffect(() => {
    if (!isConnected || !token || !routeParam) {
      setLoading(false);
      return;
    }
    setLoading(true);
    gasGet<{ quiz: Quiz; questions: QuizQuestion[] }>(
      'getQuizForStudent',
      { quizId: routeParam },
      token
    )
      .then((res) => {
        setQuiz(res.quiz);
        setQuestions(res.questions);
        setSecondsLeft((Number(res.quiz.durationMinutes) || 15) * 60);
      })
      .catch((err) => {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load examination.');
      })
      .finally(() => setLoading(false));
  }, [isConnected, token, routeParam]);

  const handleSubmitExam = useCallback(async () => {
    if (!quiz || !token || submitting || submittedResult) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await gasPost<{ result: QuizResult; breakdown: BreakdownItem[] }>(
        'submitQuiz',
        { quizId: quiz.id, answers },
        token
      );
      setSubmittedResult(res.result);
      setBreakdown(res.breakdown);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit examination.');
    } finally {
      setSubmitting(false);
    }
  }, [quiz, token, submitting, submittedResult, answers]);

  // Countdown timer
  useEffect(() => {
    if (!quiz || submittedResult || questions.length === 0) return;
    if (secondsLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, submittedResult, questions.length, secondsLeft, handleSubmitExam]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Portal Login
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 space-y-4">
        <div className="h-10 w-72 animate-pulse rounded bg-slate-200" />
        <div className="h-72 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (submittedResult) {
    const passed =
      submittedResult.passed === true ||
      submittedResult.passed === 'TRUE' ||
      submittedResult.passed === 'true';

    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6">
            <div>
              <p className="text-xs font-semibold text-[#0284C7]">Examination Result</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A]">
                {submittedResult.quizTitle}
              </h1>
            </div>
            <div
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                passed ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
              }`}
            >
              {passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {passed ? 'Passed' : 'Not Passed'}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Total Marks</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
                {submittedResult.score} / {submittedResult.totalMarks}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Percentage</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#0284C7] tabular-nums">
                {submittedResult.percentage}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Correct Answers</p>
              <p className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
                {submittedResult.correctCount}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Incorrect Answers</p>
              <p className="mt-1 font-mono text-xl font-bold text-red-700 tabular-nums">
                {submittedResult.incorrectCount}
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Answer Review & Explanations
            </h2>
            {breakdown.map((item, idx) => (
              <div
                key={item.questionId}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    {idx + 1}. {item.questionText}
                  </p>
                  <span
                    className={`shrink-0 font-mono text-xs font-semibold ${
                      item.isCorrect ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {item.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Your answer:{' '}
                  <span className="font-mono font-semibold">{item.selectedOption || 'None'}</span> ·
                  Correct answer:{' '}
                  <span className="font-mono font-semibold text-emerald-700">
                    {item.correctOption}
                  </span>
                </p>
                {item.explanation && (
                  <p className="text-xs text-slate-600 italic">{item.explanation}</p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={() => navigate('student-dashboard')}
              className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112D53]"
            >
              Return to Student Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate('student-dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Exit Exam
          </button>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A]">
            {quiz?.title || 'Online Examination'}
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
          <Clock className="h-4 w-4 text-[#0284C7]" />
          <span>{formatTimer(secondsLeft)}</span>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-900">
          {errorMsg}
        </div>
      )}

      {questions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          No questions have been added to this examination yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="font-mono">{currentQuestion.marks} marks</span>
            </div>

            <h2 className="font-display text-lg font-bold text-[#0B1F3A] leading-snug">
              {currentQuestion.questionText}
            </h2>

            <div className="space-y-3">
              {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                const optionText =
                  optKey === 'A'
                    ? currentQuestion.optionA
                    : optKey === 'B'
                    ? currentQuestion.optionB
                    : optKey === 'C'
                    ? currentQuestion.optionC
                    : currentQuestion.optionD;
                const selected = answers[currentQuestion.id] === optKey;
                return (
                  <button
                    key={optKey}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optKey }))
                    }
                    className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left text-sm transition-colors ${
                      selected
                        ? 'border-[#0284C7] bg-sky-50 text-[#0B1F3A] font-medium'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                        selected ? 'bg-[#0284C7] text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {optKey}
                    </span>
                    <span>{optionText}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitExam}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-5 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Submitting...' : 'Submit Examination'}
                </button>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="font-display text-sm font-bold text-[#0B1F3A]">Question Navigator</h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const answered = Boolean(answers[q.id]);
                const active = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-md font-mono text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0B1F3A] text-white'
                        : answered
                        ? 'bg-sky-100 text-[#0B1F3A]'
                        : 'border border-slate-200 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitExam}
              className="w-full rounded-lg border border-[#0284C7] py-2.5 text-xs font-semibold text-[#0284C7] hover:bg-sky-50"
            >
              Submit Examination Now
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};
