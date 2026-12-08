import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://zdhsoqcduoipgljoyhyr.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_u050uKy-V3Xzw1haQc8JqQ_4r4ZbkYE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export type StudentTier = 'phase1' | 'phase2' | 'pro';

export interface StudentSession {
  id: string;
  full_name: string;
  email?: string | null;
  tier: StudentTier | string;
  currentPhase?: 1 | 2;
  current_phase?: number | null;
  is_active: boolean;
  unlocked_lessons: string[];
  passcode?: string;
  created_at?: string;
}

export interface SupabaseTradeLog {
  id: string;
  created_at?: string;
  student_id: string;
  trade_date: string;
  direction: 'BUY' | 'SELL';
  lot_size: number;
  entry_price?: number | string | null;
  stop_loss?: number | string | null;
  take_profit?: number | string | null;
  outcome: string;
  net_pnl: number;
  notes?: string | null;
  phase?: number | null;
}

export type LessonAssignmentStatus = 'pending' | 'approved' | 'revision';

export interface LessonAssignmentRecord {
  id: string;
  created_at?: string;
  student_id: string;
  student_name: string;
  lesson_id: string;
  answer_text: string;
  screenshot_url?: string | null;
  status: LessonAssignmentStatus;
  mentor_feedback?: string | null;
}

export function extractCurrentPhase(unlockedLessons: unknown, explicitCurrentPhase?: unknown): 1 | 2 {
  const num = Number(explicitCurrentPhase);
  if (num === 2) return 2;
  if (num === 1) return 1;
  if (Array.isArray(unlockedLessons)) {
    if (unlockedLessons.includes('phase_current_2')) return 2;
    if (unlockedLessons.includes('phase_current_1')) return 1;
  }
  return 1;
}

export function encodeTradePhaseNote(phase: 1 | 2, cleanNote?: string | null): string | null {
  const trimmed = String(cleanNote || '').replace(/^\[(PHASE1|PHASE2)\]\s*/i, '').trim();
  if (phase === 2) {
    return trimmed ? `[PHASE2] ${trimmed}` : '[PHASE2]';
  }
  return trimmed || null;
}

export function decodeTradePhaseAndNote(
  rawNotes?: unknown,
  explicitPhase?: unknown
): { phase: 1 | 2; note: string } {
  const raw = typeof rawNotes === 'string' ? rawNotes : '';
  let phase: 1 | 2 = Number(explicitPhase) === 2 ? 2 : 1;
  let note = raw;

  if (/^\[PHASE2\]/i.test(raw)) {
    phase = 2;
    note = raw.replace(/^\[PHASE2\]\s*/i, '');
  } else if (/^\[PHASE1\]/i.test(raw)) {
    if (Number(explicitPhase) !== 2) phase = 1;
    note = raw.replace(/^\[PHASE1\]\s*/i, '');
  }

  return { phase, note: note.trim() };
}

export function extractRrrMultiple(rrr?: string | null): number {
  const match = /1:(\d+(?:\.\d+)?)/.exec(String(rrr || ''));
  return match ? Number(match[1]) || 0 : 0;
}

export function isPhase2SwingWin(trade: { phase?: 1 | 2; pnl: number; rrr?: string }): boolean {
  if ((trade.phase || 1) !== 2) return false;
  if (!(trade.pnl > 0)) return false;
  return trade.pnl >= 4000 || extractRrrMultiple(trade.rrr) >= 4;
}

export type DailyChartDirective = 'TRADABLE (1R)' | 'RISKY (0.5R)';

export interface DailyChartRecord {
  id: string;
  chart_date: string; // YYYY-MM-DD (Manila PHT date)
  directive: DailyChartDirective | string;
  session_note?: string | null;
  image_url: string;
  created_by?: string | null;
  created_at: string;
}

export const DAILY_CHARTS_BUCKET = 'daily-charts';
export const DAILY_CHARTS_LOCAL_KEY = 'rjs_daily_charts_local';

export function isSafeImageUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^blob:/i.test(trimmed)) return true;
  // Allow only raster image base64 data URLs (never SVG or HTML)
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  return false;
}

export function getManilaTodayIso(): string {
  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric'
    });
    const parts = formatter.formatToParts(now);
    const y = parseInt(parts.find((p) => p.type === 'year')?.value || '2026', 10);
    const m = parseInt(parts.find((p) => p.type === 'month')?.value || '12', 10);
    const d = parseInt(parts.find((p) => p.type === 'day')?.value || '1', 10);
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  } catch {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
}

export function formatIsoDateDisplay(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(isoDate || '').trim());
  if (!match) return isoDate;
  const [, yStr, mStr, dStr] = match;
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const mIdx = Math.max(0, Math.min(11, parseInt(mStr, 10) - 1));
  return `${monthNames[mIdx]} ${dStr}, ${yStr}`;
}

export function extractDailyChartStoragePath(imageUrl: unknown): string | null {
  if (typeof imageUrl !== 'string') return null;
  const trimmed = imageUrl.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    const marker = `/storage/v1/object/public/${DAILY_CHARTS_BUCKET}/`;
    const signMarker = `/storage/v1/object/sign/${DAILY_CHARTS_BUCKET}/`;
    const rawIdx = parsed.pathname.indexOf(marker);
    const signIdx = parsed.pathname.indexOf(signMarker);
    let relPath = '';
    if (rawIdx !== -1) {
      relPath = parsed.pathname.slice(rawIdx + marker.length);
    } else if (signIdx !== -1) {
      relPath = parsed.pathname.slice(signIdx + signMarker.length);
    } else {
      return null;
    }
    const decoded = decodeURIComponent(relPath).replace(/^\/+/, '');
    if (!decoded || decoded.includes('..')) return null;
    return decoded;
  } catch {
    return null;
  }
}

export type LessonModuleId = 'module_01' | 'module_02' | 'module_03' | 'module_04';

export interface ModuleQuizProgressRecord {
  id?: string;
  student_id: string;
  module_id: LessonModuleId;
  attempt_count: number;
  best_score: number;
  latest_score: number;
  passed: boolean;
  updated_at: string;
}

export type ModuleQuizProgressMap = Partial<Record<LessonModuleId, ModuleQuizProgressRecord>>;

export const MODULE_QUIZ_LOCAL_PREFIX = 'rjs_module_quiz_progress_';

export function loadLocalModuleQuizProgress(studentId?: string | null): ModuleQuizProgressMap {
  const key = `${MODULE_QUIZ_LOCAL_PREFIX}${studentId || 'guest'}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as ModuleQuizProgressMap;
  } catch {
    return {};
  }
}

export function saveLocalModuleQuizProgress(
  studentId: string | null | undefined,
  progressMap: ModuleQuizProgressMap
): void {
  const key = `${MODULE_QUIZ_LOCAL_PREFIX}${studentId || 'guest'}`;
  try {
    localStorage.setItem(key, JSON.stringify(progressMap));
  } catch {}
}

export function mergeModuleQuizProgressMaps(
  localMap: ModuleQuizProgressMap,
  cloudRows: ModuleQuizProgressRecord[]
): ModuleQuizProgressMap {
  const merged: ModuleQuizProgressMap = { ...localMap };
  for (const row of cloudRows) {
    if (!row || !row.module_id) continue;
    const modId = row.module_id as LessonModuleId;
    const existing = merged[modId];
    if (!existing) {
      merged[modId] = row;
    } else {
      const cloudTime = Date.parse(row.updated_at || '') || 0;
      const localTime = Date.parse(existing.updated_at || '') || 0;
      merged[modId] = {
        ...row,
        attempt_count: Math.max(Number(row.attempt_count) || 0, Number(existing.attempt_count) || 0),
        best_score: Math.max(Number(row.best_score) || 0, Number(existing.best_score) || 0),
        latest_score: cloudTime >= localTime ? Number(row.latest_score) || 0 : Number(existing.latest_score) || 0,
        passed: Boolean(row.passed || existing.passed),
        updated_at: cloudTime >= localTime ? row.updated_at : existing.updated_at
      };
    }
  }
  return merged;
}

