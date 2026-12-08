import { LessonModuleId } from '../lib/supabase';

export type ChartDiagramId =
  // Verified Teaching Examples
  | 'mod1_ustech_one_trade'
  | 'mod2_wedge_breakout'
  | 'mod3_session_low_respected'
  | 'mod4_fib_respected'
  | 'mod4_rsi_neutral'
  // Single-Chart Diagnostics (Module 03)
  | 'mod3_q1_session_low_diag'
  | 'mod3_q2_session_high_diag'
  // Module 02 4-Image Grids
  | 'mod2_q1_a' | 'mod2_q1_b' | 'mod2_q1_c' | 'mod2_q1_d'
  | 'mod2_q2_a' | 'mod2_q2_b' | 'mod2_q2_c' | 'mod2_q2_d'
  | 'mod2_q3_a' | 'mod2_q3_b' | 'mod2_q3_c' | 'mod2_q3_d'
  | 'mod2_q4_a' | 'mod2_q4_b' | 'mod2_q4_c' | 'mod2_q4_d'
  // Module 03 4-Image Grids
  | 'mod3_q3_a' | 'mod3_q3_b' | 'mod3_q3_c' | 'mod3_q3_d'
  | 'mod3_q4_a' | 'mod3_q4_b' | 'mod3_q4_c' | 'mod3_q4_d'
  // Module 04 4-Image Grids
  | 'mod4_q1_a' | 'mod4_q1_b' | 'mod4_q1_c' | 'mod4_q1_d'
  | 'mod4_q2_a' | 'mod4_q2_b' | 'mod4_q2_c' | 'mod4_q2_d'
  | 'mod4_q3_a' | 'mod4_q3_b' | 'mod4_q3_c' | 'mod4_q3_d'
  | 'mod4_q4_a' | 'mod4_q4_b' | 'mod4_q4_c' | 'mod4_q4_d';

export interface LessonManualCard {
  heading: string;
  tag?: string;
  summary?: string;
  bullets: string[];
  callout?: string;
}

export interface ModuleChartExample {
  diagramId: ChartDiagramId;
  title: string;
  subtitle: string;
  badgeText: string;
  notes: string[];
}

export interface ModuleImageChoice {
  label: string;
  diagramId: ChartDiagramId;
  caption: string;
}

export interface ModuleQuizQuestion {
  id: number;
  type: 'text' | 'single_chart' | 'image_grid';
  question: string;
  singleDiagramId?: ChartDiagramId;
  singleDiagramTitle?: string;
  options: [string, string, string, string];
  imageChoices?: [ModuleImageChoice, ModuleImageChoice, ModuleImageChoice, ModuleImageChoice];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface LessonModuleConfig {
  id: LessonModuleId;
  moduleNumber: string;
  shortLabel: string;
  parentLessonId: string;
  parentLessonNum: string;
  parentLessonTitle: string;
  sidebarTitle: string;
  headerTitle: string;
  subtitle: string;
  passingPercentage: number; // 85
  requiredCorrectCount: number; // 9
  manualCards: LessonManualCard[];
  chartExamples: ModuleChartExample[];
  questions: ModuleQuizQuestion[];
}

export const MODULE_PASSING_PERCENT = 85;
export const MODULE_REQUIRED_CORRECT = 9;

export const LESSON_MODULES: LessonModuleConfig[] = [
  // =========================================================================
  // MODULE 01 (Under Lesson 02: Objective And Trader Identity)
  // =========================================================================
  {
    id: 'module_01',
    moduleNumber: '01',
    shortLabel: 'M1',
    parentLessonId: 'p1_02',
    parentLessonNum: '02',
    parentLessonTitle: 'Objective And Trader Identity',
    sidebarTitle: 'MODULE 01: USTECH100 & 1-TRADE EDGE',
    headerTitle: 'USTECH100 & THE 1-TRADE-A-DAY EDGE',
    subtitle: 'Instrument Specialization, Macro Catalysts & Daily Execution Discipline',
    passingPercentage: MODULE_PASSING_PERCENT,
    requiredCorrectCount: MODULE_REQUIRED_CORRECT,
    manualCards: [
      {
        heading: 'What USTECH100 Is',
        tag: 'BENCHMARK',
        bullets: [
          'USTECH100 is the trading name for the Nasdaq-100 Index, tracking 100 of the largest non-financial companies listed on the Nasdaq stock exchange.',
          'Serves as the premier benchmark for large-cap technology and growth stocks, led by Apple alongside mega-cap heavyweights Microsoft, Nvidia, Amazon, Alphabet, Meta, and Tesla.'
        ]
      },
      {
        heading: 'Why RJS Trades Only USTECH100',
        tag: 'SPECIALIZATION',
        bullets: [
          'Different markets and forex pairs behave with completely different liquidity profiles, spread dynamics, and volatility rhythms.',
          'Sticking exclusively to USTECH100 deepens market familiarity and eliminates costly experimentation across unfamiliar pairs.'
        ]
      },
      {
        heading: '6 Key Movers of USTECH100 Value',
        tag: 'FUNDAMENTAL DRIVERS',
        bullets: [
          '1. Mega-Cap Earnings & Guidance: Quarterly results and forward outlooks from top Nasdaq heavyweights swing the index rapidly.',
          '2. Interest Rates & Bond Yields: Higher Treasury yields or a hawkish Federal Reserve pressure tech valuations downward (future earnings discount); lower yields or rate cuts lift valuations.',
          '3. Tech & AI Trends: Shifts across artificial intelligence, semiconductors, cloud computing, and enterprise software drive sector flows.',
          '4. Macroeconomic Data: Inflation prints (CPI), jobs reports (NFP/Claims), and GDP releases reshape rate expectations.',
          '5. Regulation, Geopolitics & Sentiment: Antitrust probes, export controls, tariffs, and broad risk-on/risk-off sentiment.',
          '6. Index Rebalancing: Annual December adjustments and special rebalances shift constituent weightings and short-term capital flows.'
        ]
      },
      {
        heading: 'The 1-Trade-A-Day Mandate',
        tag: 'DESK RULE',
        bullets: [
          'Lessens cumulative capital risk across unpredictable intraday swings.',
          'Makes every single trade easier to journal, audit, and review cleanly.',
          'Helps avoid emotional market errors, overtrading, and revenge entries while enforcing healthy risk management.'
        ],
        callout: 'One clean USTECH100 setup per session. Win or lose, once executed, the desk locks until the next verified tradable session.'
      }
    ],
    chartExamples: [
      {
        diagramId: 'mod1_ustech_one_trade',
        title: 'USTECH100 · 15m · 9:30 PM NY Cash Open Single-Trade Execution',
        subtitle: 'Illustrative USTECH100 session showing one mechanical 1:3 RRR trade and disciplined post-execution stand-down.',
        badgeText: '1 TRADE / DAY',
        notes: [
          'Single clean breakout & pullback entry executed after 9:30 PM NY Cash Open liquidity arrives.',
          'Stop loss anchored cleanly behind prior structure; 1:3 RRR target reached cleanly without chasing additional setups.'
        ]
      }
    ],
    questions: [
      {
        id: 1,
        type: 'text',
        question: 'What underlying market benchmark does USTECH100 represent?',
        options: [
          '30 US industrial firms',
          '100 largest non-financial companies listed on the Nasdaq stock exchange',
          'Top 500 US banks',
          'Global crypto index'
        ],
        correctIndex: 1,
        explanation: 'USTECH100 tracks the Nasdaq-100 Index—100 of the largest non-financial companies listed on the Nasdaq stock exchange.'
      },
      {
        id: 2,
        type: 'text',
        question: 'Which company is the leading heavyweight component in USTECH100?',
        options: [
          'JPMorgan',
          'ExxonMobil',
          'Apple',
          'Goldman Sachs'
        ],
        correctIndex: 2,
        explanation: 'Apple is the leading heavyweight component in USTECH100 alongside mega-cap tech peers.'
      },
      {
        id: 3,
        type: 'text',
        question: 'Which group represents the mega-cap heavyweights that swing USTECH100?',
        options: [
          'Apple, Microsoft, Nvidia, Amazon, Alphabet, Meta, Tesla',
          'Bank of America, Citigroup, Visa',
          "Walmart, Coca-Cola, McDonald's",
          'Pfizer, Merck, UnitedHealth'
        ],
        correctIndex: 0,
        explanation: 'The Magnificent Seven mega-cap tech names (Apple, Microsoft, Nvidia, Amazon, Alphabet, Meta, Tesla) hold heavy index weightings in USTECH100.'
      },
      {
        id: 4,
        type: 'text',
        question: 'How do higher Treasury yields or hawkish Fed rate signals typically affect USTECH100?',
        options: [
          'Double tech prices',
          'Zero effect',
          'Pressure growth/tech valuations downward because they rely on future earnings',
          'Freeze the market for 48 hours'
        ],
        correctIndex: 2,
        explanation: 'Rising bond yields and hawkish Fed rate expectations increase discount rates on future earnings, pressuring growth and tech valuations downward.'
      },
      {
        id: 5,
        type: 'text',
        question: 'How does USTECH100 generally respond when bond yields fall or the Fed signals rate cuts?',
        options: [
          'Lower yields often lift growth and tech valuations',
          'Liquidity disappears',
          'Only banks rally',
          'Rebalancing cancels movement'
        ],
        correctIndex: 0,
        explanation: 'Lower yields and dovish Fed signals reduce borrowing and discount pressures, generally lifting growth and tech valuations.'
      },
      {
        id: 6,
        type: 'text',
        question: 'Which of the following is NOT one of the 6 Key Movers of USTECH100 value?',
        options: [
          'Mega-Cap Earnings & Guidance',
          'Tech & AI Trends',
          'Index Rebalancing',
          'European Crude Oil Refinery Maintenance'
        ],
        correctIndex: 3,
        explanation: 'The 6 Key Movers are Mega-Cap Earnings & Guidance, Interest Rates & Bond Yields, Tech & AI Trends, Macro Data, Regulation/Geopolitics/Sentiment, and Index Rebalancing.'
      },
      {
        id: 7,
        type: 'text',
        question: 'Which macroeconomic data releases shape central bank expectations on USTECH100?',
        options: [
          'Retail foot-traffic surveys',
          'Inflation prints (CPI), jobs reports, and GDP releases',
          'Agricultural crop reports',
          'Airline passenger counts'
        ],
        correctIndex: 1,
        explanation: 'CPI inflation, jobs reports, and GDP releases directly guide Fed policy and bond yields, swinging USTECH100.'
      },
      {
        id: 8,
        type: 'text',
        question: 'What happens during Index Rebalancing (including annual December adjustments)?',
        options: [
          'All 100 stocks are replaced monthly',
          'Constituent weights are adjusted, affecting short-term flows',
          'NY Open moves 4 hours earlier',
          'Spreads become zero'
        ],
        correctIndex: 1,
        explanation: 'Index rebalancing adjusts constituent weights (such as annual December rebalances), creating short-term institutional order flows.'
      },
      {
        id: 9,
        type: 'text',
        question: 'Why does RJS strictly trade ONLY USTECH100?',
        options: [
          'It never has losing days',
          'Not all markets behave the same; sticking to one instrument prevents costly experimentation',
          'Other pairs are banned in the Philippines',
          'It only moves once a week'
        ],
        correctIndex: 1,
        explanation: 'Markets behave differently—specializing solely in USTECH100 prevents costly experimentation across unfamiliar instruments.'
      },
      {
        id: 10,
        type: 'text',
        question: 'What are the core benefits of the RJS "1 Trade a Day" rule?',
        options: [
          'Lessens risk, makes trade reviews easier, avoids market errors, and builds healthy risk management',
          'Guarantees 100% win rate',
          'Allows revenge trading after losses',
          'Removes stop losses'
        ],
        correctIndex: 0,
        explanation: 'Limiting execution to 1 trade a day lowers overall risk, simplifies post-session review, prevents market errors, and builds sustainable risk habits.'
      }
    ]
  },

  // =========================================================================
  // MODULE 02 (Under Lesson 03: RJS Core System)
  // =========================================================================
  {
    id: 'module_02',
    moduleNumber: '02',
    shortLabel: 'M2',
    parentLessonId: 'p1_03',
    parentLessonNum: '03',
    parentLessonTitle: 'RJS Core System',
    sidebarTitle: 'MODULE 02: TRENDLINES, BREAKOUTS & PULLBACKS',
    headerTitle: 'TRENDLINES, BREAKOUTS & PULLBACKS',
    subtitle: 'Clean Structure Geometry, 15m Candle Anatomy & Touch-Only Retests',
    passingPercentage: MODULE_PASSING_PERCENT,
    requiredCorrectCount: MODULE_REQUIRED_CORRECT,
    manualCards: [
      {
        heading: 'Clean Trendline Construction',
        tag: 'GEOMETRY',
        bullets: [
          'Clean Lines: Candlesticks must not repeatedly poke through or intersect your trendline; heavy overlapping breaches invalidate the line.',
          'Two Purposes Only: Trendlines exist solely to identify the current directional trend and locate clean breakouts—we NEVER trade bounces inside trendlines.'
        ]
      },
      {
        heading: 'Touchpoint-After-Touchpoint & Pre-Session Updating',
        tag: 'NON-INTERSECTION',
        bullets: [
          'Touchpoint-After-Touchpoint Rule: All trendlines must only touch candles at clean swing points and never intersect them.',
          'Every new trendline must start directly from the last touchpoint of the previous trendline when structure shifts.',
          'Pre-Session Updating: Update all trendlines before every session so zero lines slice through existing candles—the ONLY candle allowed to intersect a trendline is the BREAKOUT CANDLE.'
        ]
      },
      {
        heading: '15m Breakout Candle Anatomy',
        tag: 'CONFIRMATION',
        bullets: [
          'GOOD BREAKOUT (Whole Candle Outside): Entire 15m candle body and wicks form and close cleanly outside the trendline.',
          'GOOD BREAKOUT (Wick Inside + Body Outside): Lower/upper wick briefly pokes inside, while the entire 15m candle body closes decisively outside.',
          'BAD BREAKOUT (Wick Outside + Body Inside): Only a wick pushes past the trendline while the candle body closes back inside—DO NOT VALIDATE.'
        ]
      },
      {
        heading: 'The Touch-Only Pullback Rule',
        tag: 'EXECUTION TRIGGER',
        bullets: [
          'After a confirmed 15m Good Breakout, never chase immediately—wait patiently for the pullback.',
          'A valid pullback candle returns to the broken trendline, only touches it cleanly, and does NOT close back inside the wedge/structure.'
        ],
        callout: 'If a pullback candle pushes and closes back inside the broken trendline, the setup is invalidated—step aside immediately.'
      }
    ],
    chartExamples: [
      {
        diagramId: 'mod2_wedge_breakout',
        title: 'USTECH100 · 15m · Converging Wedge, Full-Body Breakout & Touch-Only Pullback',
        subtitle: 'Verified RJS structure showing clean non-intersecting touchpoints, whole-body 15m close outside descending line, and touch-only retest.',
        badgeText: 'VERIFIED SETUP',
        notes: [
          'Both converging trendlines touch exact swing points with zero body slicing prior to the breakout.',
          '15m bullish breakout candle closes its full body above the descending line, followed by a clean touch-only pullback before continuation.'
        ]
      }
    ],
    questions: [
      {
        id: 1,
        type: 'image_grid',
        question: 'Which is a better trendline breakout?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod2_q1_a',
            caption: '15m wick pokes above descending line, but candle body closes back inside wedge.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod2_q1_b',
            caption: 'Clean 2-line wedge with full 15m bullish body closed completely outside + touch-only retest.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod2_q1_c',
            caption: 'Trendline slices messily through 4 prior candle bodies.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod2_q1_d',
            caption: 'Price bounces off lower support inside the wedge without breaking out.'
          }
        ],
        correctIndex: 1,
        explanation: 'Chart B shows clean non-intersecting trendlines, a full 15m bullish body closing decisively outside the upper line, and a clean touch-only retest.'
      },
      {
        id: 2,
        type: 'image_grid',
        question: 'Which chart shows a valid post-breakout pullback?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod2_q2_a',
            caption: 'Breakout candle followed by next candle closing back inside the wedge.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod2_q2_b',
            caption: 'Price shoots straight away with zero retest back to the broken line.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod2_q2_c',
            caption: 'Whole-body 15m breakout outside trendline followed by a pullback candle touching the line without going inside.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod2_q2_d',
            caption: 'Wick-only fakeout followed by sideways overlapping chop.'
          }
        ],
        correctIndex: 2,
        explanation: 'Chart C obeys the RJS Pullback Rule: a full-body 15m breakout outside the trendline followed by a retest candle that only touches the line without re-entering inside.'
      },
      {
        id: 3,
        type: 'image_grid',
        question: 'Which chart obeys the "Touchpoint-After-Touchpoint" trendline rule?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod2_q3_a',
            caption: 'Trendline floating in empty space above candles with no anchor touchpoints.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod2_q3_b',
            caption: 'Trendline cutting through 3 candle bodies across the middle of price.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod2_q3_c',
            caption: 'Trendline touches exact candle swings without intersecting, and new line starts from previous last touchpoint.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod2_q3_d',
            caption: 'Outdated pre-session line slicing straight through current session candles.'
          }
        ],
        correctIndex: 2,
        explanation: 'Chart C follows Touchpoint-After-Touchpoint: lines only touch candle swings without intersecting bodies, and each new trendline connects directly from the prior line’s last touchpoint.'
      },
      {
        id: 4,
        type: 'image_grid',
        question: 'Which 15m candle qualifies as a "Good Breakout" under RJS rules?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod2_q4_a',
            caption: '15m candle pushes upper wick outside line, but body closes inside.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod2_q4_b',
            caption: 'Lower wick sits inside trendline while entire 15m candle body closes cleanly outside.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod2_q4_c',
            caption: 'Candle body stops 50% inside and 50% outside the trendline.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod2_q4_d',
            caption: 'Bearish bounce candle forming inside ascending support.'
          }
        ],
        correctIndex: 1,
        explanation: 'Chart B qualifies as a Good Breakout: wick inside + entire candle body closed cleanly outside confirms genuine structural break.'
      },
      {
        id: 5,
        type: 'text',
        question: 'What are the ONLY two purposes of trendlines in the RJS system?',
        options: [
          'Trading inside bounces and scalping 1m reversals',
          'Identifying trends and finding clean breakouts',
          'Predicting CPI numbers',
          'Replacing stop losses'
        ],
        correctIndex: 1,
        explanation: 'Trendlines in RJS serve only two purposes: identifying trend structure and locating clean breakouts.'
      },
      {
        id: 6,
        type: 'text',
        question: 'Are traders allowed to trade bounces off a trendline before a breakout occurs?',
        options: [
          'Yes, on the 3rd touch',
          'Yes, when RSI is 50',
          'No—we never trade bounces within trendlines',
          'Only on RISKY days'
        ],
        correctIndex: 2,
        explanation: 'RJS strictly prohibits trading bounces inside trendlines—only validated breakouts and touch-only pullbacks are traded.'
      },
      {
        id: 7,
        type: 'text',
        question: 'When drawing a new trendline after structure shifts, where must it start?',
        options: [
          'At the highest price of the month',
          'Connected or started directly from the last touchpoint of the previous trendline',
          'At the 50% Fib line',
          'Anywhere on the 1m chart'
        ],
        correctIndex: 1,
        explanation: 'Under the Touchpoint-After-Touchpoint rule, every new trendline starts directly from the last touchpoint of the previous trendline.'
      },
      {
        id: 8,
        type: 'text',
        question: 'After updating trendlines before a trading session, which candle is the ONLY candle allowed to intersect your trendline?',
        options: [
          'Any Asian session doji',
          'The Breakout Candle',
          'The first candle of the week',
          'An exhausted reversal candle'
        ],
        correctIndex: 1,
        explanation: 'Pre-session trendline updates ensure zero lines slice through historical candles—only the Breakout Candle may intersect the line.'
      },
      {
        id: 9,
        type: 'text',
        question: 'A 15m candle pushes its wick outside the trendline, but its body closes back inside. How is this classified?',
        options: [
          'Good Breakout',
          'Valid Pullback',
          'Bad Breakout (Invalid)',
          'Confirmed Swing Setup'
        ],
        correctIndex: 2,
        explanation: 'Wick outside + body closing inside is a Bad Breakout (Invalid) and must not be traded.'
      },
      {
        id: 10,
        type: 'text',
        question: 'During a pullback, the retesting candle pushes back inside the broken trendline. What does this mean?',
        options: [
          'Setup is invalidated because a valid pullback only touches the line and stays outside',
          'Enter with double risk',
          'Breakout is stronger',
          'Remove stop loss'
        ],
        correctIndex: 0,
        explanation: 'A valid pullback must only touch the broken trendline without re-entering inside; re-entering invalidates the setup.'
      }
    ]
  },

  // =========================================================================
  // MODULE 03 (Under Lesson 04: Forex Factory Updates)
  // =========================================================================
  {
    id: 'module_03',
    moduleNumber: '03',
    shortLabel: 'M3',
    parentLessonId: 'p1_04',
    parentLessonNum: '04',
    parentLessonTitle: 'Forex Factory Updates',
    sidebarTitle: 'MODULE 03: SESSION HIGHS & LOWS (2 SCENARIOS)',
    headerTitle: 'SESSION HIGHS & LOWS (2 SCENARIOS)',
    subtitle: 'Horizontal Liquidity Boundaries, Stop-Loss Protection & Breakout Confirmation',
    passingPercentage: MODULE_PASSING_PERCENT,
    requiredCorrectCount: MODULE_REQUIRED_CORRECT,
    manualCards: [
      {
        heading: 'What Session Highs & Lows Represent',
        tag: 'BOUNDARY MAPPING',
        bullets: [
          'A Session High and Session Low represent the highest and lowest price points reached during a set trading window.',
          'RJS traders mark horizontal Session Highs and Lows on the chart to immediately spot where price stalls/rejects or decisively breaks out.'
        ]
      },
      {
        heading: '1st Scenario: Respected Session High / Low',
        tag: 'REJECTION & SL DEFENSE',
        bullets: [
          'Behavior: Candles test the horizontal Session High or Low and do NOT overlap through it, leaving clean rejections.',
          'How RJS Uses It: Acts as confirmation for where to safely place a stop loss behind the defended boundary and highlights which ceiling or floor level to watch out for.'
        ]
      },
      {
        heading: '2nd Scenario: Disrespected Session High / Low',
        tag: 'EXPANSION & BREAKOUT',
        bullets: [
          'Behavior: Candles disrespect and overlap decisively through the Session High or Session Low.',
          'What It Signals: Indicates that price is not stalling—a new high or new low will be made in the market.',
          'How RJS Uses It: Serves as an added directional confirmation for a valid breakout.'
        ],
        callout: 'Always identify whether your Session High/Low is being RESPECTED (Scenario 1: defense/SL zone) or DISRESPECTED (Scenario 2: breakout expansion).'
      }
    ],
    chartExamples: [
      {
        diagramId: 'mod3_session_low_respected',
        title: 'USTECH100 · 15m · Respected Session Low at 26,379.80 -> Rotation to 26,599.50',
        subtitle: 'Verified RJS Session Low held cleanly across multiple retests with zero candle closes overlapping below 26,379.80.',
        badgeText: 'SCENARIO 1 // RESPECTED',
        notes: [
          'Horizontal Session Low marked at 26,379.80 stops multiple downward probes without closing below.',
          'Protected floor confirms clean stop-loss placement before price rotates strongly upward toward 26,599.50.'
        ]
      }
    ],
    questions: [
      {
        id: 1,
        type: 'single_chart',
        singleDiagramId: 'mod3_q1_session_low_diag',
        singleDiagramTitle: 'USTECH100 · 15m Diagnostic · Horizontal Session Low (26,379.80)',
        question: 'Is the session low respected in this chart?',
        options: [
          'No — candles made a new session low',
          'Yes — 1st Scenario (Respected): candles reject 26,379.80 without overlapping below it, confirming stop-loss protection',
          'Invalid — delete line after 2 touches',
          'No — signals bearish breakdown'
        ],
        correctIndex: 1,
        explanation: 'Price tests 26,379.80 four times without closing/overlapping below it—classic 1st Scenario (Respected Session Low), confirming where to protect your stop loss.'
      },
      {
        id: 2,
        type: 'single_chart',
        singleDiagramId: 'mod3_q2_session_high_diag',
        singleDiagramTitle: 'USTECH100 · 15m Diagnostic · Horizontal Session High Ceiling',
        question: 'Is the session high respected in this chart?',
        options: [
          'Yes — 1st Scenario (Respected): clean rejection confirming where to place a stop loss or watch out for a ceiling',
          'No — 2nd Scenario breakout',
          'Invalid on USTECH100',
          'No — RSI is 52'
        ],
        correctIndex: 0,
        explanation: 'Both upper probes leave clean rejection wicks and close below the horizontal Session High—1st Scenario (Respected), marking a key ceiling to respect.'
      },
      {
        id: 3,
        type: 'image_grid',
        question: 'Which chart shows Scenario 2 (Disrespected Session High confirming a breakout)?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod3_q3_a',
            caption: 'Two upper wicks tap the Session High and drop cleanly downward.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod3_q3_b',
            caption: 'Price drifts 80 points below the Session High without reaching it.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod3_q3_c',
            caption: 'Full 15m bullish breakout candles break and close decisively above Session High, signaling a new high.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod3_q3_d',
            caption: 'Price chops sideways below the lower Session Low.'
          }
        ],
        correctIndex: 2,
        explanation: 'Chart C demonstrates Scenario 2 (Disrespected): full bullish candles break and close decisively above the Session High, signaling a new high and confirming the breakout.'
      },
      {
        id: 4,
        type: 'image_grid',
        question: 'Which chart properly uses a Respected Session Low (1st Scenario) for stop-loss placement?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod3_q4_a',
            caption: 'Stop loss placed right inside noisy mid-range candles.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod3_q4_b',
            caption: 'Long entry executed with no stop loss defined on chart.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod3_q4_c',
            caption: 'Stop loss anchored cleanly behind a respected Session Low floor that price rejected without overlapping.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod3_q4_d',
            caption: 'Stop loss placed mistakenly above the upside take-profit target.'
          }
        ],
        correctIndex: 2,
        explanation: 'Chart C correctly applies Scenario 1 by anchoring the stop loss behind a respected horizontal Session Low floor.'
      },
      {
        id: 5,
        type: 'text',
        question: 'What do a Session High and Session Low represent?',
        options: [
          'Highest and lowest prices reached during a set trading window',
          '50% and 61.8% Fib levels',
          'RSI 70 and 30 lines',
          'Monthly open and close'
        ],
        correctIndex: 0,
        explanation: 'Session High and Session Low define the highest and lowest price extremes printed within a specific session window.'
      },
      {
        id: 6,
        type: 'text',
        question: 'Why do RJS traders mark Session Highs and Lows on their charts?',
        options: [
          'To spot where price is getting stuck/rejected or breaking out',
          'To scalp 1m counter-trend bounces',
          'To calculate Nasdaq-100 weights',
          'To ignore higher timeframes'
        ],
        correctIndex: 0,
        explanation: 'Marking Session Highs and Lows lets traders spot clean rejection zones vs breakout expansions immediately.'
      },
      {
        id: 7,
        type: 'text',
        question: 'In the 1st Scenario of Session Highs and Lows, what happens?',
        options: [
          'Candles break straight through to a new monthly high',
          'The level is respected and candles do not overlap it, showing a clean rejection',
          'Volume drops to zero',
          'Trendlines reset automatically'
        ],
        correctIndex: 1,
        explanation: 'In Scenario 1, price respects the Session High/Low—candles do not overlap through it and show clean rejection.'
      },
      {
        id: 8,
        type: 'text',
        question: 'How does RJS use the 1st Scenario (Respected Session High/Low)?',
        options: [
          'As confirmation to trade against our breakout',
          'As confirmation for where to place a stop loss or what level to watch out for',
          'As a signal to freeze the desk',
          'To adjust Fibonacci upside down'
        ],
        correctIndex: 1,
        explanation: 'A respected Session High/Low tells you exactly where to protect your stop loss and which boundary level to respect.'
      },
      {
        id: 9,
        type: 'text',
        question: 'In the 2nd Scenario, what does it indicate when candles disrespect a Session High or Low?',
        options: [
          'Market is stuck in a range',
          'A new high or new low will be made in the market',
          'Stop loss was too wide',
          'Breakout is invalid'
        ],
        correctIndex: 1,
        explanation: 'When price disrespects (overlaps/closes through) a Session High or Low, it indicates a new high or new low will be made.'
      },
      {
        id: 10,
        type: 'text',
        question: 'How does the 2nd Scenario (Disrespected Session High/Low) help your trade decision?',
        options: [
          'Acts as an added confirmation for a breakout',
          'Warns you to take a bounce trade',
          'Cuts target to 1:1',
          'Invalidates whole-candle closes'
        ],
        correctIndex: 0,
        explanation: 'Scenario 2 serves as added directional confirmation supporting a valid breakout.'
      }
    ]
  },

  // =========================================================================
  // MODULE 04 (Under Lesson 05: Masterclass Part 1)
  // =========================================================================
  {
    id: 'module_04',
    moduleNumber: '04',
    shortLabel: 'M4',
    parentLessonId: 'p1_05',
    parentLessonNum: '05',
    parentLessonTitle: 'Masterclass Part 1: Trading Flow, Review & Power Of Fibonacci',
    sidebarTitle: 'MODULE 04: FIBONACCI & RSI EXHAUSTION FILTER',
    headerTitle: 'FIBONACCI & RSI EXHAUSTION FILTER',
    subtitle: 'Structural Pullback Mapping, Stop-Loss Budgeting & Reversal Prevention',
    passingPercentage: MODULE_PASSING_PERCENT,
    requiredCorrectCount: MODULE_REQUIRED_CORRECT,
    manualCards: [
      {
        heading: 'Two Purposes of Fibonacci Retracement',
        tag: 'PULLBACK & SL',
        bullets: [
          '1. Finding Possible Pullbacks: Keeps you patient so you avoid entering too early right into extended candles.',
          '2. Anchoring Stop Losses: Allows you to tuck your stop loss safely behind respected Fibonacci levels (such as the 50.0% / 61.8% zone).'
        ]
      },
      {
        heading: 'Fibonacci Placement Validation & Account Sizing',
        tag: 'NON-OVERLAP RULE',
        bullets: [
          'Placed Correctly: Candles do NOT overlap the Fibonacci retracement—wicks and bodies cleanly tap key levels.',
          'Must Be Adjusted: If candles repeatedly overlap and slice across your Fibonacci retracement levels, the Fib placement is incorrect and must be adjusted.',
          'Budget Alignment: When price cleanly respects Fib levels, it confirms a strong, manageable trend so your lot size fits safely inside your account budget.'
        ]
      },
      {
        heading: 'RSI (14) Overbought & Oversold Filter',
        tag: 'EXHAUSTION SHIELD',
        bullets: [
          'Never place a position when RSI (14) is overbought (> 70.00) or oversold (< 30.00).',
          'Filtering out extremes decreases risk by preventing entries right before the market flips direction.',
          'Ideal Zone: Look for clean setups while RSI sits in the balanced neutral zone near 50.00 between 30.00 and 70.00.'
        ]
      },
      {
        heading: 'Exhausted Candles & Reversals',
        tag: 'MOMENTUM RISK',
        bullets: [
          'A reversal occurs when the market moves sharply in the opposite direction, disregarding the prior trend and losing momentum.',
          'Reversals are frequently triggered by an EXHAUSTED CANDLE printing at overbought (>70) or oversold (<30) extremes—stay patient and protect capital.'
        ],
        callout: 'Combine Respected Fib levels + Neutral RSI (30–70) + Confirmed 15m Breakout to keep lot size disciplined and avoid exhausted reversals.'
      }
    ],
    chartExamples: [
      {
        diagramId: 'mod4_fib_respected',
        title: 'Diagram A · USTECH100 Fibonacci Respected (0.786 at 26,477.63 to 0.382 at 26,642.13)',
        subtitle: 'Clean Fib anchor with highlight markers showing crisp taps at 0.618 (26,546.04), 0.5 (26,594.08), and 0.382 without messy candle overlap.',
        badgeText: 'DIAGRAM A // FIB RESPECTED',
        notes: [
          'Highlight circles pinpoint structured taps at 0.618 (26,546.04), 0.5 (26,594.08), and 0.382 (26,642.13).',
          'Zero messy body overlap proves valid Fib anchoring and clean trend manageability for account lot sizing.'
        ]
      },
      {
        diagramId: 'mod4_rsi_neutral',
        title: 'Diagram B · RSI (14) Neutral Zone at 52.47 (MA 58.94) vs Overbought >70.00 Spike',
        subtitle: 'Purple RSI (14) line cooling down into the balanced 50.00 zone between 70.00 ceiling and 30.00 floor after an earlier >70.00 exhaustion spike.',
        badgeText: 'DIAGRAM B // RSI NEUTRAL ZONE',
        notes: [
          'Earlier vertical push drove RSI above 70.00 (overbought exhaustion warning—no chasing allowed).',
          'RSI (14) at 52.47 (MA 58.94) confirms balanced momentum with ample room before exhaustion.'
        ]
      }
    ],
    questions: [
      {
        id: 1,
        type: 'image_grid',
        question: 'What does it look like when the market respects the Fibonacci retracement levels?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod4_q1_a',
            caption: 'Candles slice repeatedly up and down through 0.382, 0.5, and 0.618.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod4_q1_b',
            caption: 'Candles do NOT overlap Fib boundaries; wicks/bodies cleanly tap 0.618, 0.5, and 0.382 in trend.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod4_q1_c',
            caption: 'Fibonacci tool drawn upside down completely outside current price structure.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod4_q1_d',
            caption: 'Violent news spike crashes vertically straight through the 1.00 anchor.'
          }
        ],
        correctIndex: 1,
        explanation: 'Chart B shows textbook Fibonacci respect: clean non-overlapping taps at 0.618, 0.5, and 0.382 inside a structured trend.'
      },
      {
        id: 2,
        type: 'image_grid',
        question: 'Which RSI chart shows an overbought market?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod4_q2_a',
            caption: 'RSI (14) sitting at 52.47 near the 50.00 midline.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod4_q2_b',
            caption: 'RSI (14) at 24.10 below the 30.00 dashed floor.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod4_q2_c',
            caption: 'RSI (14) spiking above the 70.00 dashed ceiling at 74.80 after a vertical push.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod4_q2_d',
            caption: 'RSI (14) moving flat at 48.20 in mid-range.'
          }
        ],
        correctIndex: 2,
        explanation: 'Chart C shows RSI spiking above the 70.00 ceiling (74.80), signaling an overbought condition where entries must be avoided.'
      },
      {
        id: 3,
        type: 'image_grid',
        question: 'Which RSI chart shows an oversold market?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod4_q3_a',
            caption: 'RSI (14) climbing above 70.00.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod4_q3_b',
            caption: 'RSI (14) dropping below the 30.00 dashed floor to 23.60.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod4_q3_c',
            caption: 'RSI (14) steady at 58.94.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod4_q3_d',
            caption: 'RSI (14) crossing 50.00 upward cleanly.'
          }
        ],
        correctIndex: 1,
        explanation: 'Chart B shows RSI below the 30.00 dashed line (23.60), signaling an oversold market.'
      },
      {
        id: 4,
        type: 'image_grid',
        question: 'Which RSI chart passes the RJS entry filter (not overbought and not oversold)?',
        options: ['Chart A', 'Chart B', 'Chart C', 'Chart D'],
        imageChoices: [
          {
            label: 'Chart A',
            diagramId: 'mod4_q4_a',
            caption: 'RSI at 78.40 above overbought threshold.'
          },
          {
            label: 'Chart B',
            diagramId: 'mod4_q4_b',
            caption: 'RSI at 21.90 below oversold floor.'
          },
          {
            label: 'Chart C',
            diagramId: 'mod4_q4_c',
            caption: 'RSI at 82.10 on an exhausted vertical spike.'
          },
          {
            label: 'Chart D',
            diagramId: 'mod4_q4_d',
            caption: 'RSI at 52.47 sitting cleanly in the neutral zone between 30.00 and 70.00.'
          }
        ],
        correctIndex: 3,
        explanation: 'Chart D passes the RJS RSI filter with RSI at 52.47 comfortably inside the neutral 30.00–70.00 corridor.'
      },
      {
        id: 5,
        type: 'text',
        question: 'What are the two main purposes of Fibonacci retracement in RJS?',
        options: [
          'Predicting earnings and setting circuit breakers',
          'Finding possible pullbacks (to avoid entering early) and setting stop losses behind Fib levels',
          'Replacing trendlines',
          'Calculating PHP/USD conversion'
        ],
        correctIndex: 1,
        explanation: 'Fibonacci retracement locates structured pullback zones (preventing premature entries) and helps anchor stop losses behind key levels like 50% / 61.8%.'
      },
      {
        id: 6,
        type: 'text',
        question: 'How do you know your Fibonacci retracement is placed correctly?',
        options: [
          'Candles repeatedly slice through the anchor lines',
          'Candles do NOT overlap the Fibonacci retracement',
          'It spans 500 candles',
          'RSI is above 80'
        ],
        correctIndex: 1,
        explanation: 'Valid Fibonacci placement means candles cleanly tap/respect the levels without repeatedly overlapping through them.'
      },
      {
        id: 7,
        type: 'text',
        question: 'What must you do if candles repeatedly overlap your Fibonacci retracement?',
        options: [
          'Enter immediately anyway',
          'Adjust the Fibonacci retracement',
          'Double your lot size',
          'Switch to EURUSD'
        ],
        correctIndex: 1,
        explanation: 'When candles repeatedly overlap the Fib grid, you must adjust your Fibonacci retracement anchors until structure aligns cleanly.'
      },
      {
        id: 8,
        type: 'text',
        question: 'When candles cleanly respect Fib levels, how does that help your risk management?',
        options: [
          'Removes the need for a stop loss',
          "Confirms a strong, manageable trend so you can enter with a lot size that fits your account's budget",
          'Guarantees 1:10 RRR',
          'Allows 5 trades a day'
        ],
        correctIndex: 1,
        explanation: 'Clean Fib respect confirms a healthy, manageable trend where your stop loss distance and lot size fit safely within your account budget.'
      },
      {
        id: 9,
        type: 'text',
        question: 'Why do we avoid placing a position when RSI is overbought or oversold?',
        options: [
          'It guarantees a 1:5 swing win',
          'It decreases risk by preventing entries right when the market is about to flip or reverse',
          'It eliminates pullbacks',
          'Brokers block orders at RSI 70'
        ],
        correctIndex: 1,
        explanation: 'Avoiding overbought (>70) and oversold (<30) readings reduces risk by keeping you out of trades right before a sharp reversal.'
      },
      {
        id: 10,
        type: 'text',
        question: 'What is a "reversal" and what frequently causes it?',
        options: [
          'A normal pullback to the trendline',
          'When the market goes in the opposite direction instantly, disregarding the current trend and losing momentum—often caused by an EXHAUSTED CANDLE',
          'A Sunday risk audit',
          'A 1:3 TP hit'
        ],
        correctIndex: 1,
        explanation: 'A reversal happens when price flips instantaneously against the trend due to momentum exhaustion—most often sparked by an Exhausted Candle.'
      }
    ]
  }
];

export const LESSON_MODULES_BY_PARENT_ID: Record<string, LessonModuleConfig> = LESSON_MODULES.reduce(
  (acc, mod) => {
    acc[mod.parentLessonId] = mod;
    return acc;
  },
  {} as Record<string, LessonModuleConfig>
);

export const LESSON_MODULES_BY_ID: Record<LessonModuleId, LessonModuleConfig> = LESSON_MODULES.reduce(
  (acc, mod) => {
    acc[mod.id] = mod;
    return acc;
  },
  {} as Record<LessonModuleId, LessonModuleConfig>
);
