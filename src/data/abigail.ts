export type WipeDirection = 'ltr' | 'rtl' | 'btt' | 'diag-tr-bl' | 'diag-tl-br' | 'diag-bl-tr';

export interface SectionMeta {
  id: string;
  label: string;
  bg: string;
  cloudFill: string;
  cloudStroke: string;
  dark: boolean;
  wipeOut: WipeDirection;
  followCam: boolean;
  scrollWeight: number;
}

/**
 * 10 Flat Solid Editorial Color Fields (ZERO gradients!)
 * Weighted scroll budget gives lush breathing room to the 4 Follow-Cam leaps
 * and the 4-era rotating 2.5D APAC Globe on Career Path.
 */
export const SECTIONS: SectionMeta[] = [
  { id: 'cover',    label: 'Cover',          bg: '#FFF6F0', cloudFill: '#FFFFFF', cloudStroke: '#E4D3C8', dark: false, wipeOut: 'ltr',        followCam: true,  scrollWeight: 1.40 },
  { id: 'about',    label: 'About',          bg: '#E8F3FC', cloudFill: '#FFFFFF', cloudStroke: '#C6DCF0', dark: false, wipeOut: 'rtl',        followCam: false, scrollWeight: 1.00 },
  { id: 'career',   label: 'Career Path',    bg: '#FFF6F0', cloudFill: '#FFFFFF', cloudStroke: '#E4D3C8', dark: false, wipeOut: 'btt',        followCam: true,  scrollWeight: 2.55 },
  { id: 'awards',   label: 'Awards',         bg: '#F6D9E1', cloudFill: '#FFF9FA', cloudStroke: '#E2B8C4', dark: false, wipeOut: 'diag-tr-bl', followCam: true,  scrollWeight: 1.35 },
  { id: 'pantene',  label: 'Pantene',        bg: '#FDF3DE', cloudFill: '#FFFFFF', cloudStroke: '#E6DBC2', dark: false, wipeOut: 'ltr',        followCam: false, scrollWeight: 1.00 },
  { id: 'maggi',    label: 'Maggi',          bg: '#FFF6F0', cloudFill: '#FFFFFF', cloudStroke: '#E4D3C8', dark: false, wipeOut: 'diag-tl-br', followCam: false, scrollWeight: 1.00 },
  { id: 'wins',     label: 'Top Wins',       bg: '#E8F3FC', cloudFill: '#FFFFFF', cloudStroke: '#C6DCF0', dark: false, wipeOut: 'btt',        followCam: true,  scrollWeight: 1.35 },
  { id: 'speaking', label: 'Speaking',       bg: '#18181A', cloudFill: '#242529', cloudStroke: '#383A42', dark: true,  wipeOut: 'rtl',        followCam: false, scrollWeight: 1.00 },
  { id: 'mind',     label: 'Strategic Mind', bg: '#F6D9E1', cloudFill: '#FFF9FA', cloudStroke: '#E2B8C4', dark: false, wipeOut: 'diag-bl-tr', followCam: true,  scrollWeight: 1.30 },
  { id: 'connect',  label: 'Connect',        bg: '#18181A', cloudFill: '#242529', cloudStroke: '#383A42', dark: true,  wipeOut: 'ltr',        followCam: false, scrollWeight: 0.70 }
];

export interface CareerEra {
  id: string;
  city: string;
  country: string;
  span: string;
  lat: number;
  lon: number;
  theme: 'dark' | 'light';
  roles: { period: string; role: string; company: string }[];
}

/**
 * Strictly verbatim copy extracted directly from Abigail_Abad_Work_Portfolio.pdf-3.pdf.pptx
 */
export const ABIGAIL = {
  cover: {
    eyebrow: 'INTEGRATED MEDIA & BRAND STRATEGY LEADER · AGENCY & CLIENT-SIDE APAC EXPERTISE',
    name: 'Abigail Abad',
    subtitle: 'portfolio',
    markets: '11+ Years · Philippines · Thailand · South Korea',
    role: 'Integrated Media Lead, Nestlé Philippines'
  },
  about: {
    quote: '“I build media strategies that don’t just tell stories — they drive results.”',
    fullName: 'Maria Abigail Abad',
    role: 'Integrated Media Lead, Nestlé Philippines',
    greeting: 'Hi, I’m Abby.',
    bio: '11+ years leading media and brand strategy across East and Southeast Asia — both agency and client-side. I currently lead integrated media strategy for Nestlé Philippines across 3 business units and 8+ brands, building on a track record with global brands including P&G, Samsung, AB InBev, ZEISS, and Nestlé. Known for cross-functional leadership, data-led decisions, and connecting media investment to business results.',
    pillars: [
      {
        title: 'Data-Led Operator',
        color: '#FCE0D6',
        body: 'I’ve led pilots, built ROI simulations, and delivered results under pressure across 5 markets.'
      },
      {
        title: 'Stakeholder & Agency Leadership',
        color: '#DCEBFA',
        body: 'I align cross-functional teams and regional partners around one clear media narrative.'
      },
      {
        title: 'Client-Side Media Ownership',
        color: '#FBEBC8',
        body: 'Sole media lead directing strategy, planning, and agency execution across a multi-brand portfolio.'
      },
      {
        title: 'Media × Ecommerce Mindset',
        color: '#D8F2E4',
        body: 'I build the bridge between brand storytelling and shopper action, from full-funnel planning to retail media.'
      }
    ]
  },
  career: {
    eyebrow: 'CAREER PATH',
    title: '11+ Years Across APAC',
    stats: [
      { value: '7', label: 'Roles' },
      { value: '4', label: 'Companies' },
      { value: '3', label: 'Countries' }
    ],
    subtitle: 'Agency and client-side experience across the Philippines, Thailand, and South Korea — Mediacom rebranded to EssenceMediacom in 2022, same organization.',
    quote: '“Each move added a new market, a new muscle — from agency craft to client-side ownership.”',
    eras: [
      {
        id: 'manila-2',
        city: 'Manila',
        country: 'Philippines',
        span: 'Oct 2025 – Present',
        lat: 14.6,
        lon: 121.0,
        theme: 'dark',
        roles: [
          { period: 'Oct 2025 – Present · Manila', role: 'Integrated Media Lead', company: 'Nestlé Philippines' }
        ]
      },
      {
        id: 'seoul',
        city: 'Seoul',
        country: 'South Korea',
        span: 'Mar 2022 – Oct 2025',
        lat: 37.56,
        lon: 126.98,
        theme: 'light',
        roles: [
          { period: 'Jan 2024 – Oct 2025 · Seoul', role: 'Associate Media Director', company: 'EssenceMediacom' },
          { period: 'Mar 2022 – Jan 2024 · Seoul', role: 'Senior Manager', company: 'EssenceMediacom' }
        ]
      },
      {
        id: 'bangkok',
        city: 'Bangkok',
        country: 'Thailand',
        span: 'Nov 2017 – Mar 2022',
        lat: 13.75,
        lon: 100.5,
        theme: 'dark',
        roles: [
          { period: 'Jul 2020 – Mar 2022 · Bangkok', role: 'Senior Manager · Category Planning Lead, P&G Haircare', company: 'Mediacom' },
          { period: 'Nov 2017 – Jul 2020 · Bangkok', role: 'Senior Planner', company: 'Mediacom' }
        ]
      },
      {
        id: 'manila-1',
        city: 'Manila',
        country: 'Philippines',
        span: 'Jun 2015 – Nov 2017',
        lat: 14.6,
        lon: 121.0,
        theme: 'light',
        roles: [
          { period: 'Feb – Nov 2017 · Manila', role: 'Sr. Integrated Comms Specialist', company: 'Huddle Room Inc.' },
          { period: 'Jun 2015 – Jan 2017 · Manila', role: 'Media Planner & Buyer', company: 'Starcom Mediavest' }
        ]
      }
    ] as CareerEra[],
    education: [
      'Cum Laude, BA Mass Communication (Advertising) — St. Scholastica’s College Manila',
      'PANA × AIM Brand & Marketing Manager Development Program (in progress) · PANA Brand Academy'
    ]
  },
  awards: {
    title: 'Awards & Recognitions',
    subtitle: '8 recognitions across P&G, GroupM, and EssenceMediacom',
    items: [
      { title: 'FY18/19 P&G Global Rising Star', detail: 'Awarded by Mediacom Global', tint: '#FFFDF9' },
      { title: 'Thailand P&G Planning Honor Roll', detail: 'FY19/20 · Recognized by the P&G Media Team', tint: '#FDF2DC' },
      { title: 'Youngest AMD', detail: 'EssenceMediacom, Seoul', tint: '#E6F2FC' },
      { title: 'Best Foreign Hire', detail: 'EssenceMediacom, Seoul', tint: '#FFFDF9' },
      { title: 'GroupM Emmie — Power of One', detail: 'Awardee', tint: '#E4F6EC' },
      { title: 'GroupM Emmie — We Are Pioneers', detail: 'Awardee', tint: '#EFE6FC' },
      { title: 'GroupM Credibility Awardee', detail: 'GroupM', tint: '#FDF2DC' },
      { title: 'New Business Wins', detail: 'Asahi, Overwatch, and ZEISS', tint: '#FFFDF9' }
    ]
  },
  pantene: {
    eyebrow: 'Work in the Spotlight',
    title: 'Pantene’s “See Beauty Not Gender” Campaign',
    subtitle: 'One of my proudest and most successful brand achievements',
    campaign: 'Full-funnel, multi-platform activation · Beauty Brand (Pantene TH)',
    markets: 'Thailand · APAC showcase',
    role: 'Led strategic media planning and orchestration for one of the boldest Haircare campaigns in APAC during its time.',
    challenge: 'Reignite brand talkability by redefining beauty standards — positioning Pantene as a bold, inclusive brand that celebrates strength not just in appearance, but in acceptance.',
    metrics: [
      { value: '#1', label: 'Twitter Trend' },
      { value: '20M+', label: 'Cumulative video views in just 2 months' },
      { value: '357M+', label: 'Engagements across platforms (highest in P&G TH)' },
      { value: '3× Bronze', label: 'Thai Adman & MAAT Awards' }
    ],
    highlights: [
      'Free feature on top FTV channels',
      'Featured in a Cannes Lions Case Study · Covered by international magazines and news across Asia and the West',
      'Widely shared by major LGBTQ+ communities and global celebrities'
    ]
  },
  maggi: {
    eyebrow: 'CASE STUDY · NESTLÉ PHILIPPINES',
    title: 'Get Pasko (Christmas) Ready with Maggi',
    subtitle: 'A creator-first YouTube ecosystem that turned a festive cluster into a cultural phenomenon — media lead for a campaign that won awards nationally and internationally.',
    approach: 'Facing category contraction, Maggi’s “One More Dish” Noche Buena Relay swapped traditional endorsements for authentic creator storytelling — pairing A-list talent with top YouTube creators in a mobile-first, algorithm-driven content ecosystem built to dominate the Pasko season.',
    metrics: [
      { value: '+130 bps', label: 'Increase in overall brand power' },
      { value: '+2.3%', label: 'Volume growth' },
      { value: '203', label: 'All-time high brand salience index' },
      { value: '60%', label: 'Unique Reach' }
    ],
    awards: [
      'YouTube Works Awards Philippines — Best of Festive Winner · 4 category runner-up placements',
      'Marketing Excellence Awards Philippines — Gold, AI-Powered Storytelling · Silver, TV/Video Marketing Excellence',
      'Mobex Awards APAC (Singapore) — Silver, Best Use of Display Advertising · Bronze, Best Use of Personalization'
    ],
    caption: 'From the actual campaign deck, presented at YouTube Brand Spotlight'
  },
  wins: {
    eyebrow: '4 FLAGSHIP WINS · 2 ORGANIZATIONS',
    title: 'Top Wins That Matter',
    subtitle: 'Highlights of high-impact work that made a difference — strategic milestones across Nestlé Philippines and EssenceMediacom Korea that defined my growth and impact.',
    items: [
      {
        title: 'Project Jigsaw',
        org: 'Nestlé Philippines',
        theme: 'dark' as const,
        body: 'Street-level targeting linking offline sales data to media investment — 3× ROI.'
      },
      {
        title: 'Digital SOV 2.0',
        org: 'Nestlé Philippines',
        theme: 'light' as const,
        body: 'Nestlé’s first cross-BU dashboard tracking digital share of voice and creative insights.'
      },
      {
        title: 'Scaled Team, Doubled Revenue',
        org: 'EssenceMediacom Korea',
        theme: 'light' as const,
        body: 'Grew EssenceMediacom Korea team from 7 to 10 while securing new clients (Asahi, Overwatch, ZEISS).'
      },
      {
        title: 'Piloted Media × Ecommerce Synergy',
        org: 'EssenceMediacom Korea',
        theme: 'dark' as const,
        body: 'Achieved 2×–3.5× ROAS improvement, optimized full-funnel strategy across EssenceMediacom Korea.'
      }
    ]
  },
  speaking: {
    eyebrow: 'THOUGHT LEADERSHIP',
    title: 'Industry Voice & Speaking',
    quote: '“From boardroom to brand stage — sharing what full-funnel media planning looks like in practice.”',
    items: [
      {
        title: 'YouTube Brand Spotlight, Speaker',
        body: 'Invited to present the Get Pasko Ready case study to advertisers and marketers across the Philippines at Google’s YouTube Brand Spotlight event.'
      },
      {
        title: 'Nestlé × Meta Summit 2026 — Lead & SPOC',
        body: 'Led the first-ever Nestlé × Meta Summit, “Igniting the Engines for Growth,” with Meta and agency partners — sole internal point of contact for ~200 attendees.'
      },
      {
        title: 'Spark Edge: Winning Attention in the Age of Distraction',
        body: 'Internal talk delivered to Nestlé Marketing on how the creator economy is reshaping media planning and attention.'
      }
    ]
  },
  mind: {
    title: 'Inside My Strategic Mind',
    subtitle: 'Examples of insight-driven reports that informed strategic decisions and accelerated business outcomes',
    reports: [
      {
        title: 'Consumer Mapping',
        image: './images/report-consumer.jpeg'
      },
      {
        title: 'Digital to Ecommerce Correlation & Reactivity Report',
        image: './images/report-reactivity.jpeg',
        gallery: ['./images/report-reactivity.jpeg', './images/report-correlation.jpeg']
      },
      {
        title: 'Analysis of Reach Progression and Plateau Point',
        image: './images/report-reach-progression.jpeg'
      }
    ]
  },
  connect: {
    title: 'What Drives Me Now?',
    statement: 'I’m excited to take on roles that blend brand strategy, digital media, and performance — especially where I can drive end-to-end growth across markets and platforms.',
    exploreTitle: 'What I’m Ready to Explore',
    explore: [
      'Expanding deeper into eCommerce × media synergy',
      'Taking on regional or multi-market leadership opportunities',
      'Championing growth through people leadership and transformation projects',
      'Working with bold teams that value insight-driven innovation and purposeful storytelling',
      'Leading brand management or cross-functional strategy roles that drive both equity and impact'
    ],
    cta: 'Let’s build something bold together.',
    openTo: 'Regional Brand Lead · Media Director',
    basedIn: 'Manila, Philippines — open to relocate',
    email: 'mariaabigail.abad@yahoo.com',
    phone: '+63 956 083 1684',
    phoneHref: 'tel:+639560831684',
    linkedin: 'https://www.linkedin.com/in/abigailabad',
    linkedinLabel: 'linkedin.com/in/abigailabad'
  }
};
