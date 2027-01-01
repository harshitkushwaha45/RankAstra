import { ArticleCategory, MentorshipPlanData, PlanSlug, ResourceCategory } from '@/types';

const cleanEnv = (value: string | undefined): string => (value || '').trim();

export interface SubjectMaterialItem {
  title: string;
  summary: string;
  url?: string;
}

export interface SubjectItem {
  slug: string;
  title: string;
  paperTag: string;
  description: string;
  materials: SubjectMaterialItem[];
}

export interface NavLinkItem {
  label: string;
  to: string;
}

export interface ComparisonRow {
  feature: string;
  foundation: string;
  edge: string;
  pinnacle: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SITE_CONFIG = {
  brand: {
    name: 'RankAstra',
    tagline: "The Aspirant's Edge",
    subtitle: 'UPSC CSE | State PCS | Current Affairs | Mentorship',
    description:
      'Personalised UPSC CSE and State PCS mentorship platform focused on structured preparation roadmaps, answer writing feedback and dedicated one-to-one guidance.',
    siteUrl: cleanEnv(import.meta.env.VITE_SITE_URL) || 'https://rankastra.in',
    paymentsEnabled: cleanEnv(import.meta.env.VITE_PAYMENTS_ENABLED).toLowerCase() === 'true',
  },

  founder: {
    name: 'Dr. Piyush Kumar Maurya',
    designation: 'Founder & UPSC Mentor, RankAstra',
    shortDesignation: 'Founder & UPSC Mentor',
    verifiedCredentials: [
      {
        label: 'Ph.D. Scholar',
        detail: 'International Studies, Jawaharlal Nehru University (JNU)',
      },
      {
        label: 'UGC-NET / JRF',
        detail: 'History',
      },
      {
        label: '7 UPSC Mains Appearances',
        detail: 'Consistent Mains stage exposure across multiple attempts',
      },
      {
        label: '3 UPSC Interview Appearances',
        detail: 'Personality Test & DAF preparation experience',
      },
    ],
    academicAssociationsNote:
      'Previously taught on major Indian civil services learning platforms including Unacademy, StudyIQ, and Gradeup (now BYJU’S). Listed strictly to describe prior teaching background and does not imply institutional partnership or endorsement.',
    platformAssociations: ['Unacademy', 'StudyIQ', "Gradeup (now BYJU'S)"],
    biography: [
      'Dr. Piyush Kumar Maurya founded RankAstra with a focused academic conviction: civil services aspirants need honest diagnosis, disciplined source selection and consistent one-to-one accountability rather than fragmented mass lectures.',
      'A Ph.D. Scholar in International Studies at Jawaharlal Nehru University (JNU) and a UGC-NET/JRF qualifier in History, he combines rigorous academic grounding with first-hand examination familiarity drawn from 7 UPSC Mains appearances and 3 UPSC Interview appearances.',
      'Having previously taught aspirants across platforms such as Unacademy, StudyIQ and Gradeup (now BYJU’S), he designed RankAstra around personalised mentorship plans tailored for beginners, working aspirants, Prelims and Mains candidates, and Interview-stage candidates.',
    ],
  },

  contact: {
    email: cleanEnv(import.meta.env.VITE_CONTACT_EMAIL) || 'iasrankastra@gmail.com',
    phone: cleanEnv(import.meta.env.VITE_CONTACT_PHONE) || '+91 85279 38247',
    phoneHref: 'tel:+918527938247',
    emailHref: 'mailto:iasrankastra@gmail.com',
    whatsappNumber: cleanEnv(import.meta.env.VITE_WHATSAPP_NUMBER) || '918527938247',
    whatsappBaseUrl: 'https://wa.me/918527938247',
    address: cleanEnv(import.meta.env.VITE_OFFICE_ADDRESS),
    officeHours: cleanEnv(import.meta.env.VITE_OFFICE_HOURS),
  },

  social: [
    { key: 'youtube', label: 'YouTube', url: cleanEnv(import.meta.env.VITE_SOCIAL_YOUTUBE) },
    { key: 'instagram', label: 'Instagram', url: cleanEnv(import.meta.env.VITE_SOCIAL_INSTAGRAM) },
    { key: 'linkedin', label: 'LinkedIn', url: cleanEnv(import.meta.env.VITE_SOCIAL_LINKEDIN) },
    { key: 'telegram', label: 'Telegram', url: cleanEnv(import.meta.env.VITE_SOCIAL_TELEGRAM) },
  ].filter((item) => item.url.length > 0),

  navigation: [
    { label: 'Home', to: '/' },
    { label: 'About Us', to: '/about' },
    { label: 'Mentorship', to: '/mentorship' },
    { label: 'Subjects', to: '/subjects' },
    { label: 'PYQ Practice', to: '/pyq' },
    { label: 'Store', to: '/store' },
    { label: 'Resources', to: '/resources' },
    { label: 'Contact', to: '/contact' },
  ] as NavLinkItem[],

  subjects: [
    {
      slug: 'geography',
      title: 'Geography',
      paperTag: 'Prelims & GS-I',
      description: 'Physical, Indian & World Geography concepts, mapping and resource distribution.',
      materials: [],
    },
    {
      slug: 'history',
      title: 'History',
      paperTag: 'Prelims & GS-I',
      description: 'Ancient, Medieval, Modern Indian History and Post-Independence consolidation.',
      materials: [],
    },
    {
      slug: 'indian-polity',
      title: 'Indian Polity',
      paperTag: 'Prelims & GS-II',
      description: 'Indian Constitution, Parliamentary institutions, Governance and Federalism.',
      materials: [],
    },
    {
      slug: 'environment',
      title: 'Environment',
      paperTag: 'Prelims & GS-III',
      description: 'Ecology, biodiversity conservation, climate conventions and environmental laws.',
      materials: [],
    },
    {
      slug: 'economics',
      title: 'Economics',
      paperTag: 'Prelims & GS-III',
      description: 'Macroeconomics, monetary & fiscal policy, banking and inclusive development.',
      materials: [],
    },
    {
      slug: 'past-and-culture',
      title: 'Past & Culture',
      paperTag: 'Prelims & GS-I',
      description: 'Indian heritage, art forms, architecture, literature and cultural traditions.',
      materials: [],
    },
    {
      slug: 'international-relations',
      title: 'International Relations',
      paperTag: 'GS Paper II',
      description: 'India and its neighbourhood, bilateral ties and multilateral institutions.',
      materials: [],
    },
    {
      slug: 'science-and-technology',
      title: 'Science & Technology',
      paperTag: 'Prelims & GS-III',
      description: 'Space, defence, biotechnology, digital infrastructure and emerging technologies.',
      materials: [],
    },
  ] as SubjectItem[],

  resourcesMenuItems: [
    { label: 'Study Resources Library', to: '/resources', description: 'Syllabus, booklists, NCERT & timetables' },
    { label: 'Current Affairs Desk', to: '/current-affairs', description: 'Daily, weekly, monthly & editorial briefs' },
    { label: 'FAQs', to: '/faq', description: 'Mentorship plans, languages & policies' },
  ],

  trustIndicators: [
    {
      title: 'True 1-on-1 Mentorship',
      description: 'Direct individual guidance tailored to your background and attempt timeline.',
    },
    {
      title: 'Cancel Anytime, No Lock-in',
      description: 'Transparent monthly plans and clear terms without rigid lock-in contracts.',
    },
    {
      title: 'Result-Focused Preparation',
      description: 'Structured study targets, answer feedback and milestone tracking.',
    },
  ],

  whyChooseFeatures: [
    {
      step: '01',
      title: 'Diagnostic Assessment',
      description: 'Understand your current preparation level and identify gaps.',
      iconName: 'ClipboardCheck' as const,
    },
    {
      step: '02',
      title: 'Personalised Roadmap',
      description: 'Get a preparation strategy tailored to your goals.',
      iconName: 'Route' as const,
    },
    {
      step: '03',
      title: 'One-to-One Mentorship',
      description: 'Receive individual attention and dedicated guidance.',
      iconName: 'Users' as const,
    },
    {
      step: '04',
      title: 'Answer Writing Support',
      description: 'Improve answer quality through structured feedback.',
      iconName: 'FilePenLine' as const,
    },
    {
      step: '05',
      title: 'Progress Tracking',
      description: 'Monitor performance and preparation milestones.',
      iconName: 'BarChart3' as const,
    },
    {
      step: '06',
      title: 'Booklist & Resource Library',
      description: 'Access curated preparation resources and study guidance.',
      iconName: 'BookOpenCheck' as const,
    },
  ],

  howItWorksSteps: [
    {
      number: '01',
      title: 'Choose Your Mentorship Plan',
      description:
        'Review Foundation, Edge and Pinnacle based on your preparation stage and submit an enquiry to begin.',
    },
    {
      number: '02',
      title: 'Complete Your Diagnostic Assessment',
      description:
        'Share your attempt history, educational background, optional subject and syllabus coverage to identify core gaps.',
    },
    {
      number: '03',
      title: 'Receive Your Personalised Study Roadmap',
      description:
        'Get a calibrated study plan, streamlined booklist and realistic weekly milestones aligned to your available study hours.',
    },
    {
      number: '04',
      title: 'Start Mentorship and Track Your Progress',
      description:
        'Attend scheduled one-to-one mentor sessions, submit Mains answers for review and monitor steady improvement.',
    },
  ],

  plans: [
    {
      slug: 'foundation',
      name: 'RankAstra Foundation',
      shortName: 'Foundation',
      subtitle: 'Build Strong Foundations',
      priceInr: 999,
      billingPeriod: 'month',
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
      themeVariant: 'light',
      sortOrder: 1,
    },
    {
      slug: 'edge',
      name: 'RankAstra Edge',
      shortName: 'Edge',
      subtitle: 'Accelerate Your Preparation',
      priceInr: 2499,
      billingPeriod: 'month',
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
      themeVariant: 'ivory-gold',
      sortOrder: 2,
    },
    {
      slug: 'pinnacle',
      name: 'RankAstra Pinnacle',
      shortName: 'Pinnacle',
      subtitle: 'Complete Guidance for Rank Aspirants',
      priceInr: 14999,
      billingPeriod: '6-months',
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
      themeVariant: 'navy-gold',
      sortOrder: 3,
    },
  ] as MentorshipPlanData[],

  planComparison: [
    {
      feature: 'Pricing & Billing Period',
      foundation: '₹999 / Month',
      edge: '₹2,499 / Month',
      pinnacle: '₹14,999 / 6 Months',
    },
    {
      feature: 'One-to-One Mentor Sessions',
      foundation: '1 Session / Month',
      edge: '2 Sessions / Month',
      pinnacle: '4 Sessions / Month',
    },
    {
      feature: 'Mains Answer Reviews',
      foundation: 'Answer Writing Workshop',
      edge: '4 Answer Reviews / Month',
      pinnacle: '8 Answer Reviews / Month',
    },
    {
      feature: 'Full-Length Tests',
      foundation: '—',
      edge: '1 Test / Month',
      pinnacle: '2 Tests / Month',
    },
    {
      feature: 'Doubt Resolution',
      foundation: 'Peer Group & Weekly Doubt Session',
      edge: 'Priority within 24 Hours',
      pinnacle: 'Priority Mentor Booking & 24-Hr Resolution',
    },
    {
      feature: 'Study Roadmap & Targets',
      foundation: 'Basic Preparation Roadmap',
      edge: 'Personalised Study Targets',
      pinnacle: 'Prelims + Mains Integrated Planning',
    },
    {
      feature: 'Current Affairs Support',
      foundation: 'Guidance on Sources',
      edge: 'Weekly Current Affairs Digest',
      pinnacle: 'Weekly Digest + Integrated Revision',
    },
    {
      feature: 'Progress & Performance Tracking',
      foundation: 'Monthly Progress Card',
      edge: 'Performance Tracking',
      pinnacle: 'Detailed Monthly Performance Analysis',
    },
    {
      feature: 'Interview & DAF Guidance',
      foundation: '—',
      edge: '—',
      pinnacle: 'Mock Interview & DAF Review',
    },
    {
      feature: 'Language Support & Resource Library',
      foundation: 'Hindi & English + Resource Library',
      edge: 'Hindi & English + Resource Library',
      pinnacle: 'Hindi & English + Resource Library',
    },
  ] as ComparisonRow[],

  articleCategories: [
    'All',
    'Daily Current Affairs',
    'Weekly Current Affairs',
    'Monthly Current Affairs',
    'Prelims Focus',
    'Mains Focus',
    'Editorial Analysis',
  ] as ('All' | ArticleCategory)[],

  resourceCategories: [
    'All',
    'UPSC Syllabus',
    'Previous Year Questions',
    'Recommended Booklists',
    'NCERT Preparation',
    'Answer Writing Practice',
    'Preparation Strategies',
    'Study Timetables',
    'Revision Notes',
  ] as ('All' | ResourceCategory)[],

  faqs: [
    {
      id: 'what-is-rankastra',
      question: 'What is RankAstra?',
      answer:
        'RankAstra – The Aspirant’s Edge is a personalised UPSC CSE and State PCS mentorship platform founded by Dr. Piyush Kumar Maurya. It focuses on true one-to-one mentorship, diagnostic assessment, structured roadmaps, answer writing support, progress tracking and curated study guidance.',
    },
    {
      id: 'who-can-join',
      question: 'Who can join the mentorship program?',
      answer:
        'Aspirants preparing for UPSC Civil Services Examination (CSE) and State PCS examinations across any stage can join. Programs are structured for beginners, college students, working aspirants, Prelims and Mains candidates, repeaters and Interview-stage aspirants.',
    },
    {
      id: 'how-mentorship-works',
      question: 'How does one-to-one mentorship work?',
      answer:
        'After choosing a plan and submitting an enquiry, you complete a diagnostic assessment covering your current preparation level, sources and goals. Based on that diagnosis, you receive a tailored preparation roadmap, scheduled one-to-one mentor sessions, periodic review targets and structured feedback.',
    },
    {
      id: 'best-for-beginners',
      question: 'Which mentorship plan is best for beginners?',
      answer:
        'RankAstra Foundation (₹999 / Month) is designed specifically for beginners, early-stage aspirants and college students. It includes 1 mentor session per month, peer group and weekly doubt sessions, an answer writing workshop, source guidance, a basic roadmap, a monthly progress card and booklist access.',
    },
    {
      id: 'languages-supported',
      question: 'Is mentorship available in Hindi and English?',
      answer:
        'Yes. Hindi and English language support is built into RankAstra mentorship across all plans, and you can specify your preferred medium (English, Hindi or Bilingual) when submitting your enquiry.',
    },
    {
      id: 'mains-answer-evaluation',
      question: 'How are Mains answers evaluated?',
      answer:
        'In RankAstra Edge (4 Mains answer reviews per month) and RankAstra Pinnacle (8 Mains answer reviews per month), submitted answers are reviewed with structured feedback on question demand, conceptual clarity, presentation and scope for improvement. Foundation plan members receive guided Answer Writing Workshops.',
    },
    {
      id: 'cancel-mentorship',
      question: 'Can I cancel my mentorship?',
      answer:
        'Yes. RankAstra emphasizes transparent, no-lock-in mentorship. Monthly plans can be discontinued without long-term lock-in, and complete cancellation terms are outlined in our Cancellation and Refund Policy.',
    },
    {
      id: 'college-students',
      question: 'Is the program suitable for college students?',
      answer:
        'Yes. RankAstra Foundation is structured with college students and early-stage aspirants in mind, helping you build NCERT clarity, select limited standard sources and develop answer writing habits without disrupting academic schedules.',
    },
    {
      id: 'pinnacle-inclusions',
      question: 'What is included in the Pinnacle plan?',
      answer:
        'RankAstra Pinnacle (₹14,999 / 6 Months) includes 4 mentor sessions per month, 8 Mains answer reviews per month, 2 full-length tests per month, Mock Interview & DAF review, priority mentor booking, personalised revision strategy, Prelims + Mains integrated planning, detailed monthly performance analysis and all Edge plan features.',
    },
    {
      id: 'contact-mentor',
      question: 'How can I contact the mentor?',
      answer:
        'You can submit your details directly through the Contact Us page or click any plan selection button to open the structured mentorship enquiry form. Once configured direct channels such as WhatsApp or email are active, they also appear in the Contact section and footer.',
    },
  ] as FaqItem[],
};

export const PLAN_MAP: Record<PlanSlug, MentorshipPlanData> = {
  foundation: SITE_CONFIG.plans[0],
  edge: SITE_CONFIG.plans[1],
  pinnacle: SITE_CONFIG.plans[2],
};
