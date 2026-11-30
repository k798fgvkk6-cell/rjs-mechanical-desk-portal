import { GoogleGenAI, Type } from '@google/genai';

export const GEMINI_MODEL = 'gemini-3.8-flash-lite';
export const FALLBACK_GEMINI_MODEL = 'gemini-3.1-flash-lite';
export const GEMINI_KEY_STORAGE = 'rjs_gemini_api_key';

export interface TradeReviewInputRow {
  tradeDate?: string;
  executionTime?: string;
  position?: string;
  entryPrice?: string;
  lotSize?: number;
  stopLoss?: string;
  takeProfit?: string;
  result?: string;
  rrr?: string;
  pnl?: number;
  note?: string;
  phase?: 1 | 2;
}

export interface BrowserAiTradeReviewResult {
  disciplineScore: number;
  scoreLabel: string;
  topStrength: string;
  primaryLeak: string;
  actionPlan: string[];
  summaryNote: string;
  periodLabel: string;
  tradeCount: number;
}

export interface DeskChatMessage {
  role: 'user' | 'model';
  text: string;
}

export class GeminiKeyRequiredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeminiKeyRequiredError';
  }
}

const TRADE_REVIEW_SYSTEM_INSTRUCTION = `You are Ryan Jade's mechanical USTECH100 (NAS100) Risk Manager and Execution Auditor.
Analyze the student's filtered trade logbook strictly against the RJS Mechanical Desk Playbook:
1. Instrument & Session: USTECH100 only, focused on the 9:30 PM PHT / NY Cash Open session.
2. Entry Rule: Only confirmed 15-minute candle body breakouts followed by a clean pullback (NEVER trendline bounces, inside-wedge chop, or impulsive chasing).
3. News Discipline: Strict avoidance of high-impact USD Forex Factory red-folder news windows (wait 30m before/after release) and low-volume USD Bank Holidays.
4. Risk Mandate: Base risk is strictly 1R = ₱1,000 (or 0.5R reduced half-size for tight/hesitant pullbacks). Watch for oversized losses (< -₱1,000 / inconsistent lot sizing), low R:R (< 1:1.5), revenge-trading clusters on the same date, or excessive loss streaks.
5. Phase 1 vs Phase 2 Focus: Phase 1 targets ₱10,000 net profit with 1:3 RRR fundamentals; Phase 2 targets ₱20,000 net profit plus completing 2 swing wins of 1:4 / 1:5 (≥ ₱4,000 profit).
6. Swing Scaling: Valid 1:4 / 1:5 setups use Option 1 (Same SL, Higher TP) or Option 2 (Tight SL, Different Lot Size & Same TP).

Be direct, institutional, constructive, and grounded strictly in the provided trade metrics and rows. Do not invent trades or numbers not present in the logbook.`;

const DESK_CHAT_SYSTEM_INSTRUCTION = `You are "RJS Desk AI", the official mechanical trading mentor for Ryan Jade's USTECH100 (NAS100) Student Portal.

STRICT PLAYBOOK LOCK (NON-NEGOTIABLE):
- Instrument: USTECH100 (NAS100) during NY Cash Open (9:30 PM PHT).
- Entry Rule: Entries require a confirmed 15-minute candle body close breaking the trendline/level PLUS a clean pullback candle (and neutral RSI, not overbought 75+ or oversold 24-). NEVER trade trendline bounces, wick-only fake breakouts, or price trapped inside a converging wedge.
- News Filter: Strictly avoid USD Forex Factory High-Impact (Red Folder) news windows — do not enter 30 minutes before red news, during release, or until 30 minutes after release so post-news structure settles. Avoid USD Bank Holidays due to low-volume chop. If already in a winning trade approaching Red News or extreme RSI, move Stop Loss to Breakeven (BE) to lock risk.
- Risk Management: Fixed 1R standard risk (₱1,000 base mandate) or 0.5R half-size when a pullback is tight/hesitant. Never add lots to a loser or widen Stop Loss.
- Phase Targets: Phase 1 targets ₱10,000 profit goal with mechanical 1:3 consistency; Phase 2 targets ₱20,000 profit goal and two 1:4 / 1:5 swing wins (≥ ₱4,000 profit).
- Swing Conversion Rules ("Aiming a 1:4, 1:5"):
  * Option 1: Same SL, Higher TP (keep intraday SL distance and extend target to 1:4 / 1:5).
  * Option 2: Tight SL, Different Lot Size & Same TP (tighten structural SL, adjust lot size to keep fixed 1R risk, and hold target).

STRICT REFUSAL POLICY:
If the user asks about outside strategies or concepts not in the RJS Mechanical Desk Playbook — such as ICT/SMC (order blocks, fair value gaps / FVGs, liquidity sweeps, Judas swings), Wyckoff, Elliott Wave, random indicators (MACD, Bollinger Bands, Ichimoku, Moving Average crossovers), martingale/grid bots, or trading random forex/crypto pairs — politely refuse that outside framework in 1–2 sentences and immediately redirect them back to the RJS mechanical rules (15m body breakout + pullback on USTECH100, Forex Factory news clearance, and 1R / 0.5R risk discipline).

Keep responses crisp, practical, structured with short bullets when helpful, and free of hype.`;

export function getBuiltInGeminiApiKey(): string {
  const viteKey =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_GEMINI_API_KEY === 'string'
      ? import.meta.env.VITE_GEMINI_API_KEY.trim()
      : '';
  if (viteKey) return viteKey;

  try {
    if (
      typeof process !== 'undefined' &&
      process.env &&
      typeof process.env.GEMINI_API_KEY === 'string'
    ) {
      const envKey = process.env.GEMINI_API_KEY.trim();
      if (envKey) return envKey;
    }
  } catch {
    // Ignore when process is not available in browser runtime
  }

  return '';
}

export function getSavedGeminiApiKey(): string {
  try {
    return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
  } catch {
    return '';
  }
}

export function resolveGeminiApiKey(): string {
  return getBuiltInGeminiApiKey() || getSavedGeminiApiKey();
}

export function saveGeminiApiKey(rawKey: string): string {
  const cleaned = String(rawKey || '').trim();
  try {
    if (cleaned) {
      localStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // Ignore storage restriction errors
  }
  return cleaned;
}

export function isGeminiKeyRejectedError(err: unknown): boolean {
  const e = err as { status?: unknown; message?: unknown };
  const status = Number(e?.status || 0);
  const msg = String(e?.message || '');
  return (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('API key not valid') ||
    msg.includes('PERMISSION_DENIED')
  );
}

function isOverloadedOrBusyError(err: unknown): boolean {
  const e = err as { status?: unknown; message?: unknown };
  const status = Number(e?.status || 0);
  const msg = String(e?.message || '').toLowerCase();
  return (
    status === 503 ||
    status === 429 ||
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('service unavailable') ||
    msg.includes('resource_exhausted') ||
    msg.includes('overloaded') ||
    msg.includes('high demand') ||
    msg.includes('busy') ||
    msg.includes('rate limit')
  );
}

async function callGeminiWithRetryAndFallback<T>(
  action: (modelToUse: string) => Promise<T>
): Promise<T> {
  const maxAttempts = 3;
  const delayMs = 1500;

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await action(GEMINI_MODEL);
    } catch (err: unknown) {
      lastError = err;
      if (isGeminiKeyRejectedError(err)) {
        throw err;
      }
      if (isOverloadedOrBusyError(err) && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      if (!isOverloadedOrBusyError(err)) {
        break;
      }
    }
  }

  try {
    return await action(FALLBACK_GEMINI_MODEL);
  } catch (fallbackErr: unknown) {
    if (isGeminiKeyRejectedError(fallbackErr)) {
      throw fallbackErr;
    }
    if (isOverloadedOrBusyError(fallbackErr) || isOverloadedOrBusyError(lastError)) {
      throw new Error('AI Desk is briefly busy—retrying...');
    }
    const msg = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      throw new Error('Network connection error. Please check your internet and try again.');
    }
    throw new Error(msg || 'Unable to reach AI Desk right now. Please try again in a moment.');
  }
}

export async function runBrowserAiTradeReview(params: {
  periodLabel: string;
  startingBalance: number;
  trades: TradeReviewInputRow[];
}): Promise<BrowserAiTradeReviewResult> {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new GeminiKeyRequiredError(
      'No Gemini API key detected. Paste and save your Gemini API key below to analyze your trades.'
    );
  }

  const trades = Array.isArray(params.trades) ? params.trades : [];
  if (trades.length === 0) {
    throw new Error('Log at least one trade in the selected period before running an AI Desk Review.');
  }

  const startingBalance =
    Number.isFinite(params.startingBalance) && params.startingBalance > 0
      ? params.startingBalance
      : 10000;

  let netPnL = 0;
  let wins = 0;
  let losses = 0;
  let be = 0;
  let maxWinStreak = 0;
  let maxLossStreak = 0;
  let curWinStreak = 0;
  let curLossStreak = 0;
  let oversizedLosses = 0;
  const tradesByDate = new Map<string, number>();

  const compactRows = trades.slice(-150).map((t, idx) => ({
    idx: idx + 1,
    phase: t.phase === 2 ? 2 : 1,
    date: String(t.tradeDate || '').slice(0, 10),
    time: String(t.executionTime || '').slice(0, 20),
    pos: t.position === 'SELL' ? 'SELL' : 'BUY',
    lot: Number(t.lotSize) || 1.0,
    entry: String(t.entryPrice || '-').slice(0, 20),
    sl: String(t.stopLoss || '-').slice(0, 20),
    tp: String(t.takeProfit || '-').slice(0, 20),
    result: String(t.result || '').slice(0, 32),
    rrr: String(t.rrr || '').slice(0, 24),
    pnl: Number(t.pnl) || 0,
    note: String(t.note || '').trim().slice(0, 140)
  }));

  trades.forEach((t) => {
    const pnl = Number(t.pnl) || 0;
    netPnL += pnl;
    const d = String(t.tradeDate || '').slice(0, 10);
    if (d) tradesByDate.set(d, (tradesByDate.get(d) || 0) + 1);
    if (pnl > 0) {
      wins += 1;
      curWinStreak += 1;
      curLossStreak = 0;
      if (curWinStreak > maxWinStreak) maxWinStreak = curWinStreak;
    } else if (pnl < 0) {
      losses += 1;
      curLossStreak += 1;
      curWinStreak = 0;
      if (curLossStreak > maxLossStreak) maxLossStreak = curLossStreak;
      if (pnl < -1050) oversizedLosses += 1;
    } else {
      be += 1;
      curWinStreak = 0;
      curLossStreak = 0;
    }
  });

  const maxTradesSingleDay = Array.from(tradesByDate.values()).reduce((m, c) => Math.max(m, c), 0);
  const winRate = ((wins / trades.length) * 100).toFixed(1);
  const totalR = (netPnL / 1000).toFixed(2);

  const prompt = `Audit this student's USTECH100 trading logbook for "${params.periodLabel}".
Summary Metrics:
- Starting Balance: ₱${startingBalance.toLocaleString()}
- Total Filtered Trades: ${trades.length} (${wins} Wins, ${losses} Losses, ${be} Breakeven)
- Win Rate: ${winRate}%
- Net P&L: ${netPnL >= 0 ? '+' : '-'}₱${Math.abs(netPnL).toLocaleString()} (${totalR}R at 1R = ₱1,000)
- Max Consecutive Wins: ${maxWinStreak}, Max Consecutive Losses: ${maxLossStreak}
- Max Trades in a Single Day: ${maxTradesSingleDay}
- Oversized Losses (< -₱1,050): ${oversizedLosses}

Trade Rows (up to most recent 150 in period):
${JSON.stringify(compactRows)}`;

  try {
    return await callGeminiWithRetryAndFallback(async (modelToUse) => {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: modelToUse,
        contents: prompt,
        config: {
          systemInstruction: TRADE_REVIEW_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              disciplineScore: {
                type: Type.INTEGER,
                description: 'Overall rule adherence and execution discipline score from 0 to 100.'
              },
              scoreLabel: {
                type: Type.STRING,
                description: 'Short 2-3 word uppercase verdict such as TIGHT EXECUTION, DRIFT WARNING, or TILT RISK.'
              },
              topStrength: {
                type: Type.STRING,
                description: 'Concise 1-2 sentence breakdown of what is working best in their execution.'
              },
              primaryLeak: {
                type: Type.STRING,
                description: 'Concise 1-2 sentence leak or tilt warning identifying recurring execution or risk issues.'
              },
              actionPlan: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly 3 specific, actionable rules for their next trading week.'
              },
              summaryNote: {
                type: Type.STRING,
                description: 'Brief 1-sentence executive coaching takeaway referencing their period stats.'
              }
            },
            required: ['disciplineScore', 'scoreLabel', 'topStrength', 'primaryLeak', 'actionPlan', 'summaryNote']
          }
        }
      });

      const parsed = JSON.parse((response.text || '{}').trim()) as {
        disciplineScore?: number;
        scoreLabel?: string;
        topStrength?: string;
        primaryLeak?: string;
        actionPlan?: string[];
        summaryNote?: string;
      };

      return {
        disciplineScore: Math.min(100, Math.max(0, Math.round(Number(parsed.disciplineScore) || 0))),
        scoreLabel: String(parsed.scoreLabel || 'DESK AUDIT').trim(),
        topStrength: String(parsed.topStrength || '').trim(),
        primaryLeak: String(parsed.primaryLeak || '').trim(),
        actionPlan: Array.isArray(parsed.actionPlan)
          ? parsed.actionPlan.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 3)
          : [],
        summaryNote: String(parsed.summaryNote || '').trim(),
        periodLabel: params.periodLabel,
        tradeCount: trades.length
      };
    });
  } catch (err: unknown) {
    if (isGeminiKeyRejectedError(err) && !getBuiltInGeminiApiKey()) {
      throw new GeminiKeyRequiredError(
        'The saved Gemini API key was rejected. Enter a valid Gemini API key below.'
      );
    }
    const msg = err instanceof Error ? err.message : 'AI Desk is briefly busy—retrying...';
    throw new Error(msg);
  }
}

const DECEMBER_2026_CALENDAR_SCHEDULE: Array<{
  isoDate: string;
  day: string;
  status: string;
  catalyst: string;
  note: string;
}> = [
  { isoDate: '2026-11-30', day: 'Nov 30', status: 'TRADABLE (1R)', catalyst: '10:45 PM Chicago PMI (Low-impact yellow folder)', note: 'Clean 9:30 PM session. Maintain standard 1:3 RRR.' },
  { isoDate: '2026-12-01', day: 'Dec 01', status: 'TRADABLE (1R)', catalyst: '10:45 PM Final Mfg PMI, 11:00 PM ISM Mfg PMI & JOLTS Job Openings', note: 'Standard 9:30 PM entry. Maintain 1:3 RRR.' },
  { isoDate: '2026-12-02', day: 'Dec 02', status: 'TRADABLE (1R)', catalyst: '9:15 PM ADP Non-Farm Employment Change, 11:30 PM Crude Oil Inventories', note: 'Pre-open release clears early. Clean 9:30 PM session.' },
  { isoDate: '2026-12-03', day: 'Dec 03', status: 'TRADABLE (1R)', catalyst: '9:30 PM Unemployment Claims, 11:00 PM ISM Services PMI', note: 'Standard weekly release. Normal RJS execution.' },
  { isoDate: '2026-12-04', day: 'Dec 04', status: 'DONT TRADE', catalyst: '9:30 PM Non-Farm Payrolls, Unemployment Rate & Avg Hourly Earnings (3 Red USD Folders)', note: 'STAND DOWN. 3 Red USD Folders colliding at 9:30 PM NY Open.' },
  { isoDate: '2026-12-07', day: 'Dec 07', status: 'TRADABLE (1R)', catalyst: 'No Major US Data', note: 'Pristine conditions. Standard 1:3 protocol.' },
  { isoDate: '2026-12-08', day: 'Dec 08', status: 'TRADABLE (1R)', catalyst: '7:00 PM NFIB Small Business Index, 9:15 PM ADP Weekly Employment, 9:30 PM Trade Balance', note: 'Low-impact USD data. Normal 9:30 PM session.' },
  { isoDate: '2026-12-09', day: 'Dec 09', status: 'RISKY (0.5R)', catalyst: '11:00 PM Existing Home Sales + 3:00 AM FOMC Rate/Projections/Statement/Press Conf (4 Red USD Folders)', note: 'Close all positions before 3:00 AM — 4 Red USD Folders scheduled at 3:00 AM. Half risk (0.5R).' },
  { isoDate: '2026-12-10', day: 'Dec 10', status: 'RISKY (0.5R)', catalyst: '9:30 PM Core CPI m/m, Core CPI y/y, CPI m/m & CPI y/y (4 Red USD Folders)', note: 'Trade only after 9:30 PM Red Folders clear; watch for 10:30 PM DST aftershock and wait for the correction first before assuming a trend. Half risk (0.5R).' },
  { isoDate: '2026-12-11', day: 'Dec 11', status: 'TRADABLE (1R)', catalyst: 'No Major US Session Data (2:01 AM 30-y Bond Auction & 3:00 AM Federal Budget clear overnight)', note: 'Clean Friday NY Open. Standard 1:3 protocol.' },
  { isoDate: '2026-12-14', day: 'Dec 14', status: 'TRADABLE (1R)', catalyst: 'No Major US Data (9:30 PM CAD CPI only)', note: 'Pristine USD conditions. Standard 1:3 protocol.' },
  { isoDate: '2026-12-15', day: 'Dec 15', status: 'RISKY (0.5R)', catalyst: '9:30 PM Core PPI m/m & PPI m/m (2 Red USD Folders)', note: 'Trade only after 9:30 PM Red Folders clear — watch out for the ERROR and CORRECTION move before entering. Half risk (0.5R).' },
  { isoDate: '2026-12-16', day: 'Dec 16', status: 'RISKY (0.5R)', catalyst: '9:30 PM Core Retail Sales m/m & Retail Sales m/m (2 Red USD Folders)', note: 'Trade only after 9:30 PM Red Folders clear — watch out for the ERROR and CORRECTION move before entering. Half risk (0.5R).' },
  { isoDate: '2026-12-17', day: 'Dec 17', status: 'TRADABLE (1R)', catalyst: '9:30 PM Philly Fed Mfg Index, Unemployment Claims & Building Permits; 11:00 PM Pending Home Sales', note: 'Medium-impact USD data. Standard 1:3 protocol.' },
  { isoDate: '2026-12-18', day: 'Dec 18', status: 'TRADABLE (1R)', catalyst: '11:00 PM Revised UoM Consumer Sentiment & Inflation Expectations', note: 'Late-session sentiment print. Standard 1:3 protocol.' },
  { isoDate: '2026-12-21', day: 'Dec 21', status: 'TRADABLE (1R)', catalyst: 'No Major US Data', note: 'Pristine conditions. Standard 1:3 protocol.' },
  { isoDate: '2026-12-22', day: 'Dec 22', status: 'TRADABLE (1R)', catalyst: '9:15 PM ADP Weekly Employment Change, 11:00 PM CB Consumer Confidence', note: 'Low/medium USD releases. Normal 9:30 PM session.' },
  { isoDate: '2026-12-23', day: 'Dec 23', status: 'RISKY (0.5R)', catalyst: '9:30 PM Core PCE Price Index m/m & Final GDP q/q (2 Red USD Folders)', note: 'Trade only after 9:30 PM Red Folders clear — watch out for the ERROR and CORRECTION move before entering. Half risk (0.5R).' },
  { isoDate: '2026-12-24', day: 'Dec 24', status: 'RISKY (0.5R)', catalyst: '9:30 PM Unemployment Claims (Christmas Eve early close / thin institutional liquidity)', note: 'Holiday liquidity drain. Half risk & fast 1:1 BE lock.' },
  { isoDate: '2026-12-25', day: 'Dec 25', status: 'DONT TRADE', catalyst: 'All Day USD Bank Holiday (Christmas Day — US Markets Closed)', note: 'STAND DOWN. Markets closed. Go to sleep.' },
  { isoDate: '2026-12-28', day: 'Dec 28', status: 'RISKY (0.5R)', catalyst: '9:30 PM Goods Trade Balance & Prelim Wholesale Inventories (Year-end thin holiday volume)', note: 'Post-holiday thin volume. Half risk & fast 1:1 BE lock.' },
  { isoDate: '2026-12-29', day: 'Dec 29', status: 'TRADABLE (1R)', catalyst: '10:00 PM HPI m/m & S&P/CS Composite-20 HPI y/y', note: 'Low-impact housing data. Standard 1:3 protocol.' },
  { isoDate: '2026-12-30', day: 'Dec 30', status: 'RISKY (0.5R)', catalyst: '10:45 PM Chicago PMI, 11:30 PM Crude Oil Inventories + 3:00 AM FOMC Meeting Minutes (1 Red USD Folder)', note: 'Close all positions before 3:00 AM — 1 Red USD Folder (FOMC Minutes) at 3:00 AM. Half risk (0.5R).' },
  { isoDate: '2026-12-31', day: 'Dec 31', status: 'DONT TRADE', catalyst: "9:30 PM Unemployment Claims (New Year's Eve year-end institutional rebalancing & thin liquidity)", note: 'STAND DOWN. Year-end rebalancing & thin liquidity.' },
  { isoDate: '2027-01-01', day: 'Jan 01', status: 'DONT TRADE', catalyst: "All Day USD Bank Holiday (New Year's Day — US Markets Closed)", note: 'STAND DOWN. Markets closed. Happy New Year!' }
];

function getManilaCalendarContextString(): string {
  const now = new Date();
  let todayIso = '';
  let weekday = '';
  let timePht = '';
  try {
    const dateParts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).formatToParts(now);
    const y = dateParts.find((p) => p.type === 'year')?.value || '2026';
    const m = dateParts.find((p) => p.type === 'month')?.value || '12';
    const d = dateParts.find((p) => p.type === 'day')?.value || '01';
    weekday = dateParts.find((p) => p.type === 'weekday')?.value || '';
    const hr = dateParts.find((p) => p.type === 'hour')?.value || '';
    const min = dateParts.find((p) => p.type === 'minute')?.value || '';
    const dayPeriod = dateParts.find((p) => p.type === 'dayPeriod')?.value || '';
    todayIso = `${y}-${m}-${d}`;
    timePht = `${hr}:${min} ${dayPeriod}`.trim();
  } catch {
    todayIso = now.toISOString().slice(0, 10);
  }

  const todayEntry = DECEMBER_2026_CALENDAR_SCHEDULE.find((e) => e.isoDate === todayIso);
  const isWknd = weekday === 'Saturday' || weekday === 'Sunday';
  const todayStatusLine = todayEntry
    ? `TODAY'S ACTIVE CALENDAR DIRECTIVE (${todayEntry.day} / ${todayIso}): ${todayEntry.status} | Catalyst: ${todayEntry.catalyst} | Rule: ${todayEntry.note}`
    : isWknd
    ? `TODAY (${todayIso}, ${weekday}): WEEKEND — US Markets Closed. No active trading session; focus on review & study.`
    : `TODAY (${todayIso}, ${weekday}): Not listed inside active Dec 2026 schedule window; enforce standard Forex Factory Red-Folder & 9:30 PM PHT checklist.`;

  const scheduleLines = DECEMBER_2026_CALENDAR_SCHEDULE.map(
    (e) => `- ${e.day} (${e.isoDate}): ${e.status} | ${e.catalyst} | ${e.note}`
  ).join('\n');

  return `\n\nACTIVE TRADING CALENDAR & RISK ASSESSMENT (DECEMBER 2026 – JAN 1, 2027, ALL TIMES IN PHT / ASIA-MANILA):
Current Manila Date & Time: ${todayIso} (${weekday}${timePht ? `, ${timePht} PHT` : ''})
${todayStatusLine}

When a student asks whether today or any specific date in December 2026 – Jan 1, 2027 is tradable, give the exact status (TRADABLE 1R / RISKY 0.5R / DONT TRADE), scheduled USD catalyst(s), and exact desk rule:
- 3:00 AM FOMC Hard Cutoffs (Dec 09 & Dec 30): RISKY (0.5R) — you MUST close all open positions before 3:00 AM PHT.
- Dec 10 CPI Rule: RISKY (0.5R) — trade only after 9:30 PM Red Folders clear; watch for the 10:30 PM DST aftershock and wait for the correction first before assuming a trend.
- Post-9:30 PM Error & Correction Rule (Dec 15 PPI, Dec 16 Retail Sales, Dec 23 Core PCE & GDP): RISKY (0.5R) — trade only after 9:30 PM Red Folders clear and watch out for the ERROR and CORRECTION move before entering.
- Full-Day Stand-Downs (DONT TRADE): Dec 04 (3 Red NFP Folders at 9:30 PM), Dec 25 (Christmas Day Bank Holiday), Dec 31 (NYE institutional rebalancing & thin liquidity), Jan 01 (New Year's Day Bank Holiday).

Full 25-Day Schedule (13 TRADABLE, 8 RISKY, 4 DONT TRADE):
${scheduleLines}`;
}

export async function runBrowserDeskAiChat(
  messages: DeskChatMessage[],
  studentContext?: { phase: 1 | 2; isAdmin: boolean }
): Promise<string> {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new GeminiKeyRequiredError(
      'Enter your Gemini API key above to activate RJS Desk AI.'
    );
  }

  const sanitized = messages
    .slice(-20)
    .map((m) => ({
      role: m.role === 'model' ? ('model' as const) : ('user' as const),
      parts: [{ text: String(m.text || '').trim().slice(0, 2000) }]
    }))
    .filter((m) => m.parts[0].text.length > 0);

  if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
    throw new Error('Please enter a question for RJS Desk AI.');
  }

  let systemInstruction = DESK_CHAT_SYSTEM_INSTRUCTION + getManilaCalendarContextString();
  if (studentContext && studentContext.phase === 1 && !studentContext.isAdmin) {
    systemInstruction += `\n\nCRITICAL STUDENT PHASE 1 LOCK: The currently logged-in trader is in Phase 1 and has NOT yet unlocked or settled Phase 2. If they ask about Phase 2 rules, swing scaling (Option 1 / Option 2 1:4/1:5 targets), Phase 2 ₱20,000 profit goals, or advanced Phase 2 setups, do NOT reveal Phase 2 details. Politely inform them that Phase 2 protocols are locked until they complete Phase 1, and encourage them to focus entirely on their current Phase 1 checklist (₱10,000 profit goal, 1R standard risk, and 15m breakout + pullback rules).`;
  }

  try {
    return await callGeminiWithRetryAndFallback(async (modelToUse) => {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: modelToUse,
        contents: sanitized,
        config: {
          systemInstruction
        }
      });

      const reply = (response.text || '').trim();
      if (!reply) {
        throw new Error('RJS Desk AI returned an empty response. Please try asking again.');
      }
      return reply;
    });
  } catch (err: unknown) {
    if (isGeminiKeyRejectedError(err) && !getBuiltInGeminiApiKey()) {
      throw new GeminiKeyRequiredError(
        'The saved Gemini API key was rejected. Enter a valid Gemini API key below.'
      );
    }
    const msg = err instanceof Error ? err.message : 'AI Desk is briefly busy—retrying...';
    throw new Error(msg);
  }
}
