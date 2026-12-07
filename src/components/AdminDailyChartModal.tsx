import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  Image as ImageIcon,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Trash2,
  Maximize2,
  Send,
  History,
  RefreshCw
} from 'lucide-react';
import {
  supabase,
  DailyChartDirective,
  DailyChartRecord,
  DAILY_CHARTS_BUCKET,
  getManilaTodayIso,
  formatIsoDateDisplay,
  isSafeImageUrl,
  extractDailyChartStoragePath
} from '../lib/supabase';

interface AdminDailyChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminName?: string;
  dailyCharts: DailyChartRecord[];
  prefillChart?: DailyChartRecord | null;
  onPublished: (chart: DailyChartRecord, usedLocalFallback: boolean) => void;
  onDeleteChart: (chart: DailyChartRecord) => Promise<void>;
  onToast: (type: 'success' | 'error', message: string) => void;
  onPlaySuccess: () => void;
  onPlayError: () => void;
  onPlayTone: (freq?: number, type?: OscillatorType, duration?: number) => void;
  onOpenLightbox: (urls: string[], index: number, caption: string, dailyChart?: DailyChartRecord) => void;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_MIME = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

export const AdminDailyChartModal: React.FC<AdminDailyChartModalProps> = ({
  isOpen,
  onClose,
  adminName = 'Ryan Jade (Master)',
  dailyCharts,
  prefillChart,
  onPublished,
  onDeleteChart,
  onToast,
  onPlaySuccess,
  onPlayError,
  onPlayTone,
  onOpenLightbox
}) => {
  const [chartDate, setChartDate] = useState<string>(() => getManilaTodayIso());
  const [directive, setDirective] = useState<DailyChartDirective>('TRADABLE (1R)');
  const [sessionNote, setSessionNote] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingChartId, setDeletingChartId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);

  // Sync defaults or replace prefill whenever modal opens
  useEffect(() => {
    if (isOpen) {
      if (prefillChart) {
        setChartDate(prefillChart.chart_date || getManilaTodayIso());
        setDirective(
          String(prefillChart.directive || '').toUpperCase().includes('RISKY')
            ? 'RISKY (0.5R)'
            : 'TRADABLE (1R)'
        );
        setSessionNote(prefillChart.session_note || '');
      } else {
        setChartDate(getManilaTodayIso());
        setDirective('TRADABLE (1R)');
        setSessionNote('');
      }
      setFormError(null);
      setIsDragActive(false);
      setConfirmDeleteId(null);
    }
  }, [isOpen, prefillChart]);

  // Revoke object URL on unmount/change
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(previewUrl);
        } catch {}
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const existingForSelectedDate = dailyCharts.find((c) => c.chart_date === chartDate.trim());

  const handleClearImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch {}
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setFormError(null);
    onPlayTone(440, 'sine', 0.03);
  };

  const handleSelectFile = (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    setFormError(null);

    const file = files[0];
    if (!ALLOWED_IMAGE_MIME.includes(file.type.toLowerCase())) {
      setFormError('Only PNG, JPG, or WEBP chart screenshots are accepted.');
      onPlayError();
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFormError(`Image "${file.name}" exceeds the 10MB file size limit.`);
      onPlayError();
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch {}
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    onPlayTone(620, 'sine', 0.04);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanDate = chartDate.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      setFormError('Please select a valid trading date.');
      onPlayError();
      return;
    }

    if (!selectedFile) {
      setFormError('Please upload a daily chart screenshot (PNG/JPG) before publishing.');
      onPlayError();
      return;
    }

    setIsPublishing(true);
    onPlayTone(640, 'sine', 0.04);

    try {
      // Collect any prior charts on cleanDate so we can cleanly replace them (Storage + DB)
      const priorLocalMatches = dailyCharts.filter((c) => c.chart_date === cleanDate);
      const priorStoragePaths = new Set<string>();
      priorLocalMatches.forEach((c) => {
        const sp = extractDailyChartStoragePath(c.image_url);
        if (sp) priorStoragePaths.add(sp);
      });

      try {
        const { data: existingRows } = await supabase
          .from('daily_charts')
          .select('id, image_url')
          .eq('chart_date', cleanDate);
        if (Array.isArray(existingRows)) {
          existingRows.forEach((row: any) => {
            const sp = extractDailyChartStoragePath(row?.image_url);
            if (sp) priorStoragePaths.add(sp);
          });
        }
      } catch {}

      let finalImageUrl = '';
      let usedStorageFallback = false;

      // 1. Upload new chart image to Supabase Storage bucket (`daily-charts`)
      const cleanName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `${cleanDate}/${Date.now()}_${cleanName}`;

      const { error: uploadErr } = await supabase.storage
        .from(DAILY_CHARTS_BUCKET)
        .upload(storagePath, selectedFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (!uploadErr) {
        const { data: pubData } = supabase.storage
          .from(DAILY_CHARTS_BUCKET)
          .getPublicUrl(storagePath);

        if (pubData?.publicUrl) {
          finalImageUrl = pubData.publicUrl;
        }
      }

      if (!finalImageUrl) {
        // Fallback to Data URL so AI Studio preview works immediately before bucket SQL setup
        usedStorageFallback = true;
        finalImageUrl = await readFileAsDataUrl(selectedFile);
      }

      // Remove prior Storage image files for the replaced date (excluding newly uploaded path)
      const pathsToRemove = Array.from(priorStoragePaths).filter((p) => p !== storagePath);
      if (pathsToRemove.length > 0) {
        try {
          await supabase.storage.from(DAILY_CHARTS_BUCKET).remove(pathsToRemove);
        } catch {}
      }

      // Overwrite existing row(s) for cleanDate so no duplicate entries remain
      try {
        await supabase.from('daily_charts').delete().eq('chart_date', cleanDate);
      } catch {}

      const trimmedNote = sessionNote.trim() || null;
      const nowIso = new Date().toISOString();
      let savedRecord: DailyChartRecord | null = null;
      let usedDbFallback = usedStorageFallback;

      // 2. Save metadata row into Supabase `daily_charts` table
      const { data: insertedRow, error: insertErr } = await supabase
        .from('daily_charts')
        .insert({
          chart_date: cleanDate,
          directive,
          session_note: trimmedNote,
          image_url: finalImageUrl,
          created_by: adminName
        })
        .select('*')
        .maybeSingle();

      if (!insertErr && insertedRow) {
        savedRecord = insertedRow as DailyChartRecord;
      } else {
        // Local state fallback so preview in AI Studio works immediately
        usedDbFallback = true;
        savedRecord = {
          id: `local_chart_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          chart_date: cleanDate,
          directive,
          session_note: trimmedNote,
          image_url: finalImageUrl,
          created_by: adminName,
          created_at: nowIso
        };
      }

      const wasReplaced = priorLocalMatches.length > 0 || priorStoragePaths.size > 0;
      handleClearImage();
      setSessionNote('');
      onPublished(savedRecord, usedDbFallback);
      onPlaySuccess();
      onToast(
        'success',
        usedDbFallback
          ? `${wasReplaced ? 'Replaced' : 'Published'} chart for ${cleanDate} in local preview (run Supabase SQL & bucket setup to sync across all devices).`
          : `Daily chart for ${cleanDate} ${wasReplaced ? 'replaced and synced' : 'published live'} to all traders!`
      );
      onClose();
    } catch (err: any) {
      console.error('Daily chart publish error:', err);
      setFormError(err?.message || 'Unable to publish daily chart. Please try again.');
      onPlayError();
      onToast('error', err?.message || 'Daily chart publish failed.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleConfirmHistoryDelete = async (chart: DailyChartRecord) => {
    if (deletingChartId) return;
    setDeletingChartId(chart.id);
    try {
      await onDeleteChart(chart);
      setConfirmDeleteId(null);
    } finally {
      setDeletingChartId(null);
    }
  };

  const recentCharts = [...dailyCharts].sort((a, b) => {
    const dateDiff = String(b.chart_date || '').localeCompare(String(a.chart_date || ''));
    if (dateDiff !== 0) return dateDiff;
    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isPublishing) onClose();
      }}
    >
      <div className="glass-card max-w-2xl w-full rounded-2xl p-5 sm:p-6 border border-amber-500/35 shadow-[0_0_50px_rgba(245,158,11,0.12)] max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-hairline shrink-0">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 shrink-0">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-white uppercase tracking-wide">
                  ADMIN // DAILY CHART PUBLISHER
                </h3>
                <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono text-[10px] font-bold">
                  MASTER ONLY
                </span>
              </div>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Upload, replace, or delete daily RJS chart markups synced to the Calendar &amp; trader alerts.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPublishing}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close Daily Chart Publisher"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Content: Upload Form + Published Charts History */}
        <div className="flex-1 overflow-y-auto pt-4 space-y-6 pr-1">
          <form onSubmit={handlePublish} className="space-y-4">
            {/* Date & Directive Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Trading Date (Manila PHT)</span>
                </label>
                <input
                  ref={dateInputRef}
                  type="date"
                  value={chartDate}
                  onChange={(e) => setChartDate(e.target.value)}
                  required
                  className="w-full bg-[#070a12] border border-hairline rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500 num-mono"
                />
                {existingForSelectedDate && (
                  <p className="text-[10px] font-mono text-amber-400 flex items-center gap-1 pt-0.5">
                    <RefreshCw className="w-3 h-3 shrink-0" />
                    <span>Existing chart for {chartDate} will be replaced on publish.</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold">
                  Directive Badge
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDirective('TRADABLE (1R)');
                      onPlayTone(560, 'sine', 0.03);
                    }}
                    className={`py-2.5 px-3 rounded-xl border font-mono text-xs font-bold transition-all cursor-pointer ${
                      directive === 'TRADABLE (1R)'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.18)]'
                        : 'bg-[#070a12] border-hairline text-slate-400 hover:text-white'
                    }`}
                  >
                    TRADABLE (1R)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDirective('RISKY (0.5R)');
                      onPlayTone(520, 'sine', 0.03);
                    }}
                    className={`py-2.5 px-3 rounded-xl border font-mono text-xs font-bold transition-all cursor-pointer ${
                      directive === 'RISKY (0.5R)'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.18)]'
                        : 'bg-[#070a12] border-hairline text-slate-400 hover:text-white'
                    }`}
                  >
                    RISKY (0.5R)
                  </button>
                </div>
              </div>
            </div>

            {/* Image Upload Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    Daily Chart Screenshot <span className="text-rose-400">*</span>
                  </span>
                </label>
                <span className="text-[10px] font-mono text-slate-400">
                  PNG / JPG / WEBP (Max 10MB)
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) handleSelectFile(e.target.files);
                  e.target.value = '';
                }}
              />

              {previewUrl ? (
                <div className="rounded-xl border border-hairline bg-[#070a12] overflow-hidden">
                  <div className="relative group">
                    <img
                      src={previewUrl}
                      alt="Daily Chart Upload Preview"
                      onClick={() =>
                        onOpenLightbox([previewUrl], 0, `Daily Chart Preview — ${chartDate} (${directive})`)
                      }
                      className="w-full max-h-64 object-contain bg-slate-950/60 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox([previewUrl], 0, `Daily Chart Preview — ${chartDate} (${directive})`)
                      }
                      className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-700 text-emerald-400 font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:border-emerald-400"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>PREVIEW ZOOM</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 border-t border-hairline bg-[#0a0d15] text-[11px] font-mono">
                    <span className="text-slate-400 truncate max-w-[60%]">
                      {selectedFile?.name || 'Attached Chart Screenshot'}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                      >
                        Replace Chart
                      </button>
                      <button
                        type="button"
                        onClick={handleClearImage}
                        className="text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragActive(true);
                  }}
                  onDragLeave={() => setIsDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragActive(false);
                    if (e.dataTransfer.files) handleSelectFile(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`rounded-xl border-2 border-dashed p-7 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-all ${
                    isDragActive
                      ? 'border-emerald-400 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 hover:border-emerald-500/70 bg-[#070a12] text-slate-400 hover:text-emerald-400'
                  }`}
                >
                  <Upload className="w-7 h-7" />
                  <div className="text-xs font-mono font-bold">
                    {existingForSelectedDate
                      ? `Upload Replacement Chart for ${chartDate} (PNG / JPG)`
                      : 'Upload RJS Daily Chart Markup (PNG / JPG)'}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    Drag &amp; drop screenshot here, or click to browse files
                  </div>
                </div>
              )}
            </div>

            {/* Optional Session Note */}
            <div className="space-y-1.5">
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold">
                Session Note <span className="text-slate-500 font-normal">(Optional)</span>
              </label>
              <textarea
                rows={3}
                value={sessionNote}
                onChange={(e) => setSessionNote(e.target.value)}
                placeholder="e.g., 9:30 PM NY Open liquidity sweep target marked on 15M/1M. Wait for clean displacement before entering..."
                className="w-full bg-[#070a12] border border-hairline rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 leading-relaxed"
              />
            </div>

            {/* Validation Error */}
            {formError && (
              <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/50 text-rose-300 text-xs font-mono flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Footer Submit Actions */}
            <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Notifies all active Phase 1, Phase 2, Pro &amp; Graduate traders</span>
              </div>
              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isPublishing}
                  className="px-4 py-2 rounded-lg bg-[#0e131e] border border-hairline text-slate-300 hover:text-white font-mono text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPublishing}
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold font-mono text-xs tracking-wider transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{existingForSelectedDate ? 'REPLACING CHART...' : 'PUBLISHING CHART...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {existingForSelectedDate ? 'REPLACE & PUBLISH CHART' : 'PUBLISH CHART TO TRADERS'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Compact PUBLISHED CHARTS HISTORY List */}
          <div className="pt-4 border-t border-hairline space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-400 shrink-0" />
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                  PUBLISHED CHARTS HISTORY
                </h4>
                <span className="px-2 py-0.5 rounded bg-[#070a12] border border-hairline text-[10px] font-mono font-bold text-slate-300 num-mono">
                  {recentCharts.length}
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                Delete removes from Storage, DB &amp; student alerts
              </span>
            </div>

            {recentCharts.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#070a12] border border-hairline text-center text-xs font-mono text-slate-400">
                No published daily charts yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {recentCharts.map((item) => {
                  const isRisky = String(item.directive || '').toUpperCase().includes('RISKY');
                  const isConfirming = confirmDeleteId === item.id;
                  const isDeleting = deletingChartId === item.id;
                  const safeImg = isSafeImageUrl(item.image_url);

                  return (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-[#070a12] border border-hairline flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {safeImg && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox(
                                [item.image_url],
                                0,
                                `${formatIsoDateDisplay(item.chart_date)} — RJS Daily Chart (${item.directive})`,
                                item
                              )
                            }
                            className="w-16 h-11 rounded-lg overflow-hidden border border-hairline bg-slate-950 shrink-0 hover:border-emerald-400 transition-colors cursor-pointer"
                            title="Click to inspect full chart"
                          >
                            <img
                              src={item.image_url}
                              alt={`Thumbnail for ${item.chart_date}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        )}

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-white num-mono">
                              {formatIsoDateDisplay(item.chart_date)}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                                isRisky
                                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              }`}
                            >
                              {item.directive}
                            </span>
                          </div>
                          {item.session_note && (
                            <p className="text-[11px] font-mono text-slate-400 truncate">
                              {item.session_note}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Quick Replace + Crimson Delete with Confirmation */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isConfirming && (
                          <button
                            type="button"
                            disabled={isDeleting || isPublishing}
                            onClick={() => {
                              setChartDate(item.chart_date);
                              setDirective(isRisky ? 'RISKY (0.5R)' : 'TRADABLE (1R)');
                              setSessionNote(item.session_note || '');
                              onPlayTone(540, 'sine', 0.03);
                              fileInputRef.current?.click();
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0e131e] border border-hairline hover:border-emerald-500/50 text-slate-300 hover:text-emerald-400 font-mono text-[10px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                            title={`Replace chart for ${item.chart_date}`}
                          >
                            REPLACE
                          </button>
                        )}

                        {isConfirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleConfirmHistoryDelete(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-400 text-white font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              {isDeleting ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Trash2 className="w-3 h-3" />
                              )}
                              <span>CONFIRM</span>
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 rounded-lg bg-[#0e131e] border border-hairline text-slate-300 hover:text-white font-mono text-[10px] font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isDeleting || isPublishing}
                            onClick={() => {
                              setConfirmDeleteId(item.id);
                              onPlayTone(440, 'sine', 0.03);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-950/40 border border-rose-500/45 hover:bg-rose-600 hover:text-white text-rose-300 font-mono text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>DELETE</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
