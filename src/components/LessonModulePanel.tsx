import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  XCircle,
  Maximize2,
  RotateCcw,
  Award,
  AlertTriangle,
  Send,
  Loader2,
  X
} from 'lucide-react';
import {
  ChartDiagramId,
  LessonModuleConfig,
  ModuleQuizQuestion
} from '../data/lessonModulesData';
import { LessonModuleId, ModuleQuizProgressRecord } from '../lib/supabase';
import { TradingViewSvgChart } from './TradingViewSvgChart';

interface LessonModulePanelProps {
  moduleConfig: LessonModuleConfig;
  progress?: ModuleQuizProgressRecord;
  isSavingProgress?: boolean;
  onBackToVideo: () => void;
  onSubmitAttempt: (
    moduleId: LessonModuleId,
    scorePercent: number,
    correctCount: number,
    passedThisAttempt: boolean
  ) => Promise<void> | void;
  onPlaySuccess: () => void;
  onPlayError: () => void;
  onPlayTone: (freq?: number, type?: OscillatorType, duration?: number) => void;
}

interface SubmittedAttemptSnapshot {
  scorePercent: number;
  correctCount: number;
  passed: boolean;
  answersSnapshot: Record<number, number>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const LessonModulePanel: React.FC<LessonModulePanelProps> = ({
  moduleConfig,
  progress,
  isSavingProgress = false,
  onBackToVideo,
  onSubmitAttempt,
  onPlaySuccess,
  onPlayError,
  onPlayTone
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submittedSnapshot, setSubmittedSnapshot] = useState<SubmittedAttemptSnapshot | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [zoomDiagram, setZoomDiagram] = useState<{
    diagramId: ChartDiagramId;
    title: string;
    subtitle?: string;
  } | null>(null);

  const quizTopRef = useRef<HTMLDivElement | null>(null);

  // Reset local interactive quiz state when switching between modules
  useEffect(() => {
    setSelectedAnswers({});
    setSubmittedSnapshot(null);
    setValidationError(null);
    setZoomDiagram(null);
  }, [moduleConfig.id]);

  const attemptsUsed = progress?.attempt_count ?? 0;
  const bestScore = progress?.best_score ?? 0;
  const isModulePassed = Boolean(progress?.passed);

  const totalQuestions = moduleConfig.questions.length;
  const answeredCount = moduleConfig.questions.filter(
    (q) => selectedAnswers[q.id] !== undefined
  ).length;

  const handleSelectAnswer = (questionId: number, optionIdx: number) => {
    if (submittedSnapshot) return;
    setValidationError(null);
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx
    }));
    onPlayTone(620, 'sine', 0.025);
  };

  const handleSubmitQuiz = async () => {
    const firstMissing = moduleConfig.questions.find(
      (q) => selectedAnswers[q.id] === undefined
    );
    if (firstMissing) {
      onPlayError();
      setValidationError(
        `Please answer all ${totalQuestions} questions before grading (${answeredCount}/${totalQuestions} answered). Missing Q${firstMissing.id}.`
      );
      const el = document.getElementById(`module-q-${moduleConfig.id}-${firstMissing.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    let correctCount = 0;
    for (const q of moduleConfig.questions) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    }
    const scorePercent = Math.round((correctCount / totalQuestions) * 100);
    const passedThisAttempt = scorePercent >= moduleConfig.passingPercentage;

    setValidationError(null);
    setSubmittedSnapshot({
      scorePercent,
      correctCount,
      passed: passedThisAttempt,
      answersSnapshot: { ...selectedAnswers }
    });

    if (passedThisAttempt) {
      onPlaySuccess();
    } else {
      onPlayError();
    }

    await onSubmitAttempt(
      moduleConfig.id,
      scorePercent,
      correctCount,
      passedThisAttempt
    );

    if (quizTopRef.current) {
      quizTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setSubmittedSnapshot(null);
    setValidationError(null);
    onPlayTone(540, 'sine', 0.04);
    if (quizTopRef.current) {
      quizTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderQuestionOptions = (q: ModuleQuizQuestion) => {
    const chosenIdx = submittedSnapshot
      ? submittedSnapshot.answersSnapshot[q.id]
      : selectedAnswers[q.id];

    // 4-IMAGE VISUAL GRID (2x2 TradingView SVG Mini-Charts)
    if (q.type === 'image_grid' && q.imageChoices) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          {q.imageChoices.map((choice, idx) => {
            const isSelected = chosenIdx === idx;
            const isCorrectChoice = q.correctIndex === idx;

            let cardClasses =
              'bg-[#0a0d15] border-hairline hover:border-slate-500';
            let labelBadge =
              'bg-slate-800 text-slate-300 border-slate-700';

            if (submittedSnapshot) {
              if (isSelected && isCorrectChoice) {
                cardClasses =
                  'bg-emerald-950/35 border-emerald-500/60 shadow-[0_0_16px_rgba(16,185,129,0.12)]';
                labelBadge =
                  'bg-emerald-500/20 text-emerald-300 border-emerald-500/50';
              } else if (isSelected && !isCorrectChoice) {
                cardClasses =
                  'bg-rose-950/35 border-rose-500/60';
                labelBadge =
                  'bg-rose-500/20 text-rose-300 border-rose-500/50';
              } else {
                cardClasses = 'bg-[#070a12] border-hairline';
              }
            } else if (isSelected) {
              cardClasses =
                'bg-emerald-950/30 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.15)]';
              labelBadge =
                'bg-emerald-600 text-white border-emerald-400';
            }

            return (
              <div
                key={`${q.id}-img-${idx}`}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectAnswer(q.id, idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectAnswer(q.id, idx);
                  }
                }}
                className={`rounded-xl border p-2.5 transition-all text-left flex flex-col gap-2 ${
                  submittedSnapshot ? 'cursor-default' : 'cursor-pointer'
                } ${cardClasses}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 rounded border font-mono text-[11px] font-bold tracking-wide ${labelBadge}`}
                  >
                    {choice.label}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {submittedSnapshot && isSelected && isCorrectChoice && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        CORRECT
                      </span>
                    )}
                    {submittedSnapshot && isSelected && !isCorrectChoice && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-rose-400">
                        <XCircle className="w-3.5 h-3.5" />
                        INCORRECT
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayTone(660, 'sine', 0.03);
                        setZoomDiagram({
                          diagramId: choice.diagramId,
                          title: `Q${q.id} — ${choice.label}`,
                          subtitle: choice.caption
                        });
                      }}
                      className="p-1 rounded bg-[#0e131e] border border-hairline text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title={`Zoom ${choice.label}`}
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <TradingViewSvgChart diagramId={choice.diagramId} compact />

                <p className="text-[11px] text-slate-300 leading-snug px-0.5">
                  {choice.caption}
                </p>
              </div>
            );
          })}
        </div>
      );
    }

    // STANDARD 4-OPTION TEXT LIST (also used beneath single_chart diagnostics)
    return (
      <div className="space-y-2 mt-3">
        {q.options.map((optText, idx) => {
          const isSelected = chosenIdx === idx;
          const isCorrectChoice = q.correctIndex === idx;
          const letter = OPTION_LETTERS[idx];

          let btnClasses =
            'bg-[#0a0d15] border-hairline text-slate-300 hover:border-slate-500 hover:text-white';
          let badgeClasses =
            'bg-[#0e131e] border-hairline text-slate-400';

          if (submittedSnapshot) {
            if (isSelected && isCorrectChoice) {
              btnClasses =
                'bg-emerald-950/35 border-emerald-500/60 text-white';
              badgeClasses =
                'bg-emerald-500/20 border-emerald-500/50 text-emerald-300';
            } else if (isSelected && !isCorrectChoice) {
              btnClasses =
                'bg-rose-950/35 border-rose-500/60 text-rose-200';
              badgeClasses =
                'bg-rose-500/20 border-rose-500/50 text-rose-300';
            } else {
              btnClasses = 'bg-[#070a12] border-hairline text-slate-400';
            }
          } else if (isSelected) {
            btnClasses =
              'bg-emerald-950/30 border-emerald-500/60 text-white shadow-[0_0_12px_rgba(16,185,129,0.12)]';
            badgeClasses =
              'bg-emerald-600 border-emerald-400 text-white';
          }

          return (
            <button
              key={`${q.id}-opt-${idx}`}
              type="button"
              disabled={Boolean(submittedSnapshot)}
              onClick={() => handleSelectAnswer(q.id, idx)}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                submittedSnapshot ? 'cursor-default' : 'cursor-pointer'
              } ${btnClasses}`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-md border font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${badgeClasses}`}
                >
                  {letter}
                </span>
                <span className="text-xs sm:text-[13px] leading-relaxed">
                  {optText}
                </span>
              </div>

              {submittedSnapshot && isSelected && isCorrectChoice && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>CORRECT</span>
                </span>
              )}
              {submittedSnapshot && isSelected && !isCorrectChoice && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-rose-400 shrink-0">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>INCORRECT</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* MAIN CONTAINER CARD */}
      <div className="glass-card rounded-xl p-5 border-hairline space-y-6">
        {/* TOP HEADER BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToVideo}
                className="px-3 py-1.5 rounded-lg bg-[#0e131e] border border-hairline hover:border-slate-500 text-slate-300 hover:text-white font-mono text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>← Back to Video Lesson</span>
              </button>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 font-bold">
                RJS WRITTEN MODULE &amp; VISUAL ASSESSMENT
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              MODULE {moduleConfig.moduleNumber}: {moduleConfig.headerTitle}
            </h3>
            <p className="text-xs font-mono text-slate-400">
              Aligned to Lesson {moduleConfig.parentLessonNum}: {moduleConfig.parentLessonTitle} · {moduleConfig.subtitle}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-2">
            {isModulePassed ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/45 text-emerald-300 font-mono text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>PASSED ({bestScore}%)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e131e] border border-hairline text-slate-300 font-mono text-xs font-bold">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span>READY</span>
              </span>
            )}
          </div>
        </div>

        {/* ============================================================== */}
        {/* SECTION A: WRITTEN LESSON + VERIFIED USTECH100 CHART EXAMPLE   */}
        {/* ============================================================== */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                Section A · Written Lesson &amp; Verified USTECH100 Chart Example
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Study each mechanical rule and inspect the verified TradingView chart setup before taking the quiz.
              </p>
            </div>
          </div>

          {/* Written Lesson Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {moduleConfig.manualCards.map((card, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#0a0d15] border border-hairline flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="text-sm font-bold text-white">
                      {card.heading}
                    </h5>
                    {card.tag && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0e131e] border border-hairline text-slate-400 shrink-0">
                        {card.tag}
                      </span>
                    )}
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                    {card.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2">
                        <span className="text-emerald-400 font-bold shrink-0 mt-0.5">›</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {card.callout && (
                  <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/35 text-[11px] font-mono text-emerald-300 leading-relaxed">
                    {card.callout}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Verified USTECH100 Chart Diagram(s) */}
          <div
            className={`grid grid-cols-1 ${
              moduleConfig.chartExamples.length > 1 ? 'xl:grid-cols-2' : ''
            } gap-4 pt-1`}
          >
            {moduleConfig.chartExamples.map((chartEx) => (
              <div
                key={chartEx.diagramId}
                className="p-4 rounded-xl bg-[#070a12] border border-hairline space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 font-bold">
                        {chartEx.badgeText}
                      </span>
                      <h5 className="text-xs sm:text-sm font-bold text-white">
                        {chartEx.title}
                      </h5>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {chartEx.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayTone(660, 'sine', 0.03);
                      setZoomDiagram({
                        diagramId: chartEx.diagramId,
                        title: chartEx.title,
                        subtitle: chartEx.subtitle
                      });
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0e131e] border border-hairline hover:border-emerald-500/50 text-slate-300 hover:text-white font-mono text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Zoom Chart</span>
                  </button>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    onPlayTone(660, 'sine', 0.03);
                    setZoomDiagram({
                      diagramId: chartEx.diagramId,
                      title: chartEx.title,
                      subtitle: chartEx.subtitle
                    });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setZoomDiagram({
                        diagramId: chartEx.diagramId,
                        title: chartEx.title,
                        subtitle: chartEx.subtitle
                      });
                    }
                  }}
                  className="cursor-zoom-in group relative"
                  title="Click to zoom chart"
                >
                  <TradingViewSvgChart diagramId={chartEx.diagramId} />
                </div>

                <ul className="space-y-1 text-[11px] text-slate-300 font-mono">
                  {chartEx.notes.map((n, nIdx) => (
                    <li key={nIdx} className="flex items-start gap-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{n}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION B: AUTO-GRADED 10-QUESTION MODULE QUIZ (85% PASS)      */}
        {/* ============================================================== */}
        <section ref={quizTopRef} className="pt-4 border-t border-hairline space-y-4">
          {/* Quiz Header & Live Telemetry Badges */}
          <div className="p-4 rounded-xl bg-[#0a0d15] border border-hairline flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" />
                <span>PASSING SCORE: 85% (9/10 REQUIRED)</span>
              </h4>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Auto-graded 10-question assessment · Every submission logs an attempt to your RJS desk record.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
              <span className="px-2.5 py-1 rounded-lg bg-[#070a12] border border-hairline text-slate-300 num-mono font-bold">
                ATTEMPTS USED: {attemptsUsed}
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg border num-mono font-bold ${
                  isModulePassed
                    ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300'
                    : bestScore > 0
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                    : 'bg-[#070a12] border-hairline text-slate-400'
                }`}
              >
                BEST SCORE: {bestScore}%
              </span>
            </div>
          </div>

          {/* RESULT BANNER AFTER SUBMISSION */}
          {submittedSnapshot && (
            <div
              className={`p-4 rounded-xl border space-y-3 ${
                submittedSnapshot.passed
                  ? 'bg-emerald-950/35 border-emerald-500/55'
                  : 'bg-rose-950/35 border-rose-500/55'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  {submittedSnapshot.passed ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div
                      className={`font-mono text-sm font-bold ${
                        submittedSnapshot.passed ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {submittedSnapshot.passed
                        ? `PASSED — ${submittedSnapshot.correctCount}/${totalQuestions} — ${submittedSnapshot.scorePercent}% (85% REQUIRED)`
                        : `NOT PASSED (85% REQUIRED) — ${submittedSnapshot.correctCount}/${totalQuestions} — ${submittedSnapshot.scorePercent}%`}
                    </div>
                    <p className="text-xs text-slate-300 mt-1">
                      {submittedSnapshot.passed
                        ? 'Module marked as PASSED on your desk profile. You can take an optional practice retry below; all attempts continue to be logged.'
                        : 'Re-read the Section A lesson rules and verified chart example above, then click RETRY MODULE QUIZ for a fresh attempt.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleRetryQuiz}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>RETRY MODULE QUIZ</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* QUESTIONS 1 - 10 */}
          <div className="space-y-4">
            {moduleConfig.questions.map((q) => {
              const chosenIdx = submittedSnapshot
                ? submittedSnapshot.answersSnapshot[q.id]
                : selectedAnswers[q.id];
              const isAnswered = chosenIdx !== undefined;
              const isCorrect = submittedSnapshot
                ? chosenIdx === q.correctIndex
                : false;

              return (
                <div
                  key={q.id}
                  id={`module-q-${moduleConfig.id}-${q.id}`}
                  className={`p-4 rounded-xl border transition-all ${
                    submittedSnapshot
                      ? isCorrect
                        ? 'bg-[#070a12] border-emerald-500/40'
                        : 'bg-rose-950/20 border-rose-500/50'
                      : 'bg-[#070a12] border-hairline'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold border shrink-0 mt-0.5 num-mono ${
                          submittedSnapshot
                            ? isCorrect
                              ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-500/45 text-rose-300'
                            : isAnswered
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-[#0e131e] border-hairline text-slate-400'
                        }`}
                      >
                        Q{String(q.id).padStart(2, '0')}
                      </span>
                      <h5 className="text-sm font-semibold text-white leading-snug">
                        {q.question}
                      </h5>
                    </div>

                    {submittedSnapshot ? (
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold border shrink-0 ${
                          isCorrect
                            ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300'
                            : 'bg-rose-500/15 border-rose-500/45 text-rose-300'
                        }`}
                      >
                        {isCorrect ? 'CORRECT' : 'MISSED'}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-slate-500 shrink-0 uppercase">
                        {q.type === 'image_grid'
                          ? '4-Chart Visual'
                          : q.type === 'single_chart'
                          ? 'Chart Diagnostic'
                          : 'Multiple Choice'}
                      </span>
                    )}
                  </div>

                  {/* Single-Chart Diagnostic Image */}
                  {q.type === 'single_chart' && q.singleDiagramId && (
                    <div className="mt-3 p-3 rounded-xl bg-[#0a0d15] border border-hairline space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-slate-300">
                          {q.singleDiagramTitle || 'USTECH100 Chart Diagnostic'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onPlayTone(660, 'sine', 0.03);
                            setZoomDiagram({
                              diagramId: q.singleDiagramId!,
                              title: `Q${q.id}: ${q.singleDiagramTitle || q.question}`
                            });
                          }}
                          className="px-2 py-1 rounded bg-[#0e131e] border border-hairline text-slate-300 hover:text-white font-mono text-[10px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Maximize2 className="w-3 h-3 text-emerald-400" />
                          <span>Zoom</span>
                        </button>
                      </div>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          onPlayTone(660, 'sine', 0.03);
                          setZoomDiagram({
                            diagramId: q.singleDiagramId!,
                            title: `Q${q.id}: ${q.singleDiagramTitle || q.question}`
                          });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setZoomDiagram({
                              diagramId: q.singleDiagramId!,
                              title: `Q${q.id}: ${q.singleDiagramTitle || q.question}`
                            });
                          }
                        }}
                        className="cursor-zoom-in"
                      >
                        <TradingViewSvgChart diagramId={q.singleDiagramId} />
                      </div>
                    </div>
                  )}

                  {/* Options / 4-Chart Visual Grid */}
                  {renderQuestionOptions(q)}
                </div>
              );
            })}
          </div>

          {/* VALIDATION NOTICE & SUBMIT FOOTER */}
          {validationError && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 text-rose-300 font-mono text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="p-4 rounded-xl bg-[#0a0d15] border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs font-mono text-slate-400 num-mono">
              Answered: <strong className="text-white">{answeredCount}/{totalQuestions}</strong> · Passing threshold:{' '}
              <strong className="text-emerald-400">85% (9/10)</strong>
            </div>

            {submittedSnapshot ? (
              <button
                type="button"
                onClick={handleRetryQuiz}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold tracking-wider inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>RETRY MODULE QUIZ</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isSavingProgress}
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold tracking-wider inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSavingProgress ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>SUBMIT &amp; AUTO-GRADE QUIZ</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* FULLSCREEN SVG CHART ZOOM MODAL */}
      {zoomDiagram && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomDiagram(null);
          }}
        >
          <div className="max-w-5xl w-full flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0e131e] border border-hairline">
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-mono font-bold text-white truncate">
                  {zoomDiagram.title}
                </div>
                {zoomDiagram.subtitle && (
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {zoomDiagram.subtitle}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setZoomDiagram(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 cursor-pointer shrink-0"
                aria-label="Close Chart Zoom"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-hairline bg-[#0b0f19] p-2">
              <TradingViewSvgChart diagramId={zoomDiagram.diagramId} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
