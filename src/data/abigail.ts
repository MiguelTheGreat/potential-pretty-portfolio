export interface SkyPalette {
  top: [number, number, number];
  mid: [number, number, number];
  low: [number, number, number];
  horizon: [number, number, number];
  cloudLit: [number, number, number];
  cloudShade: [number, number, number];
  sun: [number, number, number];
  dark: boolean;
}

export interface ChapterMeta {
  id: string;
  shortLabel: string;
  city: string;
  country: string;
  coords: string;
  mood: string;
  cameraHint: string;
  wipeCaption?: string;
  palette: SkyPalette;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'departure',
    shortLabel: 'Manila',
    city: 'Manila',
    country: 'Philippines',
    coords: '14°35′ N',
    mood: 'Morning Departure',
    cameraHint: 'Hero 3/4 Nose View',
    wipeCaption: 'Left → Right Cloud Curtain · Climbing over the Archipelago',
    palette: {
      top: [224, 239, 252],
      mid: [246, 245, 240],
      low: [254, 232, 202],
      horizon: [252, 208, 160],
      cloudLit: [255, 253, 249],
      cloudShade: [224, 212, 204],
      sun: [255, 224, 166],
      dark: false
    }
  },
  {
    id: 'about',
    shortLabel: 'About',
    city: 'Archipelago Sky',
    country: 'Southeast Asia',
    coords: '16°10′ N',
    mood: 'High-Altitude Overview',
    cameraHint: 'Top-Down Bird’s-Eye Wing View',
    wipeCaption: 'Top-Right → Bottom-Left Slipstream · Mapping 11+ Years Across APAC',
    palette: {
      top: [218, 236, 250],
      mid: [242, 244, 248],
      low: [251, 224, 212],
      horizon: [246, 198, 180],
      cloudLit: [255, 252, 250],
      cloudShade: [216, 204, 210],
      sun: [255, 220, 188],
      dark: false
    }
  },
  {
    id: 'journey',
    shortLabel: 'APAC Path',
    city: 'Manila · Bangkok · Seoul',
    country: '3 Countries · 7 Roles',
    coords: '11+ Years',
    mood: 'Chase-Cam Ascent',
    cameraHint: 'Rear Tail Chase-Cam View',
    wipeCaption: 'Bottom → Top Vertical Sky-Climb · Arriving in Bangkok',
    palette: {
      top: [246, 214, 224],
      mid: [252, 232, 224],
      low: [252, 220, 196],
      horizon: [244, 192, 174],
      cloudLit: [255, 250, 248],
      cloudShade: [230, 188, 198],
      sun: [255, 214, 192],
      dark: false
    }
  },
  {
    id: 'pantene',
    shortLabel: 'Bangkok',
    city: 'Bangkok',
    country: 'Thailand · P&G Pantene',
    coords: '13°45′ N',
    mood: 'Golden Hour Spotlight',
    cameraHint: 'Belly-Up Low-Angle Flyover',
    wipeCaption: 'Right → Left Crosswind Sweep · Flying Home for Pasko',
    palette: {
      top: [252, 236, 214],
      mid: [250, 216, 182],
      low: [244, 178, 134],
      horizon: [228, 136, 102],
      cloudLit: [255, 248, 236],
      cloudShade: [226, 168, 142],
      sun: [255, 206, 128],
      dark: false
    }
  },
  {
    id: 'wins',
    shortLabel: 'Flagship Wins',
    city: 'Manila & Seoul',
    country: 'Nestlé PH · EssenceMediacom KR',
    coords: '4 Flagship Wins',
    mood: '360° Orbital Plane Tour',
    cameraHint: '360° Orbital Camera Tour',
    wipeCaption: 'Corkscrew Climb · Entering Twilight Stage',
    palette: {
      top: [238, 234, 252],
      mid: [249, 236, 232],
      low: [252, 210, 184],
      horizon: [238, 168, 146],
      cloudLit: [255, 250, 246],
      cloudShade: [216, 192, 208],
      sun: [255, 216, 172],
      dark: false
    }
  },
  {
    id: 'speaking',
    shortLabel: 'Speaking',
    city: 'Seoul & Manila Stage',
    country: 'Google · Meta · Nestlé',
    coords: '37°33′ N',
    mood: 'Twilight Wingtip View',
    cameraHint: 'Wingtip & Cockpit Close-Up',
    wipeCaption: 'Diagonal Twilight Ascent · Inside the Strategic Mind',
    palette: {
      top: [18, 28, 54],
      mid: [30, 50, 82],
      low: [46, 78, 104],
      horizon: [74, 120, 132],
      cloudLit: [172, 214, 224],
      cloudShade: [46, 72, 104],
      sun: [152, 238, 208],
      dark: true
    }
  },
  {
    id: 'systems',
    shortLabel: 'Tools & Mind',
    city: 'Stratosphere Lab',
    country: 'Reach Simulator & Reports',
    coords: 'FL 380',
    mood: 'Starlight Aurora Cruise',
    cameraHint: 'High-Altitude Banking Orbit',
    wipeCaption: 'Curved Sunset Barrel-Arc · Approaching Next Horizon',
    palette: {
      top: [14, 22, 44],
      mid: [24, 42, 74],
      low: [38, 70, 96],
      horizon: [66, 114, 126],
      cloudLit: [164, 210, 220],
      cloudShade: [40, 66, 98],
      sun: [144, 240, 204],
      dark: true
    }
  },
  {
    id: 'horizon',
    shortLabel: 'Connect',
    city: 'Next Horizon',
    country: 'Manila · Open to Relocate',
    coords: 'Boarding Open',
    mood: 'Sunset Runway Approach',
    cameraHint: 'Interactive 3D Plane Tour',
    palette: {
      top: [40, 32, 68],
      mid: [116, 66, 98],
      low: [208, 118, 104],
      horizon: [248, 198, 146],
      cloudLit: [255, 228, 206],
      cloudShade: [166, 98, 116],
      sun: [255, 214, 150],
      dark: true
    }
  }
];

export const ABIGAIL = {
  fullName: 'Maria Abigail Abad',
  displayName: 'Abigail Abad',
  nickname: 'Abby',
  headlineRole: 'Integrated Media & Brand Strategy Leader',
  currentRole: 'Integrated Media Lead, Nestlé Philippines',
  summary:
    '11+ years leading media and brand strategy across East and Southeast Asia — both agency and client-side. Currently directing integrated media strategy for Nestlé Philippines across 3 business units and 8+ brands, building on a track record with P&G, Samsung, AB InBev, ZEISS, and Nestlé.',
  quote: '“I build media strategies that don’t just tell stories — they drive results.”',
  pillars: [
    {
      title: 'Data-Led Operator',
      body: 'Led pilots, built ROI simulations, and delivered measurable outcomes under pressure across 5 markets.'
    },
    {
      title: 'Stakeholder & Agency Leadership',
      body: 'Aligns cross-functional brand teams and regional partners around one clear media narrative.'
    },
    {
      title: 'Client-Side Media Ownership',
      body: 'Sole media lead directing strategy, planning, and agency execution across a multi-brand portfolio.'
    },
    {
      title: 'Media × Ecommerce Mindset',
      body: 'Bridges brand storytelling and shopper action, from full-funnel planning to retail media.'
    }
  ],
  careerRoles: [
    {
      period: 'Oct 2025 – Present',
      city: 'Manila',
      role: 'Integrated Media Lead',
      company: 'Nestlé Philippines',
      note: 'Client-side media ownership across 3 business units & 8+ brands.'
    },
    {
      period: 'Jan 2024 – Oct 2025',
      city: 'Seoul',
      role: 'Associate Media Director',
      company: 'EssenceMediacom Korea',
      note: 'Youngest AMD; grew team 7 → 10 and doubled revenue.'
    },
    {
      period: 'Mar 2022 – Jan 2024',
      city: 'Seoul',
      role: 'Senior Manager',
      company: 'EssenceMediacom Korea',
      note: 'Best Foreign Hire; piloted Media × Ecommerce synergy.'
    },
    {
      period: 'Jul 2020 – Mar 2022',
      city: 'Bangkok',
      role: 'Senior Manager · P&G Haircare Lead',
      company: 'Mediacom Thailand',
      note: 'Category Planning Lead across flagship P&G Haircare.'
    },
    {
      period: 'Nov 2017 – Jul 2020',
      city: 'Bangkok',
      role: 'Senior Planner',
      company: 'Mediacom Thailand',
      note: 'Led Pantene’s “See Beauty Not Gender” APAC showcase.'
    },
    {
      period: 'Feb – Nov 2017',
      city: 'Manila',
      role: 'Sr. Integrated Comms Specialist',
      company: 'Huddle Room Inc.',
      note: 'Cross-channel integrated campaigns.'
    },
    {
      period: 'Jun 2015 – Jan 2017',
      city: 'Manila',
      role: 'Media Planner & Buyer',
      company: 'Starcom Mediavest',
      note: 'Foundation in media craft & buying.'
    }
  ],
  education: [
    'Cum Laude, BA Mass Communication (Advertising) — St. Scholastica’s College Manila',
    'PANA × AIM Brand & Marketing Manager Development Program (in progress) · PANA Brand Academy'
  ],
  pantene: {
    title: 'Pantene’s “See Beauty Not Gender”',
    subtitle: 'Full-funnel, multi-platform activation · Thailand & APAC Showcase',
    role: 'Led strategic media planning and orchestration for one of the boldest haircare campaigns in APAC.',
    challenge:
      'Reignite brand talkability by redefining beauty standards — positioning Pantene as a bold, inclusive brand celebrating strength in acceptance.',
    metrics: [
      { value: '#1', label: 'Twitter Trend from Day 1' },
      { value: '20M+', label: 'Video views in 2 months' },
      { value: '357M+', label: 'Engagements (highest in P&G TH)' },
      { value: '3× Bronze', label: 'Thai Adman & MAAT Awards' }
    ],
    globalNote: 'Featured in a Cannes Lions Case Study, covered by international press across Asia & the West, and earned free features on top FTV channels.'
  },
  awards: [
    'FY18/19 P&G Global Rising Star',
    'Thailand P&G Planning Honor Roll (FY19/20)',
    'Youngest AMD — EssenceMediacom Seoul',
    'Best Foreign Hire — EssenceMediacom',
    'GroupM Emmie — Power of One',
    'GroupM Emmie — We Are Pioneers',
    'GroupM Credibility Awardee',
    'New Business Wins: Asahi, Overwatch & ZEISS'
  ],
  flagshipWins: [
    {
      id: 'maggi',
      short: 'Maggi Pasko',
      title: 'Get Pasko Ready with Maggi',
      org: 'Nestlé Philippines · YouTube Brand Spotlight',
      stat: '+130 bps Brand Power · 203 Salience · 60% Unique Reach',
      desc: 'Swapped traditional endorsements for a creator-first YouTube Noche Buena Relay pairing Kathryn Bernardo with Jujumao & Chef Tatung. Winner of YouTube Works Best of Festive, Marketing Excellence Gold (AI-Powered Storytelling), Silver (TV/Video), and Mobex APAC Silver & Bronze.',
      image: './images/maggi-pasko.jpeg',
      gradient: 'linear-gradient(135deg, #f7cf7f, #dc7841)'
    },
    {
      id: 'jigsaw',
      short: 'Project Jigsaw',
      title: 'Project Jigsaw — Offline-to-Media Precision',
      org: 'Nestlé Philippines',
      stat: '3× ROI via street-level targeting',
      desc: 'Street-level targeting pilot linking granular offline sales data directly to digital media investment, proving measurable incremental lift and 3× return.',
      image: './images/report-reactivity.jpeg',
      gradient: 'linear-gradient(135deg, #f4a99a, #cf5c52)'
    },
    {
      id: 'sov',
      short: 'Digital SOV 2.0',
      title: 'Digital Share of Voice 2.0',
      org: 'Nestlé Philippines',
      stat: 'First cross-BU digital intelligence dashboard',
      desc: 'Architected Nestlé Philippines’ first cross-business-unit dashboard unifying digital share of voice with creative intelligence across 8+ brands.',
      image: './images/report-correlation.jpeg',
      gradient: 'linear-gradient(135deg, #a7d1f5, #5389c9)'
    },
    {
      id: 'korea-scale',
      short: 'Korea Growth',
      title: 'Scaled Team, Doubled Revenue',
      org: 'EssenceMediacom Korea',
      stat: 'Team 7 → 10 · Asahi, Overwatch & ZEISS wins',
      desc: 'Promoted to youngest Associate Media Director in Seoul — expanded the agency team from 7 to 10 while securing major new-business wins across beverage, gaming, and optics.',
      image: './images/report-consumer.jpeg',
      gradient: 'linear-gradient(135deg, #d7c0f6, #8f6fd1)'
    },
    {
      id: 'ecom-synergy',
      short: 'Media × Ecom',
      title: 'Piloted Media × Ecommerce Synergy',
      org: 'EssenceMediacom Korea',
      stat: '2× – 3.5× ROAS improvement',
      desc: 'Optimized full-funnel brand-to-commerce orchestration connecting awareness platforms directly to shopper conversion and retail reactivity.',
      image: './images/report-reactivity.jpeg',
      gradient: 'linear-gradient(135deg, #a5e2c4, #4ca27d)'
    }
  ],
  speaking: [
    {
      title: 'YouTube Brand Spotlight — Speaker',
      venue: 'Google Philippines',
      desc: 'Invited to present the award-winning “Get Pasko Ready with Maggi” case study to advertisers and marketers across the Philippines.',
      image: './images/youtube-spotlight.jpeg'
    },
    {
      title: 'Nestlé × Meta Summit 2026 — Lead & SPOC',
      venue: '“Igniting the Engines for Growth” · ~200 Attendees',
      desc: 'Led the first-ever Nestlé × Meta Summit with Meta and agency partners, serving as sole internal point of contact for ~200 marketing leaders.',
      image: './images/nestle-meta-summit.jpeg'
    },
    {
      title: 'Spark Edge: Winning Attention in the Age of Distraction',
      venue: 'Nestlé Marketing Internal Keynote',
      desc: 'Delivered an actionable blueprint on how the creator economy is reshaping full-funnel media planning and audience attention.',
      image: null
    }
  ],
  reports: [
    {
      title: 'Consumer Mapping',
      caption: 'Blending demographic, online discovery, and offline retail touchpoints into sharp audience portraits.',
      image: './images/report-consumer.jpeg'
    },
    {
      title: 'Digital-to-Ecommerce Reactivity',
      caption: 'Placement-level spending, sales lift, and reactivity heatmaps powering budget shifts.',
      image: './images/report-reactivity.jpeg'
    },
    {
      title: 'Keyword & Channel Correlation',
      caption: 'Quantifying cross-channel spillover between external search, live commerce, and brand demand.',
      image: './images/report-correlation.jpeg'
    }
  ],
  nextHorizon: {
    statement:
      'I’m excited to take on roles that blend brand strategy, digital media, and performance — especially where I can drive end-to-end growth across markets and platforms.',
    focusAreas: [
      'Expanding deeper into eCommerce × media synergy',
      'Regional or multi-market leadership opportunities',
      'People leadership & transformation projects',
      'Insight-driven innovation & purposeful storytelling',
      'Brand management or cross-functional strategy'
    ],
    openTo: 'Regional Brand Lead · Media Director',
    location: 'Manila, Philippines — open to relocate',
    email: 'mariaabigail.abad@yahoo.com',
    phone: '+63 956 083 1684',
    phoneHref: 'tel:+639560831684',
    linkedin: 'https://www.linkedin.com/in/abigailabad',
    linkedinLabel: 'linkedin.com/in/abigailabad'
  }
};
