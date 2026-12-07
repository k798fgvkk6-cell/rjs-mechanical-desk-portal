import React from 'react';
import {
  Sparkles,
  Calendar,
  CheckCircle2,
  Maximize2,
  AlertTriangle
} from 'lucide-react';
import {
  DailyChartRecord,
  formatIsoDateDisplay,
  isSafeImageUrl
} from '../lib/supabase';

interface DailyChartPopupModalProps {
  chart: DailyChartRecord | null;
  onViewTodaysChart: (chart: DailyChartRecord) => void;
  onDismissUpdated: (chart: DailyChartRecord) => void;
  onZoomImage: (chart: DailyChartRecord) => void;
}

export const DailyChartPopupModal: React.FC<DailyChartPopupModalProps> = ({
  chart,
  onViewTodaysChart,
  onDismissUpdated,
  onZoomImage
}) => {
  if (!chart || !isSafeImageUrl(chart.image_url)) return null;

  const isRisky = String(chart.directive || '').toUpperCase().includes('RISKY');
  const displayDate = formatIsoDateDisplay(chart.chart_date);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="New RJS Daily Chart Updated"
    >
      <div className="glass-card max-w-2xl w-full rounded-2xl p-5 sm:p-6 border border-emerald-500/45 shadow-[0_25px_70px_-15px_rgba(16,185,129,0.28)] max-h-[92vh] flex flex-col gap-4">
        {/* Top Header Badge + Date & Directive */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3.5 border-b border-hairline">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/45 text-emerald-400 font-mono text-[11px] font-extrabold tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>NEW RJS DAILY CHART UPDATED</span>
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#070a12] border border-hairline text-slate-200 font-mono text-[11px] font-bold">
              <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{displayDate}</span>
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-mono text-[11px] font-bold ${
                isRisky
                  ? 'bg-amber-500/15 border-amber-500/45 text-amber-300'
                  : 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300'
              }`}
            >
              {isRisky ? (
                <AlertTriangle className="w-3 h-3 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3 h-3 shrink-0" />
              )}
              <span>{chart.directive}</span>
            </span>
          </div>
        </div>

        {/* Chart Image Preview */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-3">
          <button
            type="button"
            onClick={() => onZoomImage(chart)}
            className="group w-full rounded-xl overflow-hidden border border-hairline bg-[#070a12] hover:border-emerald-500/60 transition-all text-left cursor-pointer"
          >
            <div className="relative bg-slate-950/75 flex items-center justify-center">
              <img
                src={chart.image_url}
                alt={`RJS Daily Chart for ${displayDate}`}
                className="w-full max-h-[340px] object-contain"
              />
              <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-700 text-emerald-400 font-mono text-[10px] font-bold inline-flex items-center gap-1.5 group-hover:border-emerald-400">
                <Maximize2 className="w-3 h-3" />
                <span>Click to Zoom</span>
              </span>
            </div>
          </button>

          {/* Optional Session Note */}
          {chart.session_note && (
            <div className="p-3.5 rounded-xl bg-[#070a12] border border-hairline">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold mb-1">
                DESK SESSION NOTE
              </div>
              <p className="text-xs sm:text-sm font-mono text-slate-200 leading-relaxed whitespace-pre-wrap">
                {chart.session_note}
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-hairline flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onDismissUpdated(chart)}
            className="px-4 py-2.5 rounded-xl bg-[#0e131e] border border-hairline hover:border-slate-500 text-slate-300 hover:text-white font-mono text-xs font-bold tracking-wider transition-all cursor-pointer order-2 sm:order-1"
          >
            MY CHART IS NOW UPDATED
          </button>

          <button
            type="button"
            onClick={() => onViewTodaysChart(chart)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.3)] order-1 sm:order-2"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>VIEW TODAYS CHART</span>
          </button>
        </div>
      </div>
    </div>
  );
};
