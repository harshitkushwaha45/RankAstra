import { ArticleCategory } from '../models/Article.js';
import { ResourceCategory } from '../models/StudyResource.js';

export const SEED_PLANS = [
  {
    slug: 'foundation' as const,
    name: 'RankAstra Foundation',
    shortName: 'Foundation',
    subtitle: 'Build Strong Foundations',
    priceInr: 999,
    billingPeriod: 'month' as const,
    billingLabel: '₹999 / Month',
    features: [
      '1 Mentor Session per Month',
      'Peer Group & Weekly Doubt Session',
      'Answer Writing Workshop',
      'Booklist & Resource Library',
      'Monthly Progress Card',
      'Basic Preparation Roadmap',
      'Guidance on Sources & Study Material',
      'Hindi & English Support',
    ],
    bestFor: 'Beginners, Early-stage Aspirants and College Students.',
    ctaLabel: 'Choose Foundation',
    themeVariant: 'light' as const,
    sortOrder: 1,
    isActive: true,
  },
  {
    slug: 'edge' as const,
    name: 'RankAstra Edge',
    shortName: 'Edge',
    subtitle: 'Accelerate Your Preparation',
    priceInr: 2499,
    billingPeriod: 'month' as const,
    billingLabel: '₹2,499 / Month',
    features: [
      '2 Mentor Sessions per Month',
      '4 Mains Answer Reviews per Month',
      '1 Full-Length Test per Month',
      'Priority Doubt Resolution within 24 Hours',
      'Weekly Current Affairs Digest',
      'Personalised Study Targets',
      'Performance Tracking',
      'Booklist & Resource Library',
      'All Foundation Plan Features',
    ],
    bestFor: 'Serious Aspirants, Prelims & Mains Candidates and Repeaters.',
    ctaLabel: 'Choose Edge',
    themeVariant: 'ivory-gold' as const,
    sortOrder: 2,
    isActive: true,
  },
  {
    slug: 'pinnacle' as const,
    name: 'RankAstra Pinnacle',
    shortName: 'Pinnacle',
    subtitle: 'Complete Guidance for Rank Aspirants',
    priceInr: 14999,
    billingPeriod: '6-months' as const,
    billingLabel: '₹14,999 / 6 Months',
    features: [
      '4 Mentor Sessions per Month',
      '8 Mains Answer Reviews per Month',
      '2 Full-Length Tests per Month',
      'Mock Interview & DAF Review',
      'Priority Mentor Booking',
      'Personalised Revision Strategy',
      'Prelims + Mains Integrated Planning',
      'Detailed Monthly Performance Analysis',
      'All Edge Plan Features',
    ],
    bestFor: 'Rank-focused Aspirants, Mains Candidates and Interview Aspirants.',
    ctaLabel: 'Choose Pinnacle',
    themeVariant: 'navy-gold' as const,
    sortOrder: 3,
    isActive: true,
  },
];

export interface SeedArticle {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  keyTakeaways: string[];
  examPaperRelevance: string;
  category: ArticleCategory;
  tags: string[];
  publishedAt: Date;
  readingTimeMinutes: number;
  pdfUrl: string;
  isSample: boolean;
  isPublished: boolean;
  authorName: string;
}

export const SEED_ARTICLES: SeedArticle[] = [
  {
    slug: 'sample-daily-constitutional-governance-framework',
    title: 'Development Sample: Linking Daily Governance Issues to GS Paper II & Constitutional Articles',
    excerpt:
      'A clearly labelled sample framework illustrating how aspirants can map parliamentary debates, statutory bodies and federal governance themes directly to UPSC GS-II syllabus lines.',
    content: [
      'Disclaimer: This article is a clearly labelled development sample created to demonstrate the RankAstra Current Affairs reading architecture without fabricating live news events.',
      'Effective UPSC preparation rarely benefits from collecting isolated headlines. Instead, every daily governance development should be anchored to three fixed reference points: the relevant Constitutional provision or statutory Act, the institutional mechanism involved, and its practical implication for federal accountability.',
      'When reading policy updates on Centre-State coordination, tribunals, or parliamentary oversight, aspirants should maintain concise three-line notes containing: (1) Institutional Context, (2) Constitutional Basis, and (3) Balanced Way Forward.',
      'For Prelims readiness, examine statutory composition, appointment authority, removal criteria, and appellate jurisdiction. For Mains readiness, evaluate administrative capacity, citizen-centric delivery, and committee recommendations.',
    ],
    keyTakeaways: [
      'Always map current governance topics directly to GS-II syllabus subheadings.',
      'Separate factual statutory details (Prelims) from institutional reform perspectives (Mains).',
      'Restrict daily note-making to issue-based synthesis rather than copying newspaper prose.',
    ],
    examPaperRelevance: 'GS Paper II — Polity, Constitution & Governance',
    category: 'Daily Current Affairs',
    tags: ['GS-II', 'Polity', 'Note Making', 'Development Sample'],
    publishedAt: new Date('2026-12-20T08:00:00.000Z'),
    readingTimeMinutes: 4,
    pdfUrl: '/downloads/rankastra-sample-daily-governance-brief.pdf',
    isSample: true,
    isPublished: true,
    authorName: 'RankAstra Academic Desk (Sample)',
  },
  {
    slug: 'sample-weekly-digest-economic-indicators-methodology',
    title: 'Development Sample: Weekly Current Affairs Consolidation for Macro-Economic Themes (GS-III)',
    excerpt:
      'Sample weekly consolidation template showing how to connect fiscal policy concepts, monetary transmission and external sector stability for Prelims and Mains.',
    content: [
      'Disclaimer: This is a development sample digest demonstrating RankAstra’s weekly thematic consolidation structure.',
      'Weekly consolidation bridges the gap between fragmented daily reading and exam-ready retention. Grouping macro-economic topics once a week reveals underlying cause-and-effect chains across inflation management, fiscal glide paths, and capital formation.',
      'Begin each weekly review by revising static terminology—such as core vs headline inflation, revenue vs capital expenditure multipliers, and current account dynamics—before reviewing contemporary policy debates.',
      'Conclude your weekly study block with two timed practice exercises: five concept-based MCQs and one 150-word analytical Mains paragraph.',
    ],
    keyTakeaways: [
      'Consolidate economic reading weekly by theme rather than chronologically.',
      'Link every policy measure back to foundational NCERT & macro-economic definitions.',
      'Reinforce retention with immediate 150-word synthesis practice.',
    ],
    examPaperRelevance: 'GS Paper III — Indian Economy & Development',
    category: 'Weekly Current Affairs',
    tags: ['GS-III', 'Economy', 'Weekly Digest', 'Development Sample'],
    publishedAt: new Date('2026-12-18T08:00:00.000Z'),
    readingTimeMinutes: 5,
    pdfUrl: '/downloads/rankastra-sample-weekly-digest.pdf',
    isSample: true,
    isPublished: true,
    authorName: 'RankAstra Academic Desk (Sample)',
  },
  {
    slug: 'sample-monthly-international-relations-compilation-guide',
    title: 'Development Sample: Monthly International Relations & Multilateral Diplomacy Matrix',
    excerpt:
      'Sample monthly compilation framework for structuring bilateral ties, regional groupings and strategic autonomy themes across GS-II International Relations.',
    content: [
      'Disclaimer: This entry is a clearly labelled development sample demonstrating monthly Current Affairs structure.',
      'International Relations in UPSC CSE tests analytical maturity over chronological recall. Rather than memorising summit dates, aspirants should build a clean thematic matrix covering neighbourhood relations, major-power engagement, multilateral reform, and India’s developmental diplomacy.',
      'Under each bilateral or multilateral relationship, track four stable pillars: Strategic & Security Cooperation, Trade & Connectivity Corridors, Energy & Technology Partnerships, and Shared Multilateral Platforms.',
      'Monthly revision works best when paired with blank-map practice for chokepoints, bordering nations, and regional corridors.',
    ],
    keyTakeaways: [
      'Organise IR notes across four repeatable pillars instead of event logs.',
      'Integrate geography map work alongside diplomatic developments for Prelims.',
      'Maintain balanced, non-partisan analytical framing for Mains answers.',
    ],
    examPaperRelevance: 'GS Paper II — International Relations',
    category: 'Monthly Current Affairs',
    tags: ['GS-II', 'International Relations', 'Monthly Review', 'Development Sample'],
    publishedAt: new Date('2026-12-15T08:00:00.000Z'),
    readingTimeMinutes: 6,
    pdfUrl: '/downloads/rankastra-sample-monthly-ir-matrix.pdf',
    isSample: true,
    isPublished: true,
    authorName: 'RankAstra Academic Desk (Sample)',
  },
  {
    slug: 'sample-prelims-focus-environment-mapping-checklist',
    title: 'Development Sample: Prelims Focus — Static-to-Current Integration in Environment & Ecology',
    excerpt:
      'Sample Prelims Focus note explaining how to cross-verify protected areas, statutory acts and biodiversity conventions without clutter.',
    content: [
      'Disclaimer: This guide is a development sample illustrating the Prelims Focus module format.',
      'In UPSC Prelims, Environment and Geography questions frequently combine static legislative provisions with spatial awareness. Aspirants often lose marks not from lack of reading, but from confusing statutory categories under different Indian laws.',
      'Create a side-by-side comparison table distinguishing National Parks, Wildlife Sanctuaries, Conservation Reserves, Community Reserves, Biosphere Reserves, and Ramsar Wetlands across legal basis, permissible human activity, and notification authority.',
      'Revise high-yield tables twice in the final 60 days preceding Prelims using active recall rather than passive re-reading.',
    ],
    keyTakeaways: [
      'Distinguish statutory origin vs international designation for every protected category.',
      'Use comparative tables to eliminate factual overlap under exam time pressure.',
      'Verify geographic river basins and state boundaries alongside protected areas.',
    ],
    examPaperRelevance: 'UPSC Prelims — General Studies Paper I (Environment)',
    category: 'Prelims Focus',
    tags: ['Prelims', 'Environment', 'Revision Matrix', 'Development Sample'],
    publishedAt: new Date('2026-12-12T08:00:00.000Z'),
    readingTimeMinutes: 5,
    pdfUrl: '',
    isSample: true,
    isPublished: true,
    authorName: 'RankAstra Academic Desk (Sample)',
  },
  {
    slug: 'sample-mains-focus-answer-structuring-directives',
    title: 'Development Sample: Mains Focus — Decoding UPSC Question Directives & Multi-Dimensional Structuring',
    excerpt:
      'Sample Mains Focus module breaking down how Examine, Critically Analyse, Discuss and Elucidate dictate structure and word allocation.',
    content: [
      'Disclaimer: This article is a development sample illustrating the Mains Focus answer-writing framework.',
      'A high-scoring Mains answer begins with accurate decoding of the directive word. Treating "Critically Examine" identically to "Elucidate" leads to unbalanced arguments and missed analytical marks.',
      'Structure every 10-marker (150 words) within 7 minutes using: a crisp 2-line contextual introduction, 3–4 sharp subheaded analytical points substantiated with constitutional/committee/data anchors, and a constructive 2-line conclusion.',
      'For 15-markers (250 words), preserve clear visual hierarchy with concise subheadings, stakeholder dimensions (social, economic, administrative, ethical), and measured critique.',
    ],
    keyTakeaways: [
      'Match paragraph balance directly to the directive verb in the question.',
      'Keep introductions under 25–30 words and directly aligned to the core demand.',
      'Focus on time-bound clarity (7 mins for 10M; 11 mins for 15M) over ornamental language.',
    ],
    examPaperRelevance: 'UPSC Mains — General Studies Papers I–IV',
    category: 'Mains Focus',
    tags: ['Mains', 'Answer Writing', 'Directives', 'Development Sample'],
    publishedAt: new Date('2026-12-10T08:00:00.000Z'),
    readingTimeMinutes: 5,
    pdfUrl: '/downloads/rankastra-sample-mains-structuring.pdf',
    isSample: true,
    isPublished: true,
    authorName: 'RankAstra Academic Desk (Sample)',
  },
  {
    slug: 'sample-editorial-analysis-reading-methodology',
    title: 'Development Sample: Editorial Analysis — Extracting Balanced Arguments from Newspaper Op-Eds',
    excerpt:
      'Sample methodology guide on converting long-form editorials into neutral, multi-stakeholder Mains arguments without adopting partisan tone.',
    content: [
      'Disclaimer: This guide is a clearly labelled development sample demonstrating RankAstra’s Editorial Analysis layout.',
      'Newspaper editorials frequently express strong viewpoints suited to public debate, whereas UPSC Mains rewards measured administrative objectivity. Reading editorials effectively requires filtering rhetoric into structured policy trade-offs.',
      'Divide your editorial reading notebook into three columns: Core Policy Issue, Arguments Supporting Reform, and Implementation Risks / Counter-Perspectives.',
      'Limit daily newspaper and editorial analysis to 45–60 focused minutes so static core subjects and answer practice receive their rightful share of your study day.',
    ],
    keyTakeaways: [
      'Convert opinionated commentary into neutral administrative trade-offs.',
      'Capture institutional names, committee insights, and constitutional principles rather than rhetoric.',
      'Enforce a strict 45–60 minute daily boundary on editorial reading.',
    ],
    examPaperRelevance: 'GS Papers II, III, IV & Essay Paper',
    category: 'Editorial Analysis',
    tags: ['Editorial Analysis', 'Essay', 'Reading Strategy', 'Development Sample'],
    publishedAt: new Date('2026-12-06T08:00:00.000Z'),
    readingTimeMinutes: 4,
    pdfUrl: '',
    isSample: true,
    isPublished: true,
    authorName: 'RankAstra Academic Desk (Sample)',
  },
];

export interface SeedResource {
  slug: string;
  title: string;
  description: string;
  category: ResourceCategory;
  examRelevance: string;
  formatLabel: string;
  fileSizeLabel: string;
  downloadUrl: string;
  previewHighlights: string[];
  isSample: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export const SEED_RESOURCES: SeedResource[] = [
  {
    slug: 'sample-upsc-cse-integrated-syllabus-checklist',
    title: 'Development Sample: UPSC CSE Prelims & Mains Syllabus Checklist',
    description:
      'Structured topic-by-topic checklist covering Prelims Paper I & II and Mains GS Papers I–IV to help track first-reading, revision and test coverage.',
    category: 'UPSC Syllabus',
    examRelevance: 'UPSC CSE Prelims & Mains',
    formatLabel: 'PDF Guide (Sample)',
    fileSizeLabel: '14 KB',
    downloadUrl: '/downloads/rankastra-sample-upsc-syllabus-checklist.pdf',
    previewHighlights: [
      'Line-by-line micro-topic breakdown for Prelims and GS I–IV',
      'First reading, revision cycle and test readiness checkboxes',
      'Clear linkage between static syllabus themes and current affairs',
    ],
    isSample: true,
    isPublished: true,
    sortOrder: 1,
  },
  {
    slug: 'sample-essential-upsc-booklist-guide',
    title: 'Development Sample: Minimalist Core Booklist & Source Discipline Guide',
    description:
      'A focused, clutter-free reference guide outlining single-source discipline across History, Polity, Economy, Geography, Environment and Ethics.',
    category: 'Recommended Booklists',
    examRelevance: 'UPSC CSE & State PCS',
    formatLabel: 'PDF Guide (Sample)',
    fileSizeLabel: '13 KB',
    downloadUrl: '/downloads/rankastra-sample-booklist-guide.pdf',
    previewHighlights: [
      'One core text per subject philosophy to prevent source overload',
      'Guidance on pairing NCERT foundations with standard reference books',
      'Common pitfalls repeaters encounter with redundant study material',
    ],
    isSample: true,
    isPublished: true,
    sortOrder: 2,
  },
  {
    slug: 'sample-ncert-foundation-reading-order',
    title: 'Development Sample: NCERT Stage-Wise Reading Sequence (Class VI–XII)',
    description:
      'Recommended reading sequence for foundational NCERTs tailored for beginners, college students and aspirants transitioning into standard texts.',
    category: 'NCERT Preparation',
    examRelevance: 'Beginners & Foundation Stage',
    formatLabel: 'PDF Guide (Sample)',
    fileSizeLabel: '13 KB',
    downloadUrl: '/downloads/rankastra-sample-ncert-roadmap.pdf',
    previewHighlights: [
      'Subject-wise priority matrix across History, Geography, Polity & Economy',
      'How to extract conceptual clarity without creating bulky verbatim notes',
      'Suggested 6-to-8 week foundation sprint schedule',
    ],
    isSample: true,
    isPublished: true,
    sortOrder: 3,
  },
  {
    slug: 'sample-mains-answer-writing-template',
    title: 'Development Sample: Mains Answer Writing Structure & Self-Audit Sheet',
    description:
      'Practical evaluation rubric and structured practice sheet designed to build clarity, subheading discipline and time control in 150/250-word answers.',
    category: 'Answer Writing Practice',
    examRelevance: 'UPSC Mains & State PCS Mains',
    formatLabel: 'PDF Worksheet (Sample)',
    fileSizeLabel: '13 KB',
    downloadUrl: '/downloads/rankastra-sample-answer-writing-sheet.pdf',
    previewHighlights: [
      '10-marker (7 min) and 15-marker (11 min) structural templates',
      '8-point self-audit rubric covering relevance, substantiation and presentation',
      'Directive-word response checklist for GS Papers I–IV',
    ],
    isSample: true,
    isPublished: true,
    sortOrder: 4,
  },
  {
    slug: 'sample-integrated-prelims-mains-strategy',
    title: 'Development Sample: 12-Month Integrated Prelims + Mains Preparation Blueprint',
    description:
      'A phase-wise preparation strategy balancing static completion, optional subject pacing, answer writing and Prelims test calibration.',
    category: 'Preparation Strategies',
    examRelevance: 'Full-Time & Working Aspirants',
    formatLabel: 'PDF Blueprint (Sample)',
    fileSizeLabel: '13 KB',
    downloadUrl: '/downloads/rankastra-sample-12month-strategy.pdf',
    previewHighlights: [
      'Phase 1: Core Foundations & Optional Subject launch',
      'Phase 2: Mains consolidation & timed answer evaluation',
      'Phase 3: Dedicated Prelims consolidation and mock test analysis',
    ],
    isSample: true,
    isPublished: true,
    sortOrder: 5,
  },
  {
    slug: 'sample-daily-study-timetable-templates',
    title: 'Development Sample: Daily Study Timetable Templates (Full-Time & Working/College)',
    description:
      'Two realistic daily scheduling frameworks—an 8–9 hour full-time block plan and a 4–5 hour college/working aspirant plan—built around deep focus.',
    category: 'Study Timetables',
    examRelevance: 'All Preparation Levels',
    formatLabel: 'PDF Planner (Sample)',
    fileSizeLabel: '13 KB',
    downloadUrl: '/downloads/rankastra-sample-study-timetable.pdf',
    previewHighlights: [
      'Time-blocked slots separating static core, current affairs and daily revision',
      'Dedicated weekly buffer slot for backlog clearance and mock tests',
      'Realistic daily rest and consistency rules to prevent burnout',
    ],
    isSample: true,
    isPublished: true,
    sortOrder: 6,
  },
  {
    slug: 'sample-high-yield-revision-notes-framework',
    title: 'Development Sample: 3-Layer Revision Notes Framework (Polity & History)',
    description:
      'Sample methodology sheet demonstrating how to condense heavy static chapters into 1-page rapid revision cards before Prelims and Mains.',
    category: 'Revision Notes',
    examRelevance: 'Prelims & Mains Revision Phase',
    formatLabel: 'PDF Framework (Sample)',
    fileSizeLabel: '13 KB',
    downloadUrl: '/downloads/rankastra-sample-revision-framework.pdf',
    previewHighlights: [
      '1-3-7-21 spaced revision cadence tailored to UPSC memory load',
      'Sample condensed matrix layout for Constitutional Bodies & Modern History',
      'Error-log integration after every mock test review',
    ],
    isSample: true,
    isPublished: true,
    sortOrder: 7,
  },
];
