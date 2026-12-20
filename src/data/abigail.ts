export type WipeDirection = 'ltr' | 'rtl' | 'btt' | 'diag-tr-bl' | 'diag-tl-br' | 'diag-bl-tr';

export interface SectionMeta {
  id: string;
  bg: string;
  cloudFill: string;
  cloudStroke: string;
  dark: boolean;
  wipeOut: WipeDirection;
}

/**
 * 10 Flat Solid Editorial Color Fields (ZERO gradients!)
 * Mapped 1:1 to Abigail Abad's portfolio deck (Slides 1–8, 10, 11; Slide 9 Tools removed).
 */
export const SECTIONS: SectionMeta[] = [
  { id: 'cover',    bg: '#FFF6F0', cloudFill: '#FFFFFF', cloudStroke: '#E6D6CC', dark: false, wipeOut: 'ltr' },
  { id: 'about',    bg: '#E8F3FC', cloudFill: '#FFFFFF', cloudStroke: '#CBE0F2', dark: false, wipeOut: 'rtl' },
  { id: 'career',   bg: '#FFF6F0', cloudFill: '#FFFFFF', cloudStroke: '#E6D6CC', dark: false, wipeOut: 'btt' },
  { id: 'awards',   bg: '#F6D9E1', cloudFill: '#FFF9FA', cloudStroke: '#E4BDC8', dark: false, wipeOut: 'diag-tr-bl' },
  { id: 'pantene',  bg: '#FDF3DE', cloudFill: '#FFFFFF', cloudStroke: '#EAE0C8', dark: false, wipeOut: 'ltr' },
  { id: 'maggi',    bg: '#FFF6F0', cloudFill: '#FFFFFF', cloudStroke: '#E6D6CC', dark: false, wipeOut: 'diag-tl-br' },
  { id: 'wins',     bg: '#E8F3FC', cloudFill: '#FFFFFF', cloudStroke: '#CBE0F2', dark: false, wipeOut: 'btt' },
  { id: 'speaking', bg: '#18181A', cloudFill: '#242529', cloudStroke: '#35373D', dark: true,  wipeOut: 'rtl' },
  { id: 'mind',     bg: '#F6D9E1', cloudFill: '#FFF9FA', cloudStroke: '#E4BDC8', dark: false, wipeOut: 'diag-bl-tr' },
  { id: 'connect',  bg: '#18181A', cloudFill: '#242529', cloudStroke: '#35373D', dark: true,  wipeOut: 'ltr' }
];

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
        body: 'I’ve led pilots, built ROI simulations, and delivered results under pressure across 5 markets.'
      },
      {
        title: 'Stakeholder & Agency Leadership',
        body: 'I align cross-functional teams and regional partners around one clear media narrative.'
      },
      {
        title: 'Client-Side Media Ownership',
        body: 'Sole media lead directing strategy, planning, and agency execution across a multi-brand portfolio.'
      },
      {
        title: 'Media × Ecommerce Mindset',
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
    roles: [
      { period: 'Oct 2025 – Present · Manila', role: 'Integrated Media Lead', company: 'Nestlé Philippines' },
      { period: 'Jan 2024 – Oct 2025 · Seoul', role: 'Associate Media Director', company: 'EssenceMediacom' },
      { period: 'Mar 2022 – Jan 2024 · Seoul', role: 'Senior Manager', company: 'EssenceMediacom' },
      { period: 'Jul 2020 – Mar 2022 · Bangkok', role: 'Senior Manager · Category Planning Lead, P&G Haircare', company: 'Mediacom' },
      { period: 'Nov 2017 – Jul 2020 · Bangkok', role: 'Senior Planner', company: 'Mediacom' },
      { period: 'Feb – Nov 2017 · Manila', role: 'Sr. Integrated Comms Specialist', company: 'Huddle Room Inc.' },
      { period: 'Jun 2015 – Jan 2017 · Manila', role: 'Media Planner & Buyer', company: 'Starcom Mediavest' }
    ],
    education: [
      'Cum Laude, BA Mass Communication (Advertising) — St. Scholastica’s College Manila',
      'PANA × AIM Brand & Marketing Manager Development Program (in progress) · PANA Brand Academy'
    ]
  },
  awards: {
    title: 'Awards & Recognitions',
    subtitle: '8 recognitions across P&G, GroupM, and EssenceMediacom',
    items: [
      { title: 'FY18/19 P&G Global Rising Star', detail: 'Awarded by Mediacom Global' },
      { title: 'Thailand P&G Planning Honor Roll', detail: 'FY19/20 · Recognized by the P&G Media Team' },
      { title: 'Youngest AMD', detail: 'EssenceMediacom, Seoul' },
      { title: 'Best Foreign Hire', detail: 'EssenceMediacom, Seoul' },
      { title: 'GroupM Emmie — Power of One', detail: 'Awardee' },
      { title: 'GroupM Emmie — We Are Pioneers', detail: 'Awardee' },
      { title: 'GroupM Credibility Awardee', detail: 'GroupM' },
      { title: 'New Business Wins', detail: 'Asahi, Overwatch, and ZEISS' }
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
        body: 'Street-level targeting linking offline sales data to media investment — 3× ROI.'
      },
      {
        title: 'Digital SOV 2.0',
        org: 'Nestlé Philippines',
        body: 'Nestlé’s first cross-BU dashboard tracking digital share of voice and creative insights.'
      },
      {
        title: 'Scaled Team, Doubled Revenue',
        org: 'EssenceMediacom Korea',
        body: 'Grew EssenceMediacom Korea team from 7 to 10 while securing new clients (Asahi, Overwatch, ZEISS).'
      },
      {
        title: 'Piloted Media × Ecommerce Synergy',
        org: 'EssenceMediacom Korea',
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
        image: './images/report-reactivity.jpeg'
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
