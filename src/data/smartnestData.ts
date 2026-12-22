export interface SolutionItem {
  id: string;
  routeSlug: 'knx' | 'wireless' | 'security' | 'water';
  videoSrc: string;
  eyebrow: string;
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  colSpanClass: string;
  aspectClass: string;
  overview: string;
  capabilities: string[];
  compatibleEcosystems: string[];
  idealFor: string;
}

export interface SectorItem {
  id: string;
  eyebrow: string;
  summary: string;
  title: string;
  image?: string;
  imageAlt: string;
  artworkVariant?: 'hotel' | 'hospital';
  overview: string;
  deliverables: string[];
}

export interface CredentialItem {
  eyebrow: string;
  value: string;
  description: string;
  tabular?: boolean;
}

export interface TestimonialItem {
  id: number;
  quote: string;
  author: string;
  location: string;
}

export interface PartnerProductItem {
  id: string;
  name: string;
  role: string;
  howItWorks: string;
  image?: string;
  isDraft?: boolean;
}

export interface PartnerItem {
  slug: string;
  name: string;
  highlight?: boolean;
  colSpanClass?: string;
  role: string;
  products?: PartnerProductItem[];
  workingModelNote?: string;
}

export interface KnxLayerItem {
  id: string;
  label: string;
  title: string;
  description: string;
  highlights: string[];
}

export const BRAND_IMAGES = {
  heroVilla: '/assets/aistudio/hero-banner_8c48bfe9.webp',
  knxFeature: '/src/assets/images/knx_feature_1797874609799.webp',
  ctaVilla: '/src/assets/images/cta_villa_hires_1797875247525.webp',
};

export const CREDENTIALS: CredentialItem[] = [
  {
    eyebrow: 'KNX CERTIFIED',
    value: 'Partner No. 153229',
    description: 'Official KNX Partner No. 153229.',
    tabular: true,
  },
  {
    eyebrow: 'ECOSYSTEM BRANDS',
    value: '500+ Brands',
    description: 'Interoperable technology ecosystem.',
    tabular: true,
  },
  {
    eyebrow: 'ENERGY EFFICIENCY',
    value: 'Up to 30%',
    description: 'Potential energy savings with KNX automation.',
    tabular: true,
  },
  {
    eyebrow: 'CUSTOMISED SOLUTIONS',
    value: 'Tailored Architecture',
    description: 'Residential, commercial and hospitality applications.',
    tabular: false,
  },
];

export const SOLUTIONS: SolutionItem[] = [
  {
    id: 'knx-smart-automation',
    routeSlug: 'knx',
    videoSrc: '/videos/knx.mp4',
    eyebrow: '01 — KNX SMART AUTOMATION',
    title: 'Unified Architectural Control',
    summary:
      'Intelligent control for lighting, climate, curtains, energy and integrated building systems.',
    image: '/src/assets/images/solution_knx_1797874608403.webp',
    imageAlt:
      'Luxury minimalist living room with KNX wall touch panel and automated linen curtains',
    colSpanClass: 'md:col-span-7',
    aspectClass: 'aspect-[16/10]',
    overview:
      'Built on the ISO/IEC 14543 global open standard, our wired KNX backbone unifies every subsystem inside a residence or building without relying on fragile cloud hubs.',
    capabilities: [
      'DALI & dimming architectural lighting scenes',
      'Automated curtains, blinds, and solar shading schedules',
      'Multi-zone HVAC & VRV climate integration',
      'ETS-commissioned wall touch panels and mobile visualization',
      'Real-time energy metering and load optimization',
    ],
    compatibleEcosystems: ['KNX', 'GVS', 'GM', 'ARISS'],
    idealFor: 'New-build villas, duplex residences, and flagship commercial interiors',
  },
  {
    id: 'wireless-gate-automation',
    routeSlug: 'wireless',
    videoSrc: '/videos/wireless.mp4',
    eyebrow: '02 — WIRELESS & GATE AUTOMATION',
    title: 'Effortless Arrival & Retrofit',
    summary:
      'Smart switches, wireless controls, automated gates, voice integration and video doorbells.',
    image: '/src/assets/images/solution_wireless_gate_1797874610304.webp',
    imageAlt:
      'Contemporary white villa entrance with automated architectural driveway gate',
    colSpanClass: 'md:col-span-5',
    aspectClass: 'aspect-[4/3] md:aspect-[4/3.6]',
    overview:
      'Upgrade completed homes and gated residences with minimal rewiring. Pair crisp arrival lighting and motorized driveway gates with responsive wireless wall controls.',
    capabilities: [
      'Sliding and swing automated entrance gate motors',
      'Arrival night-scene triggering on gate opening',
      'Retrofit wireless touch switches and dimmer modules',
      'Voice assistant and mobile app integration',
      'Intercom and smart video doorbell connectivity',
    ],
    compatibleEcosystems: ['TUYA', 'LUMI', 'ONETOUCH', 'GM'],
    idealFor: 'Existing villas, renovations, and independent homes seeking fast installation',
  },
  {
    id: 'intelligent-security',
    routeSlug: 'security',
    videoSrc: '/videos/security.mp4',
    eyebrow: '03 — INTELLIGENT SECURITY',
    title: 'Discreet Perimeter Protection',
    summary:
      'Biometric smart locks, intrusion alarms, video doorbells and intelligent CCTV surveillance.',
    image: '/src/assets/images/solution_security_1797874611567.webp',
    imageAlt:
      'Minimalist brushed-steel biometric smart lock on an architectural oak entrance door',
    colSpanClass: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
    overview:
      'Architectural security that blends quietly into timber, stone, and glass. Monitor entrances, receive verified intrusion alerts, and control guest access from anywhere.',
    capabilities: [
      'Biometric fingerprint, PIN, RFID, and mobile smart locks',
      'Wireless Grade-2 intrusion and perimeter sensor networks',
      'Edge-AI CCTV surveillance with smart motion classification',
      'Video door phones with two-way remote answering',
      'Automated deterrence lighting when away mode is armed',
    ],
    compatibleEcosystems: ['YALE', 'HIKVISION', 'AJAX', 'ONETOUCH'],
    idealFor: 'Primary family residences, vacation villas, offices, and clinics',
  },
  {
    id: 'automatic-water-control',
    routeSlug: 'water',
    videoSrc: '/videos/water.mp4',
    eyebrow: '04 — AUTOMATIC WATER CONTROL',
    title: 'Precision Resource Management',
    summary:
      'Smart tank monitoring, automatic pump operation and dry-run protection.',
    image: '/src/assets/images/solution_water_1797874610603.webp',
    imageAlt:
      'Serene minimalist courtyard with reflecting water basin and limestone paving',
    colSpanClass: 'md:col-span-7',
    aspectClass: 'aspect-[16/10]',
    overview:
      'Eliminate overflow wastage and manual pump switching with dependable automated water level control engineered specifically for Indian residential and multi-tank setups.',
    capabilities: [
      'Overhead and underground sump tank level sensing',
      'Automatic pump start/stop based on threshold levels',
      'Built-in dry-run and voltage surge pump protection',
      'Manual override and scheduling controls',
      'Overflow prevention and low-water alerts',
    ],
    compatibleEcosystems: ['NAREEN ELECTRIC', 'KNX', 'TUYA'],
    idealFor: 'Independent villas, apartment associations, hotels, and campuses',
  },
];

export const KNX_FEATURES: string[] = [
  'ISO/IEC 14543 certified technology.',
  '500+ interoperable ecosystem brands.',
  'Potential energy savings of up to 30%.',
  'ETS-programmed automation.',
  'KNX Partner No. 153229.',
];

export const KNX_LAYERS: KnxLayerItem[] = [
  {
    id: 'lighting',
    label: 'Lighting & DALI',
    title: 'Daylight-responsive architectural scenes',
    description:
      'Combine DALI-2 dimming, tunable white fixtures, and motion presence detectors so rooms adapt naturally from morning daylight to evening relaxation.',
    highlights: [
      'Flicker-free 1%–100% dimming curves',
      'One-touch Welcome, Dining, and Away scenes',
      'Presence-triggered corridor and staircase lighting',
    ],
  },
  {
    id: 'climate',
    label: 'Climate & Shading',
    title: 'Coordinated comfort without waste',
    description:
      'Pair motorized linen curtains and exterior blinds with zone-by-zone AC gateways so solar heat gain is reduced before rooms warm up.',
    highlights: [
      'Direct VRV/VRF and split-AC protocol integration',
      'Automated sunrise and sunset curtain schedules',
      'Window-open interlocks to pause cooling automatically',
    ],
  },
  {
    id: 'energy',
    label: 'Energy & Metering',
    title: 'Measurable efficiency up to 30%',
    description:
      'Track circuit-level power draw across lighting, HVAC, and appliances, applying automated setback schedules when spaces are unoccupied.',
    highlights: [
      'Occupancy-driven setback for unused rooms',
      'All-Off master control at main entrances',
      'Historical consumption insights for facility teams',
    ],
  },
  {
    id: 'ets',
    label: 'ETS Engineering',
    title: 'Commissioned for long-term reliability',
    description:
      'Every SmartNest KNX installation is formally engineered and documented in ETS software, ensuring clean future expansion across 500+ certified manufacturers.',
    highlights: [
      'No vendor lock-in across global KNX hardware',
      'Decentralized peer-to-peer bus with zero single point of failure',
      'Complete project backup handed over to the owner',
    ],
  },
];

export const SECTORS: SectorItem[] = [
  {
    id: 'commercial',
    eyebrow: 'COMMERCIAL AUTOMATION',
    title: 'Commercial & Corporate Spaces',
    summary:
      'Smart office lighting, DALI daylight harvesting, HVAC scheduling, energy monitoring and access control.',
    image: '/src/assets/images/sector_commercial_1797874612665.webp',
    imageAlt:
      'Bright contemporary corporate office lobby with daylight-harvesting linear lighting',
    overview:
      'Engineered to reduce operational energy overhead while elevating occupant comfort across offices, showrooms, and boardrooms.',
    deliverables: [
      'DALI daylight harvesting and occupancy dimming',
      'Automated HVAC zoning and after-hours setback',
      'Boardroom AV and lighting scene integration',
      'Role-based access control and CCTV surveillance',
    ],
  },
  {
    id: 'hotel',
    eyebrow: 'HOTEL AUTOMATION',
    title: 'Hospitality & Guest Suites',
    summary:
      'Guest room management, keycard occupancy control, automated curtains, DND/MUR panels and personalised lighting scenes.',
    image: '/src/assets/images/sector_hotel_hires_1797875043329.webp',
    imageAlt:
      'Minimalist luxury boutique hotel suite in bright daylight with bedside smart glass panel',
    overview:
      'Deliver calm, intuitive guest experiences from first entry while automatically conserving energy whenever suites are vacant.',
    deliverables: [
      'GRMS keycard and door-sensor occupancy logic',
      'Bedside glass touch panels with master lighting control',
      'Illuminated exterior DND / Make-Up-Room indicators',
      'Automated sheer and blackout curtain welcome choreography',
    ],
  },
  {
    id: 'hospital',
    eyebrow: 'HOSPITAL AUTOMATION',
    title: 'Healthcare & Recovery Environments',
    summary:
      'Touchless access, climate management, circadian lighting and intelligent security.',
    image: '/src/assets/images/sector_hospital_1797875042467.webp',
    imageAlt:
      'Bright calm private healthcare suite with circadian warm-white lighting',
    overview:
      'Support patient comfort, clinical hygiene, and round-the-clock operational reliability across clinics, diagnostic centers, and private wards.',
    deliverables: [
      'Touchless corridor and consultation-room access',
      'Circadian tunable lighting for patient recovery suites',
      'Precision temperature and air-quality scheduling',
      'Restricted-zone access control and video monitoring',
    ],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 0,
    quote:
      'Honestly, the best decision we made for our villa in Hosur. The automated entrance gate and night lighting scenes when we arrive home after dark are so convenient. Raghul and Tamilvanan explained everything patiently.',
    author: 'Soundarya Selvaraj',
    location: 'Hosur',
  },
  {
    id: 1,
    quote:
      'We got KNX touch switches and AC climate integration for our duplex home in Indiranagar. The team configured the ETS programming perfectly. Super responsive local support whenever we need tweaks.',
    author: 'Shivakumar Swamy',
    location: 'Bengaluru',
  },
  {
    id: 2,
    quote:
      'Water pump automation saved us so much hassle! No more climbing upstairs to check tank levels or worrying about overflow. SmartNest did a very clean installation at our HSR home.',
    author: 'Venkatesh Goud',
    location: 'Bengaluru',
  },
  {
    id: 3,
    quote:
      'Installed smart locks, video door phone, and Edge-AI CCTV cameras. My family feels 100% secure whether we are at home or traveling outside Hosur. Highly recommend SmartNest!',
    author: 'Dr. Ananthakrishnan M.',
    location: 'Hosur',
  },
  {
    id: 4,
    quote:
      'Our home cinema room and motorized curtain automation work like magic with voice commands. The smooth dimming transition during movie mode is top tier!',
    author: 'Divya Ramanathan',
    location: 'Bengaluru',
  },
  {
    id: 5,
    quote:
      'Automated our 3-floor office space in Koramangala with energy sensors and attendance access controls. Cut our monthly electricity bill by almost 22%. Excellent commercial solution!',
    author: 'Chandrashekar Raju',
    location: 'Bengaluru',
  },
  {
    id: 6,
    quote:
      'Very polite founders and skilled technicians. They delivered customized KNX lighting keypads that match our interior design theme perfectly.',
    author: 'Natesan K.',
    location: 'Hosur',
  },
];

export const PARTNERS: PartnerItem[] = [
  {
    slug: 'gvs',
    name: 'GVS',
    role: 'KNX actuators, glass touch panels, and hospitality GRMS hardware',
  },
  {
    slug: 'gm',
    name: 'GM',
    role: 'Architectural switches, modular wiring devices, and lighting control',
  },
  {
    slug: 'lumi',
    name: 'LUMI',
    role: 'Wireless smart home controllers and lighting automation modules',
  },
  {
    slug: 'onetouch',
    name: 'ONETOUCH',
    role: 'Video door phones, intercom systems, and smart access panels',
  },
  {
    slug: 'hikvision',
    name: 'HIKVISION',
    role: 'Edge-AI CCTV surveillance, NVRs, and perimeter security',
  },
  {
    slug: 'yale',
    name: 'YALE',
    role: 'Biometric digital door locks and residential access hardware',
  },
  {
    slug: 'knx',
    name: 'KNX',
    highlight: true,
    role: 'Global ISO/IEC 14543 open standard — Partner No. 153229',
  },
  {
    slug: 'nareen-electric',
    name: 'NAREEN ELECTRIC',
    colSpanClass: 'col-span-1 sm:col-span-2 lg:col-span-2',
    role: 'Automatic water level controllers, pump automation, and dry-run protection',
  },
  {
    slug: 'ajax',
    name: 'AJAX',
    role: 'Wireless Grade-2 intrusion detection and perimeter alarm systems',
    products: [
      {
        id: 'ajax-hub',
        name: 'Wireless alarm hub',
        role: 'Central control unit coordinating connected security devices across the property.',
        howItWorks:
          'Receives encrypted wireless signals from detectors, triggers sirens when an alarm is raised, and sends alerts to paired mobile devices.',
        isDraft: true,
      },
      {
        id: 'ajax-door-window-detector',
        name: 'Door/window detector',
        role: 'Perimeter contact sensor monitoring entry doors and window frames.',
        howItWorks:
          'Detects separation between the sensor and magnet when an armed door or window opens, reporting the event to the alarm hub immediately.',
        isDraft: true,
      },
      {
        id: 'ajax-siren',
        name: 'Siren',
        role: 'Audible and visual deterrence device for indoor or outdoor perimeter protection.',
        howItWorks:
          'Sounds a loud alarm and flashes its indicator when signaled by the hub during an intrusion event or system arming confirmation.',
        isDraft: true,
      },
    ],
  },
  {
    slug: 'tuya',
    name: 'TUYA',
    role: 'Connected wireless IoT retrofit ecosystem and voice integration',
  },
  {
    slug: 'ariss',
    name: 'ARISS',
    role: 'Architectural automation accessories and intelligent control modules',
  },
];

export const CONTACT_INFO = {
  phonePrimary: '+91 63840 79529',
  phoneSecondary: '+91 96559 52225',
  telHref: 'tel:+916384079529',
  whatsappHref: 'https://wa.me/916384079529',
  email: 'smartnest5030@gmail.com',
  management: 'Raghul S & Tamilvanan B',
  locations: 'Hosur · Bengaluru · India',
  website: 'https://www.smartnests.in/',
};

export const CONSULTATION_SOLUTIONS = [
  'KNX Smart Automation',
  'Wireless & Gate Automation',
  'Intelligent Security',
  'Automatic Water Control',
  'Commercial Automation',
  'Hotel / Hospitality',
  'Hospital / Healthcare',
];
