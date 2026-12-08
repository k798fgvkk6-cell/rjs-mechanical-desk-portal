import React from 'react';
import { ChartDiagramId } from '../data/lessonModulesData';

interface Candle {
  x: number;
  o: number;
  h: number;
  l: number;
  c: number;
  bull?: boolean;
}

interface TradingViewSvgChartProps {
  diagramId: ChartDiagramId;
  compact?: boolean;
  className?: string;
}

const renderCandles = (candles: Candle[], w = 10) =>
  candles.map((d, idx) => {
    const isBull = d.bull !== undefined ? d.bull : d.c <= d.o;
    const color = isBull ? '#10b981' : '#f43f5e';
    const top = Math.min(d.o, d.c);
    const height = Math.max(3, Math.abs(d.c - d.o));
    return (
      <g key={idx}>
        <line x1={d.x} y1={d.h} x2={d.x} y2={d.l} stroke={color} strokeWidth={1.6} />
        <rect
          x={d.x - w / 2}
          y={top}
          width={w}
          height={height}
          rx={1.2}
          fill={color}
        />
      </g>
    );
  });

const BaseGrid: React.FC<{
  ticker?: string;
  priceLabels?: { y: number; text: string; highlight?: string }[];
  timeLabels?: { x: number; text: string }[];
  children: React.ReactNode;
}> = ({
  ticker = 'USTECH100 · 15m',
  priceLabels = [],
  timeLabels = [],
  children
}) => (
  <svg
    viewBox="0 0 640 340"
    className="w-full h-auto block select-none"
    role="img"
    aria-label={ticker}
  >
    <rect x="0" y="0" width="640" height="340" fill="#0b0f19" />
    {/* Subtle TradingView grid */}
    {[56, 112, 168, 224, 280].map((y) => (
      <line key={`hy-${y}`} x1="16" y1={y} x2="564" y2={y} stroke="#162033" strokeWidth="1" />
    ))}
    {[110, 220, 330, 440, 550].map((x) => (
      <line key={`vx-${x}`} x1={x} y1="24" x2={x} y2="306" stroke="#162033" strokeWidth="1" />
    ))}
    {/* Price axis & bottom axis borders */}
    <line x1="564" y1="16" x2="564" y2="308" stroke="#1e293b" strokeWidth="1" />
    <line x1="16" y1="308" x2="564" y2="308" stroke="#1e293b" strokeWidth="1" />

    {/* Ticker header */}
    <text
      x="24"
      y="30"
      fill="#94a3b8"
      fontSize="11"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      fontWeight="700"
    >
      {ticker}
    </text>

    {children}

    {/* Price ladder */}
    {priceLabels.map((p, idx) => (
      <g key={`pl-${idx}`}>
        {p.highlight && (
          <rect
            x="567"
            y={p.y - 9}
            width="67"
            height="17"
            rx="3"
            fill={p.highlight}
          />
        )}
        <text
          x="571"
          y={p.y + 3}
          fill={p.highlight ? '#0b0f19' : '#64748b'}
          fontSize="10"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontWeight={p.highlight ? '700' : '500'}
        >
          {p.text}
        </text>
      </g>
    ))}

    {/* Time axis */}
    {timeLabels.map((t, idx) => (
      <text
        key={`tl-${idx}`}
        x={t.x}
        y="325"
        textAnchor="middle"
        fill="#64748b"
        fontSize="10"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {t.text}
      </text>
    ))}
  </svg>
);

export const TradingViewSvgChart: React.FC<TradingViewSvgChartProps> = ({
  diagramId,
  compact = false,
  className = ''
}) => {
  const renderScene = () => {
    switch (diagramId) {
      // =====================================================================
      // MODULE 01 TEACHING DIAGRAM: USTECH100 1-Trade-A-Day Edge
      // =====================================================================
      case 'mod1_ustech_one_trade':
        return (
          <BaseGrid
            ticker="USTECH100 · 15m · 9:30 PM NY CASH OPEN"
            priceLabels={[
              { y: 60, text: '26,610.0', highlight: '#10b981' },
              { y: 120, text: '26,555.0' },
              { y: 196, text: '26,485.0', highlight: '#38bdf8' },
              { y: 248, text: '26,435.0', highlight: '#f43f5e' }
            ]}
            timeLabels={[
              { x: 95, text: '20:30' },
              { x: 215, text: '21:30' },
              { x: 345, text: '22:15' },
              { x: 475, text: '23:00' }
            ]}
          >
            {/* TP & SL Zones */}
            <rect x="260" y="60" width="240" height="136" fill="rgba(16,185,129,0.10)" />
            <rect x="260" y="196" width="240" height="52" fill="rgba(244,63,94,0.10)" />
            <line x1="260" y1="60" x2="564" y2="60" stroke="#10b981" strokeDasharray="4 4" strokeWidth="1.3" />
            <line x1="260" y1="196" x2="564" y2="196" stroke="#38bdf8" strokeDasharray="3 3" strokeWidth="1.2" />
            <line x1="260" y1="248" x2="564" y2="248" stroke="#f43f5e" strokeDasharray="4 4" strokeWidth="1.3" />
            {/* Pre-open vertical divider */}
            <line x1="205" y1="42" x2="205" y2="306" stroke="#475569" strokeDasharray="3 4" strokeWidth="1.2" />
            <text x="210" y="48" fill="#94a3b8" fontSize="9.5" fontFamily="ui-monospace, monospace">
              9:30 PM NY OPEN
            </text>
            {/* Descending trendline broken cleanly */}
            <line x1="65" y1="120" x2="310" y2="215" stroke="#94a3b8" strokeWidth="1.8" />
            {renderCandles([
              { x: 70, o: 145, h: 122, l: 162, c: 158 },
              { x: 95, o: 158, h: 132, l: 174, c: 170 },
              { x: 120, o: 170, h: 142, l: 185, c: 160 },
              { x: 145, o: 160, h: 152, l: 196, c: 190 },
              { x: 170, o: 190, h: 164, l: 205, c: 200 },
              { x: 195, o: 200, h: 175, l: 218, c: 212 },
              { x: 222, o: 210, h: 156, l: 215, c: 164 },
              { x: 248, o: 168, h: 164, l: 196, c: 192 },
              { x: 274, o: 190, h: 148, l: 196, c: 152 },
              { x: 300, o: 152, h: 120, l: 158, c: 125 },
              { x: 326, o: 125, h: 98, l: 132, c: 104 },
              { x: 352, o: 104, h: 80, l: 112, c: 84 },
              { x: 378, o: 84, h: 55, l: 92, c: 62 }
            ])}
            <circle cx="254" cy="195" r="7" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <rect x="285" y="42" width="195" height="20" rx="4" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
            <text x="382" y="55" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="ui-monospace, monospace" fontWeight="700">
              1:3 TP HIT · DESK LOCKED (1/1)
            </text>
            <text x="266" y="210" fill="#7dd3fc" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              SINGLE ENTRY (1R)
            </text>
            <text x="266" y="264" fill="#fda4af" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              STOP LOSS PROTECTED
            </text>
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 02 TEACHING DIAGRAM: USTECH 15m 2-Line Converging Wedge
      // =====================================================================
      case 'mod2_wedge_breakout':
        return (
          <BaseGrid
            ticker="USTECH100 · 15m · CONVERGING WEDGE + FULL-BODY BREAKOUT + TOUCH PULLBACK"
            priceLabels={[
              { y: 65, text: '26,640.0', highlight: '#10b981' },
              { y: 154, text: '26,535.0', highlight: '#38bdf8' },
              { y: 225, text: '26,460.0' },
              { y: 276, text: '26,405.0' }
            ]}
            timeLabels={[
              { x: 100, text: '19:45' },
              { x: 225, text: '20:45' },
              { x: 350, text: '21:30' },
              { x: 475, text: '22:15' }
            ]}
          >
            {/* 2-line converging wedge */}
            <line x1="50" y1="88" x2="430" y2="210" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="65" y1="274" x2="430" y2="210" stroke="#94a3b8" strokeWidth="1.8" />
            {/* Touchpoints inside wedge */}
            {renderCandles([
              { x: 75, o: 140, h: 96, l: 175, c: 168 },
              { x: 105, o: 168, h: 162, l: 266, c: 252 },
              { x: 135, o: 252, h: 118, l: 256, c: 128 },
              { x: 165, o: 128, h: 124, l: 210, c: 198 },
              { x: 195, o: 198, h: 192, l: 250, c: 238 },
              { x: 225, o: 238, h: 146, l: 242, c: 154 },
              { x: 255, o: 154, h: 150, l: 218, c: 210 },
              { x: 285, o: 210, h: 172, l: 234, c: 184 },
              // Full bullish 15m body close cleanly outside upper descending line
              { x: 318, o: 164, h: 112, l: 170, c: 118 },
              // Touch-only pullback candle (wick touches descending line without closing inside)
              { x: 348, o: 122, h: 118, l: 184, c: 152 },
              // Bullish continuation
              { x: 378, o: 150, h: 92, l: 155, c: 98 },
              { x: 408, o: 98, h: 60, l: 104, c: 68 }
            ])}
            {/* Highlight circles for clean touchpoints */}
            <circle cx="75" cy="96" r="5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            <circle cx="135" cy="116" r="5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            <circle cx="225" cy="145" r="5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            <circle cx="105" cy="267" r="5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            <circle cx="195" cy="251" r="5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            {/* Breakout & pullback labels */}
            <circle cx="348" cy="184" r="8" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <rect x="232" y="68" width="160" height="19" rx="3" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
            <text x="312" y="81" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              FULL 15m BODY OUTSIDE
            </text>
            <text x="366" y="198" fill="#7dd3fc" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              TOUCH-ONLY PULLBACK
            </text>
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 03 TEACHING & Q1 DIAGNOSTIC: Session Low Respected 26,379.80
      // =====================================================================
      case 'mod3_session_low_respected':
      case 'mod3_q1_session_low_diag': {
        const isTeaching = diagramId === 'mod3_session_low_respected';
        return (
          <BaseGrid
            ticker="USTECH100 · 15m · HORIZONTAL SESSION LOW (26,379.80)"
            priceLabels={[
              { y: 74, text: '26,599.50', highlight: isTeaching ? '#10b981' : undefined },
              { y: 145, text: '26,500.00' },
              { y: 205, text: '26,440.00' },
              { y: 256, text: '26,379.80', highlight: '#38bdf8' }
            ]}
            timeLabels={[
              { x: 90, text: '18:00' },
              { x: 215, text: '19:30' },
              { x: 345, text: '21:00' },
              { x: 475, text: '22:00' }
            ]}
          >
            {/* Horizontal Session Low line */}
            <line x1="28" y1="256" x2="564" y2="256" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" />
            <rect x="34" y="262" width="188" height="17" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
            <text x="42" y="274" fill="#7dd3fc" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              SESSION LOW · 26,379.80
            </text>

            {/* Target top reference */}
            {isTeaching && (
              <line x1="395" y1="74" x2="564" y2="74" stroke="#10b981" strokeDasharray="3 3" strokeWidth="1.3" />
            )}

            {renderCandles([
              { x: 75, o: 170, h: 158, l: 218, c: 210 },
              // Test 1
              { x: 108, o: 210, h: 205, l: 255, c: 234 },
              { x: 140, o: 234, h: 190, l: 240, c: 196 },
              { x: 172, o: 196, h: 185, l: 224, c: 218 },
              // Test 2
              { x: 204, o: 218, h: 212, l: 256, c: 238 },
              { x: 236, o: 238, h: 198, l: 244, c: 206 },
              // Test 3
              { x: 268, o: 206, h: 200, l: 254, c: 236 },
              { x: 300, o: 236, h: 212, l: 242, c: 220 },
              // Test 4
              { x: 332, o: 220, h: 216, l: 255, c: 232 },
              // Clean rotation toward 26,599.50
              { x: 368, o: 232, h: 176, l: 236, c: 180 },
              { x: 400, o: 180, h: 138, l: 184, c: 144 },
              { x: 432, o: 144, h: 102, l: 148, c: 108 },
              { x: 464, o: 108, h: 72, l: 112, c: 76 }
            ])}

            {/* Retest circles */}
            {[108, 204, 268, 332].map((cx, i) => (
              <circle key={i} cx={cx} cy={255} r="6.5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            ))}
            {isTeaching && (
              <text x="415" y="64" fill="#6ee7b7" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
                ROTATION TO 26,599.50
              </text>
            )}
          </BaseGrid>
        );
      }

      // =====================================================================
      // MODULE 03 Q2 DIAGNOSTIC: Horizontal Session High Rejected Twice
      // =====================================================================
      case 'mod3_q2_session_high_diag':
        return (
          <BaseGrid
            ticker="USTECH100 · 15m · HORIZONTAL SESSION HIGH BOUNDARY"
            priceLabels={[
              { y: 82, text: '26,645.00', highlight: '#f43f5e' },
              { y: 150, text: '26,580.00' },
              { y: 220, text: '26,515.00' },
              { y: 278, text: '26,460.00' }
            ]}
            timeLabels={[
              { x: 100, text: '19:00' },
              { x: 230, text: '20:15' },
              { x: 360, text: '21:30' },
              { x: 490, text: '22:30' }
            ]}
          >
            <line x1="28" y1="82" x2="564" y2="82" stroke="#f43f5e" strokeWidth="2" strokeDasharray="5 3" />
            <rect x="34" y="60" width="160" height="17" rx="3" fill="#0f172a" stroke="#f43f5e" strokeWidth="1" />
            <text x="42" y="72" fill="#fda4af" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              SESSION HIGH LINE
            </text>
            {renderCandles([
              { x: 75, o: 218, h: 165, l: 224, c: 172 },
              { x: 110, o: 172, h: 120, l: 176, c: 128 },
              // Rejection 1
              { x: 145, o: 128, h: 83, l: 158, c: 148 },
              { x: 180, o: 148, h: 140, l: 190, c: 182 },
              { x: 215, o: 182, h: 132, l: 188, c: 138 },
              // Rejection 2
              { x: 250, o: 138, h: 84, l: 166, c: 158 },
              { x: 285, o: 158, h: 150, l: 212, c: 204 },
              { x: 320, o: 204, h: 196, l: 245, c: 236 },
              { x: 355, o: 236, h: 220, l: 268, c: 256 }
            ])}
            <circle cx="145" cy="83" r="6.5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            <circle cx="250" cy="84" r="6.5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 04 DIAGRAM A: Fibonacci Respected
      // =====================================================================
      case 'mod4_fib_respected':
        return (
          <BaseGrid
            ticker="USTECH100 · 15m · FIBONACCI RETRACEMENT RESPECTED (0.786 -> 0.382)"
            priceLabels={[
              { y: 74, text: '26,642.13', highlight: '#10b981' },
              { y: 124, text: '26,594.08', highlight: '#38bdf8' },
              { y: 176, text: '26,546.04', highlight: '#f59e0b' },
              { y: 246, text: '26,477.63', highlight: '#94a3b8' }
            ]}
            timeLabels={[
              { x: 95, text: '20:00' },
              { x: 215, text: '21:15' },
              { x: 345, text: '22:00' },
              { x: 475, text: '23:00' }
            ]}
          >
            {/* Shaded Fib bands */}
            <rect x="175" y="74" width="388" height="50" fill="rgba(16,185,129,0.08)" />
            <rect x="175" y="124" width="388" height="52" fill="rgba(56,189,248,0.08)" />
            <rect x="175" y="176" width="388" height="70" fill="rgba(245,158,11,0.07)" />

            {/* Fib Levels */}
            <line x1="175" y1="74" x2="564" y2="74" stroke="#10b981" strokeWidth="1.5" />
            <line x1="175" y1="124" x2="564" y2="124" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="175" y1="176" x2="564" y2="176" stroke="#f59e0b" strokeWidth="1.5" />
            <line x1="175" y1="246" x2="564" y2="246" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.4" />

            {/* Fib labels on left */}
            <text x="182" y="69" fill="#6ee7b7" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              0.382 (26,642.13)
            </text>
            <text x="182" y="119" fill="#7dd3fc" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              0.500 (26,594.08)
            </text>
            <text x="182" y="171" fill="#fcd34d" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              0.618 (26,546.04)
            </text>
            <text x="182" y="241" fill="#cbd5e1" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              0.786 (26,477.63)
            </text>

            {renderCandles([
              // Initial impulse
              { x: 85, o: 274, h: 224, l: 282, c: 232 },
              { x: 115, o: 232, h: 174, l: 238, c: 182 },
              { x: 145, o: 182, h: 108, l: 186, c: 116 },
              { x: 175, o: 116, h: 72, l: 124, c: 82 },
              // Clean tap on 0.382
              { x: 215, o: 82, h: 74, l: 118, c: 108 },
              // Pullback tap on 0.5
              { x: 255, o: 108, h: 102, l: 132, c: 124 },
              // Pullback tap on 0.618 (wick taps cleanly, zero overlap below)
              { x: 295, o: 124, h: 120, l: 176, c: 158 },
              // Bounce back to 0.5 then 0.382
              { x: 335, o: 158, h: 124, l: 162, c: 128 },
              { x: 375, o: 128, h: 98, l: 134, c: 102 },
              { x: 415, o: 102, h: 75, l: 112, c: 78 },
              { x: 455, o: 78, h: 48, l: 84, c: 54 }
            ])}
            {/* Highlight circles on clean Fib taps */}
            <circle cx="295" cy="176" r="8" fill="none" stroke="#000000" strokeWidth="3.5" />
            <circle cx="295" cy="176" r="8" fill="none" stroke="#f59e0b" strokeWidth="1.8" />
            <circle cx="335" cy="126" r="8" fill="none" stroke="#000000" strokeWidth="3.5" />
            <circle cx="335" cy="126" r="8" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
            <circle cx="415" cy="76" r="8" fill="none" stroke="#000000" strokeWidth="3.5" />
            <circle cx="415" cy="76" r="8" fill="none" stroke="#10b981" strokeWidth="1.8" />
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 04 DIAGRAM B: RSI Neutral Zone (52.47 / MA 58.94)
      // =====================================================================
      case 'mod4_rsi_neutral':
        return (
          <BaseGrid
            ticker="USTECH100 · RSI (14) 52.47 · MA 58.94 · NEUTRAL ZONE FILTER"
            priceLabels={[
              { y: 76, text: '70.00', highlight: '#f43f5e' },
              { y: 156, text: '52.47', highlight: '#a855f7' },
              { y: 170, text: '50.00' },
              { y: 262, text: '30.00', highlight: '#10b981' }
            ]}
            timeLabels={[
              { x: 100, text: '19:30' },
              { x: 225, text: '20:30' },
              { x: 350, text: '21:30' },
              { x: 475, text: '22:15' }
            ]}
          >
            {/* Neutral 30-70 band */}
            <rect x="16" y="76" width="548" height="186" fill="rgba(168,85,247,0.06)" />
            {/* 70, 50, 30 dashed lines */}
            <line x1="16" y1="76" x2="564" y2="76" stroke="#f43f5e" strokeDasharray="5 4" strokeWidth="1.4" />
            <line x1="16" y1="170" x2="564" y2="170" stroke="#64748b" strokeDasharray="3 4" strokeWidth="1.2" />
            <line x1="16" y1="262" x2="564" y2="262" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.4" />

            {/* Overbought earlier spike warning zone */}
            <circle cx="155" cy="52" r="14" fill="rgba(244,63,94,0.16)" stroke="#f43f5e" strokeDasharray="3 2" strokeWidth="1.3" />
            <text x="176" y="56" fill="#fda4af" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              EARLIER &gt;70 OVERBOUGHT SPIKE (AVOID CHASING)
            </text>

            {/* Yellow MA line (58.94) */}
            <polyline
              fill="none"
              stroke="#eab308"
              strokeWidth="1.8"
              points="30,130 90,104 155,82 220,106 290,126 365,134 445,140 535,138"
            />
            {/* Purple RSI(14) curve */}
            <polyline
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.6"
              points="30,138 75,112 120,70 155,48 195,88 245,126 300,152 360,164 425,154 485,160 535,156"
            />
            <circle cx="535" cy="156" r="5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />
            <rect x="335" y="182" width="198" height="22" rx="4" fill="#1e1b4b" stroke="#a855f7" strokeWidth="1" />
            <text x="434" y="196" textAnchor="middle" fill="#e9d5ff" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              RSI(14) 52.47 · VALID NEUTRAL ZONE
            </text>
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 02 Q1: 4-IMAGE GRID — "Which is a better trendline breakout?"
      // =====================================================================
      case 'mod2_q1_a': // Wick pokes above, body closes inside
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,560' }, { y: 215, text: '26,440' }]}>
            <line x1="45" y1="90" x2="495" y2="205" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="65" y1="265" x2="495" y2="205" stroke="#94a3b8" strokeWidth="1.6" />
            {renderCandles([
              { x: 95, o: 145, h: 105, l: 215, c: 205 },
              { x: 155, o: 205, h: 122, l: 248, c: 132 },
              { x: 215, o: 132, h: 126, l: 235, c: 222 },
              { x: 275, o: 222, h: 152, l: 228, c: 162 },
              // Wick pokes out above line, body closes inside!
              { x: 345, o: 188, h: 108, l: 196, c: 174 },
              { x: 405, o: 174, h: 168, l: 216, c: 208 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod2_q1_b': // CORRECT: Clean 2-line wedge + full 15m bullish body outside + touch-only retest
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,580' }, { y: 215, text: '26,440' }]}>
            <line x1="45" y1="90" x2="495" y2="205" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="65" y1="265" x2="495" y2="205" stroke="#94a3b8" strokeWidth="1.6" />
            {renderCandles([
              { x: 90, o: 145, h: 104, l: 218, c: 208 },
              { x: 145, o: 208, h: 120, l: 252, c: 132 },
              { x: 200, o: 132, h: 125, l: 236, c: 225 },
              { x: 255, o: 225, h: 148, l: 232, c: 158 },
              // Full 15m bullish body closes cleanly outside upper descending line
              { x: 315, o: 152, h: 98, l: 156, c: 106 },
              // Touch-only pullback
              { x: 375, o: 110, h: 106, l: 174, c: 138 },
              { x: 435, o: 136, h: 72, l: 142, c: 82 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod2_q1_c': // Trendline slices messily through 4 prior candle bodies
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,560' }, { y: 215, text: '26,440' }]}>
            {renderCandles([
              { x: 95, o: 88, h: 72, l: 162, c: 152 },
              { x: 160, o: 152, h: 95, l: 192, c: 112 },
              { x: 225, o: 112, h: 102, l: 208, c: 185 },
              { x: 290, o: 185, h: 120, l: 225, c: 148 },
              { x: 355, o: 148, h: 130, l: 235, c: 210 },
              { x: 420, o: 210, h: 158, l: 245, c: 168 }
            ], 14)}
            {/* Slicing right across candle bodies */}
            <line x1="45" y1="115" x2="500" y2="195" stroke="#f59e0b" strokeWidth="2.4" />
          </BaseGrid>
        );
      case 'mod2_q1_d': // Bounces inside wedge without breaking out
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,560' }, { y: 215, text: '26,440' }]}>
            <line x1="45" y1="90" x2="515" y2="195" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="65" y1="268" x2="515" y2="195" stroke="#94a3b8" strokeWidth="1.6" />
            {renderCandles([
              { x: 95, o: 148, h: 106, l: 224, c: 212 },
              { x: 160, o: 212, h: 124, l: 252, c: 136 },
              { x: 225, o: 136, h: 130, l: 238, c: 228 },
              { x: 290, o: 228, h: 182, l: 232, c: 190 },
              { x: 355, o: 190, h: 170, l: 216, c: 176 }
            ], 14)}
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 02 Q2: 4-IMAGE GRID — "Valid post-breakout pullback?"
      // =====================================================================
      case 'mod2_q2_a': // Next candle closes back inside wedge
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 100, text: '26,570' }, { y: 220, text: '26,450' }]}>
            <line x1="50" y1="110" x2="500" y2="215" stroke="#cbd5e1" strokeWidth="2" />
            {renderCandles([
              { x: 105, o: 160, h: 128, l: 225, c: 214 },
              { x: 175, o: 214, h: 148, l: 225, c: 160 },
              { x: 245, o: 152, h: 102, l: 160, c: 110 },
              // Retest crashes & closes back INSIDE wedge
              { x: 315, o: 114, h: 108, l: 218, c: 208 },
              { x: 385, o: 208, h: 195, l: 248, c: 238 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod2_q2_b': // Shoots straight away with zero retest
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 90, text: '26,620' }, { y: 220, text: '26,450' }]}>
            <line x1="50" y1="120" x2="500" y2="225" stroke="#cbd5e1" strokeWidth="2" />
            {renderCandles([
              { x: 105, o: 175, h: 138, l: 235, c: 220 },
              { x: 175, o: 220, h: 154, l: 230, c: 166 },
              { x: 245, o: 158, h: 105, l: 166, c: 112 },
              { x: 315, o: 112, h: 68, l: 118, c: 76 },
              { x: 385, o: 76, h: 42, l: 82, c: 48 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod2_q2_c': // CORRECT: Whole-body 15m breakout + pullback touching line without going inside
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 90, text: '26,605' }, { y: 210, text: '26,465' }]}>
            <line x1="50" y1="110" x2="500" y2="215" stroke="#cbd5e1" strokeWidth="2" />
            {renderCandles([
              { x: 95, o: 165, h: 124, l: 232, c: 220 },
              { x: 165, o: 220, h: 144, l: 232, c: 164 },
              // Full body outside
              { x: 235, o: 148, h: 98, l: 154, c: 106 },
              // Touch-only pullback candle (low touches trendline ~172, closes cleanly outside ~134)
              { x: 305, o: 108, h: 104, l: 170, c: 134 },
              { x: 375, o: 132, h: 72, l: 138, c: 82 }
            ], 14)}
            <circle cx="305" cy="170" r="8" fill="none" stroke="#38bdf8" strokeWidth="2" />
          </BaseGrid>
        );
      case 'mod2_q2_d': // Wick-only fakeout with sideways chop
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 105, text: '26,540' }, { y: 215, text: '26,440' }]}>
            <line x1="50" y1="110" x2="500" y2="190" stroke="#cbd5e1" strokeWidth="2" />
            {renderCandles([
              { x: 105, o: 170, h: 126, l: 222, c: 205 },
              // Wick fakeout above line
              { x: 175, o: 196, h: 92, l: 204, c: 184 },
              { x: 245, o: 184, h: 168, l: 218, c: 198 },
              { x: 315, o: 198, h: 176, l: 220, c: 188 },
              { x: 385, o: 188, h: 174, l: 218, c: 204 }
            ], 14)}
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 02 Q3: 4-IMAGE GRID — "Touchpoint-After-Touchpoint rule"
      // =====================================================================
      case 'mod2_q3_a': // Line floating in empty space
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,590' }, { y: 215, text: '26,440' }]}>
            <line x1="55" y1="54" x2="495" y2="96" stroke="#f59e0b" strokeWidth="2" />
            {renderCandles([
              { x: 110, o: 160, h: 125, l: 222, c: 210 },
              { x: 185, o: 210, h: 140, l: 235, c: 158 },
              { x: 260, o: 158, h: 146, l: 240, c: 228 },
              { x: 335, o: 228, h: 166, l: 238, c: 178 },
              { x: 410, o: 178, h: 158, l: 244, c: 230 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod2_q3_b': // Cutting through 3 candle bodies
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,560' }, { y: 215, text: '26,440' }]}>
            {renderCandles([
              { x: 110, o: 105, h: 86, l: 195, c: 182 },
              { x: 190, o: 182, h: 112, l: 215, c: 132 },
              { x: 270, o: 132, h: 118, l: 226, c: 205 },
              { x: 350, o: 205, h: 136, l: 232, c: 152 },
              { x: 430, o: 152, h: 138, l: 238, c: 218 }
            ], 14)}
            <line x1="55" y1="138" x2="495" y2="188" stroke="#f43f5e" strokeWidth="2.4" />
          </BaseGrid>
        );
      case 'mod2_q3_c': // CORRECT: Touches swing points cleanly & new line starts from last touchpoint
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,580' }, { y: 215, text: '26,440' }]}>
            {/* First trendline */}
            <line x1="70" y1="90" x2="270" y2="148" stroke="#cbd5e1" strokeWidth="2" />
            {/* Second trendline starts from exact last touchpoint (270, 148) */}
            <line x1="270" y1="148" x2="490" y2="232" stroke="#38bdf8" strokeWidth="2" />
            {renderCandles([
              { x: 85, o: 145, h: 95, l: 215, c: 200 },
              { x: 150, o: 200, h: 115, l: 225, c: 135 },
              { x: 215, o: 135, h: 130, l: 235, c: 220 },
              // Shared last touchpoint at x=270, h=149
              { x: 270, o: 220, h: 149, l: 226, c: 175 },
              { x: 345, o: 175, h: 178, l: 252, c: 242 },
              { x: 410, o: 242, h: 202, l: 262, c: 216 }
            ], 14)}
            <circle cx="85" cy="95" r="5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            <circle cx="270" cy="148" r="6" fill="none" stroke="#10b981" strokeWidth="2" />
            <circle cx="410" cy="201" r="5" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
          </BaseGrid>
        );
      case 'mod2_q3_d': // Outdated line intersecting current candles
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,560' }, { y: 215, text: '26,440' }]}>
            {renderCandles([
              { x: 100, o: 175, h: 142, l: 238, c: 224 },
              { x: 175, o: 224, h: 162, l: 242, c: 180 },
              { x: 250, o: 180, h: 102, l: 192, c: 112 },
              { x: 325, o: 112, h: 86, l: 178, c: 164 },
              { x: 400, o: 164, h: 118, l: 205, c: 126 }
            ], 14)}
            <line x1="60" y1="142" x2="495" y2="142" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth="2" />
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 02 Q4: 4-IMAGE GRID — "Which 15m candle is a Good Breakout?"
      // =====================================================================
      case 'mod2_q4_a': // Wick outside, body inside
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 110, text: '26,550' }, { y: 220, text: '26,440' }]}>
            <line x1="60" y1="140" x2="500" y2="195" stroke="#cbd5e1" strokeWidth="2.2" />
            {renderCandles([
              { x: 130, o: 192, h: 165, l: 242, c: 230 },
              { x: 215, o: 230, h: 178, l: 245, c: 190 },
              // Wick outside, body inside
              { x: 315, o: 210, h: 98, l: 222, c: 182 }
            ], 18)}
          </BaseGrid>
        );
      case 'mod2_q4_b': // CORRECT: Lower wick inside, entire 15m body closed cleanly outside
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 110, text: '26,565' }, { y: 220, text: '26,440' }]}>
            <line x1="60" y1="150" x2="500" y2="205" stroke="#cbd5e1" strokeWidth="2.2" />
            {renderCandles([
              { x: 130, o: 200, h: 174, l: 248, c: 236 },
              { x: 215, o: 236, h: 188, l: 252, c: 198 },
              // Lower wick inside trendline (208), full body from 166 to 104 cleanly outside trendline (~181)
              { x: 315, o: 166, h: 92, l: 212, c: 104 }
            ], 18)}
          </BaseGrid>
        );
      case 'mod2_q4_c': // Body 50% inside / 50% outside
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 110, text: '26,550' }, { y: 220, text: '26,440' }]}>
            <line x1="60" y1="145" x2="500" y2="200" stroke="#cbd5e1" strokeWidth="2.2" />
            {renderCandles([
              { x: 130, o: 200, h: 172, l: 245, c: 234 },
              { x: 215, o: 234, h: 184, l: 250, c: 196 },
              // Body straddling the trendline halfway
              { x: 315, o: 216, h: 130, l: 226, c: 146 }
            ], 18)}
          </BaseGrid>
        );
      case 'mod2_q4_d': // Bearish bounce inside ascending support
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 110, text: '26,540' }, { y: 220, text: '26,430' }]}>
            <line x1="60" y1="245" x2="500" y2="175" stroke="#cbd5e1" strokeWidth="2.2" />
            {renderCandles([
              { x: 130, o: 140, h: 120, l: 218, c: 204 },
              { x: 215, o: 204, h: 152, l: 210, c: 162 },
              // Bearish bounce still above ascending support line
              { x: 315, o: 150, h: 144, l: 196, c: 188 }
            ], 18)}
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 03 Q3: 4-IMAGE GRID — "Scenario 2 (Disrespected Session High)"
      // =====================================================================
      case 'mod3_q3_a': // Two upper wicks tap & drop cleanly
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 95, text: '26,620' }, { y: 215, text: '26,490' }]}>
            <line x1="30" y1="98" x2="520" y2="98" stroke="#f43f5e" strokeDasharray="5 3" strokeWidth="2" />
            {renderCandles([
              { x: 100, o: 200, h: 142, l: 208, c: 148 },
              { x: 175, o: 148, h: 99, l: 172, c: 164 },
              { x: 250, o: 164, h: 142, l: 196, c: 148 },
              { x: 325, o: 148, h: 100, l: 182, c: 174 },
              { x: 400, o: 174, h: 168, l: 238, c: 226 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod3_q3_b': // Stays 80 pts below Session High
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 80, text: '26,620' }, { y: 210, text: '26,490' }]}>
            <line x1="30" y1="80" x2="520" y2="80" stroke="#f43f5e" strokeDasharray="5 3" strokeWidth="2" />
            {renderCandles([
              { x: 100, o: 208, h: 176, l: 234, c: 184 },
              { x: 180, o: 184, h: 170, l: 218, c: 206 },
              { x: 260, o: 206, h: 168, l: 218, c: 178 },
              { x: 340, o: 178, h: 172, l: 224, c: 212 },
              { x: 420, o: 212, h: 184, l: 236, c: 196 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod3_q3_c': // CORRECT: Full 15m bullish breakout candles close decisively above Session High
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 85, text: '26,650' }, { y: 175, text: '26,560' }]}>
            <line x1="30" y1="168" x2="520" y2="168" stroke="#38bdf8" strokeDasharray="5 3" strokeWidth="2" />
            {renderCandles([
              { x: 95, o: 234, h: 192, l: 242, c: 200 },
              { x: 170, o: 200, h: 172, l: 218, c: 186 },
              // Decisive breakout candle closing above Session High
              { x: 245, o: 182, h: 118, l: 188, c: 124 },
              { x: 320, o: 124, h: 82, l: 132, c: 90 },
              { x: 395, o: 90, h: 52, l: 98, c: 58 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod3_q3_d': // Chops below lower Session Low
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 120, text: '26,520' }, { y: 235, text: '26,380' }]}>
            <line x1="30" y1="205" x2="520" y2="205" stroke="#94a3b8" strokeDasharray="5 3" strokeWidth="2" />
            {renderCandles([
              { x: 100, o: 165, h: 152, l: 224, c: 215 },
              { x: 180, o: 215, h: 208, l: 256, c: 242 },
              { x: 260, o: 242, h: 218, l: 262, c: 226 },
              { x: 340, o: 226, h: 220, l: 258, c: 248 },
              { x: 420, o: 248, h: 224, l: 264, c: 234 }
            ], 14)}
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 03 Q4: 4-IMAGE GRID — "Proper SL placement via Respected Session Low"
      // =====================================================================
      case 'mod3_q4_a': // SL inside noisy mid-range candles
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 115, text: 'Entry' }, { y: 245, text: 'Sess Low' }]}>
            <line x1="30" y1="245" x2="520" y2="245" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.8" />
            <line x1="250" y1="175" x2="520" y2="175" stroke="#f43f5e" strokeWidth="2" />
            <text x="415" y="168" fill="#fda4af" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              SL MID-RANGE
            </text>
            {renderCandles([
              { x: 100, o: 188, h: 175, l: 244, c: 225 },
              { x: 175, o: 225, h: 156, l: 244, c: 164 },
              { x: 250, o: 164, h: 120, l: 170, c: 128 },
              { x: 325, o: 128, h: 122, l: 195, c: 182 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod3_q4_b': // No SL defined
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 125, text: 'Entry' }, { y: 245, text: 'Sess Low' }]}>
            <line x1="30" y1="245" x2="520" y2="245" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.8" />
            <line x1="250" y1="145" x2="520" y2="145" stroke="#10b981" strokeWidth="2" />
            <text x="410" y="138" fill="#6ee7b7" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              NO STOP LOSS SET
            </text>
            {renderCandles([
              { x: 100, o: 192, h: 178, l: 244, c: 228 },
              { x: 175, o: 228, h: 162, l: 244, c: 170 },
              { x: 250, o: 170, h: 132, l: 178, c: 140 },
              { x: 325, o: 140, h: 135, l: 196, c: 188 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod3_q4_c': // CORRECT: SL cleanly anchored behind respected Session Low floor
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 82, text: 'TP 1:3' }, { y: 236, text: 'Sess Low' }, { y: 262, text: 'SL' }]}>
            <rect x="250" y="82" width="270" height="86" fill="rgba(16,185,129,0.09)" />
            <rect x="250" y="168" width="270" height="94" fill="rgba(244,63,94,0.09)" />
            <line x1="30" y1="236" x2="520" y2="236" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="2" />
            <line x1="250" y1="262" x2="520" y2="262" stroke="#f43f5e" strokeWidth="2" />
            <text x="365" y="276" fill="#fda4af" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              SL PROTECTED BEHIND SESSION LOW
            </text>
            {renderCandles([
              { x: 100, o: 196, h: 182, l: 236, c: 216 },
              { x: 175, o: 216, h: 168, l: 235, c: 172 },
              { x: 250, o: 172, h: 128, l: 176, c: 134 },
              { x: 325, o: 134, h: 80, l: 140, c: 88 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod3_q4_d': // SL mistakenly placed above upside target
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 74, text: 'SL (ERR)' }, { y: 240, text: 'Sess Low' }]}>
            <line x1="30" y1="240" x2="520" y2="240" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.8" />
            <line x1="250" y1="74" x2="520" y2="74" stroke="#f43f5e" strokeWidth="2" />
            <text x="380" y="66" fill="#fda4af" fontSize="9.5" fontFamily="ui-monospace, monospace" fontWeight="700">
              SL ABOVE TARGET
            </text>
            {renderCandles([
              { x: 100, o: 196, h: 182, l: 240, c: 218 },
              { x: 175, o: 218, h: 162, l: 239, c: 172 },
              { x: 250, o: 172, h: 126, l: 178, c: 134 },
              { x: 325, o: 134, h: 104, l: 142, c: 112 }
            ], 14)}
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 04 Q1: 4-IMAGE GRID — "Market respects Fibonacci retracement"
      // =====================================================================
      case 'mod4_q1_a': // Candles slice repeatedly through 0.382, 0.5, 0.618
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 92, text: '0.382' }, { y: 150, text: '0.500' }, { y: 208, text: '0.618' }]}>
            <line x1="120" y1="92" x2="520" y2="92" stroke="#10b981" strokeWidth="1.5" />
            <line x1="120" y1="150" x2="520" y2="150" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="120" y1="208" x2="520" y2="208" stroke="#f59e0b" strokeWidth="1.5" />
            {renderCandles([
              { x: 90, o: 250, h: 100, l: 258, c: 110 },
              { x: 175, o: 110, h: 72, l: 232, c: 222 },
              { x: 250, o: 222, h: 80, l: 238, c: 88 },
              { x: 325, o: 88, h: 78, l: 245, c: 234 },
              { x: 400, o: 234, h: 98, l: 248, c: 106 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod4_q1_b': // CORRECT: Candles tap 0.618, 0.5, 0.382 cleanly without overlapping
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 92, text: '0.382' }, { y: 150, text: '0.500' }, { y: 208, text: '0.618' }]}>
            <line x1="120" y1="92" x2="520" y2="92" stroke="#10b981" strokeWidth="1.5" />
            <line x1="120" y1="150" x2="520" y2="150" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="120" y1="208" x2="520" y2="208" stroke="#f59e0b" strokeWidth="1.5" />
            {renderCandles([
              { x: 90, o: 262, h: 96, l: 268, c: 104 },
              { x: 165, o: 104, h: 94, l: 150, c: 142 },
              { x: 240, o: 142, h: 136, l: 208, c: 184 },
              { x: 315, o: 184, h: 148, l: 192, c: 152 },
              { x: 390, o: 152, h: 92, l: 158, c: 96 },
              { x: 465, o: 96, h: 52, l: 102, c: 60 }
            ], 14)}
            <circle cx="240" cy="208" r="6" fill="none" stroke="#f59e0b" strokeWidth="1.8" />
            <circle cx="315" cy="150" r="6" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
            <circle cx="390" cy="94" r="6" fill="none" stroke="#10b981" strokeWidth="1.8" />
          </BaseGrid>
        );
      case 'mod4_q1_c': // Fib drawn upside down outside price
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 65, text: '1.000' }, { y: 120, text: '0.618' }, { y: 170, text: '0.382' }]}>
            <line x1="120" y1="65" x2="520" y2="65" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.4" />
            <line x1="120" y1="120" x2="520" y2="120" stroke="#f59e0b" strokeWidth="1.4" />
            <line x1="120" y1="170" x2="520" y2="170" stroke="#10b981" strokeWidth="1.4" />
            {renderCandles([
              { x: 120, o: 278, h: 215, l: 286, c: 224 },
              { x: 205, o: 224, h: 194, l: 245, c: 202 },
              { x: 290, o: 202, h: 190, l: 242, c: 230 },
              { x: 375, o: 230, h: 196, l: 252, c: 206 }
            ], 14)}
          </BaseGrid>
        );
      case 'mod4_q1_d': // News spike crashes vertically through 1.00 anchor
        return (
          <BaseGrid ticker="USTECH100 · 15m" priceLabels={[{ y: 92, text: '0.382' }, { y: 170, text: '0.618' }, { y: 240, text: '1.000' }]}>
            <line x1="120" y1="92" x2="520" y2="92" stroke="#10b981" strokeWidth="1.4" />
            <line x1="120" y1="170" x2="520" y2="170" stroke="#f59e0b" strokeWidth="1.4" />
            <line x1="120" y1="240" x2="520" y2="240" stroke="#f43f5e" strokeWidth="1.6" />
            {renderCandles([
              { x: 100, o: 230, h: 105, l: 238, c: 112 },
              { x: 185, o: 112, h: 98, l: 150, c: 138 },
              { x: 270, o: 138, h: 132, l: 292, c: 282 },
              { x: 355, o: 282, h: 266, l: 298, c: 290 }
            ], 14)}
          </BaseGrid>
        );

      // =====================================================================
      // MODULE 04 Q2, Q3, Q4: RSI 4-IMAGE GRIDS
      // =====================================================================
      case 'mod4_q2_a': // Neutral 52.47
      case 'mod4_q3_c': // Steady 58.94
      case 'mod4_q4_d': // CORRECT Q4: Neutral 52.47 between 30 & 70
        return (
          <BaseGrid
            ticker={diagramId === 'mod4_q3_c' ? 'RSI (14) 58.94' : 'RSI (14) 52.47'}
            priceLabels={[
              { y: 78, text: '70.00', highlight: '#f43f5e' },
              { y: 162, text: diagramId === 'mod4_q3_c' ? '58.94' : '52.47', highlight: '#a855f7' },
              { y: 256, text: '30.00', highlight: '#10b981' }
            ]}
          >
            <rect x="16" y="78" width="548" height="178" fill="rgba(168,85,247,0.06)" />
            <line x1="16" y1="78" x2="564" y2="78" stroke="#f43f5e" strokeDasharray="5 4" strokeWidth="1.5" />
            <line x1="16" y1="168" x2="564" y2="168" stroke="#64748b" strokeDasharray="3 4" strokeWidth="1.2" />
            <line x1="16" y1="256" x2="564" y2="256" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.5" />
            <polyline
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.8"
              points="35,182 115,168 195,152 275,164 360,156 445,162 525,158"
            />
            <circle cx="525" cy="158" r="5" fill="#a855f7" stroke="#fff" strokeWidth="1.5" />
          </BaseGrid>
        );

      case 'mod4_q2_b': // Oversold 24.10
      case 'mod4_q3_b': // CORRECT Q3: Oversold 23.60 below 30.00
      case 'mod4_q4_b': // Oversold 21.90
        return (
          <BaseGrid
            ticker={diagramId === 'mod4_q3_b' ? 'RSI (14) 23.60' : diagramId === 'mod4_q4_b' ? 'RSI (14) 21.90' : 'RSI (14) 24.10'}
            priceLabels={[
              { y: 78, text: '70.00' },
              { y: 168, text: '50.00' },
              { y: 238, text: '30.00', highlight: '#10b981' },
              { y: 282, text: diagramId === 'mod4_q3_b' ? '23.60' : diagramId === 'mod4_q4_b' ? '21.90' : '24.10', highlight: '#a855f7' }
            ]}
          >
            <rect x="16" y="78" width="548" height="160" fill="rgba(168,85,247,0.05)" />
            <line x1="16" y1="78" x2="564" y2="78" stroke="#f43f5e" strokeDasharray="5 4" strokeWidth="1.5" />
            <line x1="16" y1="168" x2="564" y2="168" stroke="#64748b" strokeDasharray="3 4" strokeWidth="1.2" />
            <line x1="16" y1="238" x2="564" y2="238" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.5" />
            <polyline
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.8"
              points="35,148 115,172 195,204 275,232 360,262 445,286 525,282"
            />
            <circle cx="525" cy="282" r="5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
          </BaseGrid>
        );

      case 'mod4_q2_c': // CORRECT Q2: Overbought > 70.00 (74.80)
      case 'mod4_q3_a': // Overbought > 70.00
      case 'mod4_q4_a': // RSI 78.40
      case 'mod4_q4_c': // RSI 82.10 exhausted spike
        return (
          <BaseGrid
            ticker={
              diagramId === 'mod4_q4_c'
                ? 'RSI (14) 82.10'
                : diagramId === 'mod4_q4_a'
                ? 'RSI (14) 78.40'
                : 'RSI (14) 74.80'
            }
            priceLabels={[
              {
                y: 48,
                text: diagramId === 'mod4_q4_c' ? '82.10' : diagramId === 'mod4_q4_a' ? '78.40' : '74.80',
                highlight: '#f43f5e'
              },
              { y: 92, text: '70.00', highlight: '#f43f5e' },
              { y: 175, text: '50.00' },
              { y: 256, text: '30.00' }
            ]}
          >
            <rect x="16" y="92" width="548" height="164" fill="rgba(168,85,247,0.05)" />
            <line x1="16" y1="92" x2="564" y2="92" stroke="#f43f5e" strokeDasharray="5 4" strokeWidth="1.5" />
            <line x1="16" y1="175" x2="564" y2="175" stroke="#64748b" strokeDasharray="3 4" strokeWidth="1.2" />
            <line x1="16" y1="256" x2="564" y2="256" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.5" />
            <polyline
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.8"
              points="35,190 115,172 195,144 275,112 360,78 445,54 525,48"
            />
            <circle cx="525" cy="48" r="5" fill="#f43f5e" stroke="#fff" strokeWidth="1.5" />
          </BaseGrid>
        );

      case 'mod4_q2_d': // Flat at 48.20
      case 'mod4_q3_d': // Crossing 50.00 upward cleanly
        return (
          <BaseGrid
            ticker={diagramId === 'mod4_q3_d' ? 'RSI (14) 51.40' : 'RSI (14) 48.20'}
            priceLabels={[
              { y: 78, text: '70.00' },
              { y: 168, text: diagramId === 'mod4_q3_d' ? '51.40' : '48.20', highlight: '#a855f7' },
              { y: 256, text: '30.00' }
            ]}
          >
            <rect x="16" y="78" width="548" height="178" fill="rgba(168,85,247,0.05)" />
            <line x1="16" y1="78" x2="564" y2="78" stroke="#f43f5e" strokeDasharray="5 4" strokeWidth="1.5" />
            <line x1="16" y1="168" x2="564" y2="168" stroke="#64748b" strokeDasharray="3 4" strokeWidth="1.2" />
            <line x1="16" y1="256" x2="564" y2="256" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.5" />
            <polyline
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.8"
              points={
                diagramId === 'mod4_q3_d'
                  ? '35,210 120,198 210,186 300,178 395,168 480,158 530,154'
                  : '35,176 120,174 210,172 300,175 395,172 480,173 530,173'
              }
            />
            <circle cx="530" cy={diagramId === 'mod4_q3_d' ? 154 : 173} r="5" fill="#a855f7" stroke="#fff" strokeWidth="1.5" />
          </BaseGrid>
        );
    }
  };

  return (
    <div
      className={`rounded-lg overflow-hidden border border-slate-800 bg-[#0b0f19] ${
        compact ? '' : 'shadow-lg'
      } ${className}`}
    >
      {renderScene()}
    </div>
  );
};
