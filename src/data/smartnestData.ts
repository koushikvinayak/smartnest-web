import ajaxHubImg from '../assets/images/ajax_hub_two_1798019134833.jpg';
import ajaxDoorProtectImg from '../assets/images/ajax_door_protect_1798019135795.jpg';
import ajaxStreetSirenImg from '../assets/images/ajax_street_siren_1798019137519.jpg';
import gvsTouchPanelImg from '../assets/images/gvs_touch_panel_1798019138690.jpg';
import gvsSwitchActuatorImg from '../assets/images/gvs_switch_actuator_1798019136255.jpg';
import gvsPresenceSensorImg from '../assets/images/gvs_presence_sensor_1798019137849.jpg';
import gmTouchSwitchImg from '../assets/images/gm_touch_switch_1798019168247.jpg';
import gmSmartDimmerImg from '../assets/images/gm_smart_dimmer_1798019167650.jpg';
import gmPowerSocketImg from '../assets/images/gm_power_socket_1798019170278.jpg';
import lumiTouchSwitchImg from '../assets/images/lumi_touch_switch_1798019169255.jpg';
import lumiHomeControllerImg from '../assets/images/lumi_home_controller_1798019168392.jpg';
import lumiCurtainControllerImg from '../assets/images/lumi_curtain_controller_1798019167658.jpg';
import onetouchIndoorMonitorImg from '../assets/images/onetouch_indoor_monitor_1798019200835.jpg';
import onetouchOutdoorStationImg from '../assets/images/onetouch_outdoor_station_1798019200948.jpg';
import onetouchAccessPanelImg from '../assets/images/onetouch_access_panel_1798019201444.jpg';
import hikvisionColorVuImg from '../assets/images/hikvision_colorvu_camera_1798019201356.jpg';
import hikvisionNvrImg from '../assets/images/hikvision_acusense_nvr_1798019201656.jpg';
import hikvisionFaceTerminalImg from '../assets/images/hikvision_face_terminal_1798019202842.jpg';
import yalePushPullImg from '../assets/images/yale_push_pull_1798019233982.jpg';
import yaleDeadboltImg from '../assets/images/yale_deadbolt_lock_1798019235919.jpg';
import yaleWifiBridgeImg from '../assets/images/yale_wifi_bridge_1798019233238.jpg';
import knxRoomControllerImg from '../assets/images/knx_room_controller_1798019234916.jpg';
import knxPowerSupplyImg from '../assets/images/knx_power_supply_1798019236009.jpg';
import knxDimmingActuatorImg from '../assets/images/knx_dimming_actuator_1798019237940.jpg';
import narenWlcImg from '../assets/images/naren_wlc_controller_1798019321056.jpg';
import narenDryRunRelayImg from '../assets/images/naren_dry_run_relay_1798019322570.jpg';
import narenLevelSensorImg from '../assets/images/naren_level_sensor_1798019322064.jpg';
import tuyaZigbeeHubImg from '../assets/images/tuya_zigbee_hub_1798019324068.jpg';
import tuyaTouchSwitchImg from '../assets/images/tuya_touch_switch_1798019323644.jpg';
import tuyaIrBlasterImg from '../assets/images/tuya_ir_blaster_1798019323876.jpg';
import arissQuadSwitchImg from '../assets/images/ariss_quad_switch_1798019325815.jpg';
import arissRelayModuleImg from '../assets/images/ariss_relay_module_1798019326372.jpg';
import arissCurtainControllerImg from '../assets/images/ariss_curtain_controller_1798019325459.jpg';
import sectorHomeTheatreImg from '../assets/images/sector_home_theatre_1798101578354.jpg';
import securityAjaxCctvComboImg from '../assets/images/security_ajax_cctv_combo_1798290669689.jpg';

export interface SolutionItem {
  id: string;
  routeSlug: 'knx' | 'wireless' | 'security' | 'water';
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
  specs?: string[];
  isDraft?: boolean;
}

export interface PartnerItem {
  slug: string;
  name: string;
  logo: string;
  blendOnTint?: boolean;
  highlight?: boolean;
  colSpanClass?: string;
  role: string;
  products?: PartnerProductItem[];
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
    eyebrow: '01 — SMART SWITCHES',
    title: 'Unified Architectural Control',
    summary:
      'Intelligent smart switches for lighting, climate, curtains, energy and integrated room scenes.',
    image: '/src/assets/images/solution_knx_1797874608403.webp',
    imageAlt:
      'Luxury minimalist living room with architectural smart glass wall switch panel and automated linen curtains',
    colSpanClass: 'md:col-span-7',
    aspectClass: 'aspect-[16/10]',
    overview:
      'Precision-crafted architectural smart switches unify lighting, climate, curtains, and daily room scenes behind clean glass and brushed-metal wall panels with instant tactile response.',
    capabilities: [
      'Dimming & multi-circuit architectural lighting smart switches',
      'Automated curtains, blinds, and solar shading schedules',
      'Multi-zone HVAC & VRV climate switch integration',
      'Custom-engraved glass touch panels and mobile visualization',
      'Real-time load control and scene scheduling',
    ],
    compatibleEcosystems: ['GVS', 'GM', 'ARISS', 'ONETOUCH'],
    idealFor: 'New-build villas, duplex residences, and flagship commercial interiors',
  },
  {
    id: 'wireless-gate-automation',
    routeSlug: 'wireless',
    eyebrow: '02 — GATE AUTOMATION',
    title: 'Effortless Arrival & Entry',
    summary:
      'Sliding, swing, bi-fold and tri-fold automated driveway gates operated with a unified LivFuture remote.',
    image: '/src/assets/images/solution_wireless_gate_1797874610304.webp',
    imageAlt:
      'Contemporary white villa entrance with automated architectural driveway gate',
    colSpanClass: 'md:col-span-5',
    aspectClass: 'aspect-[4/3] md:aspect-[4/3.6]',
    overview:
      'Automate every residential and commercial driveway with heavy-duty sliding, dual-leaf swing, bi-fold, and tri-fold gate motors paired with the brushed-steel LivFuture 4-button remote.',
    capabilities: [
      'Sliding, swing, bi-fold, and tri-fold automated gate motors',
      'Unified LivFuture 4-button brushed-steel remote control',
      'Arrival night-scene lighting triggered on gate opening',
      'Pedestrian partial-open and obstacle reversal safety',
      'Intercom and smart video doorbell connectivity',
    ],
    compatibleEcosystems: ['LIVFUTURE', 'ONETOUCH', 'GM'],
    idealFor: 'Independent villas, gated communities, and commercial driveways',
  },
  {
    id: 'intelligent-security',
    routeSlug: 'security',
    eyebrow: '03 — INTELLIGENT SECURITY',
    title: 'Discreet Perimeter Protection',
    summary:
      'Biometric smart locks, intrusion alarms, video doorbells and intelligent CCTV surveillance.',
    image: securityAjaxCctvComboImg,
    imageAlt:
      'Ajax wireless security system kit paired with matte-white bullet and 360-degree PTZ dome CCTV cameras on a warm travertine wall',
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
    compatibleEcosystems: ['NAREN ELECTRIX', 'KNX', 'TUYA'],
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

export const HOME_THEATRE_FEATURE: SectorItem = {
  id: 'home-theatre',
  eyebrow: 'HOME THEATRE AUTOMATION',
  title: 'Private Cinema & Media Rooms',
  summary:
    'One-touch cinema scenes, dimming cove lighting, motorized screens, blackout curtains and surround sound integration.',
  image: sectorHomeTheatreImg,
  imageAlt:
    'Luxury private home theatre with slatted oak acoustic walls, tiered linen seating, cove lighting and smart armrest control',
  overview:
    'Transform dedicated media rooms into effortless cinematic sanctuaries where lighting, acoustics, shading, and climate respond in harmony to a single tap.',
  deliverables: [
    'One-touch Movie, Intermission, and Welcome lighting scenes',
    'Motorized blackout curtain and projector screen choreography',
    'Automated AV receiver, projector, and surround sound sync',
    'Acoustic-safe HVAC setback and concealed step-lighting control',
  ],
};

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
    logo: '/assets/aistudio/gvs_c201217b.jpg',
    role: 'KNX actuators, glass touch panels, and hospitality GRMS hardware',
    products: [
      {
        id: 'gvs-v50',
        name: 'GVS KNX Smart Touch V50',
        role: '5-inch architectural glass IPS room controller with proximity wake and built-in temperature sensor.',
        howItWorks:
          'Wakes automatically as you approach (~30 cm), giving direct touch access to lighting scenes, climate setpoints, curtains, and up to 15 custom KNX pages.',
        image: gvsTouchPanelImg,
        specs: ['5" IPS (480×854)', 'Proximity wake ~30 cm', '15 functional KNX pages'],
      },
      {
        id: 'gvs-switch-actuator',
        name: 'GVS K-BUS Switch Actuator',
        role: 'DIN-rail 8-fold 16A relay actuator powering switched lighting, sockets, and heavy loads.',
        howItWorks:
          'Receives ETS-programmed group telegrams over the KNX bus to switch individual circuits, complete with manual panel overrides and current status feedback.',
        image: gvsSwitchActuatorImg,
        specs: ['8× 16A relay channels', 'Manual override toggles', 'DIN-rail mountable'],
      },
      {
        id: 'gvs-presence-sensor',
        name: 'GVS KNX Presence Sensor',
        role: 'Ceiling-mount PIR and ambient lux detector for hands-free lighting and HVAC occupancy logic.',
        howItWorks:
          'Continuously measures movement and natural daylight; when occupancy is detected below the lux threshold it switches lighting ON, then dims to standby after hold delay.',
        image: gvsPresenceSensorImg,
        specs: ['PIR + lux sensing', 'Configurable hold timer', 'KNX bus powered'],
      },
    ],
  },
  {
    slug: 'gm',
    name: 'GM',
    logo: '/assets/aistudio/gm_e6d379e9.jpg',
    role: 'Architectural switches, modular wiring devices, and lighting control',
    products: [
      {
        id: 'gm-fourfive-switch',
        name: 'GM FourFive Touch Switch',
        role: 'Flat capacitive tempered-glass modular switch plate engineered for whisper-quiet control.',
        howItWorks:
          'Responds to a feather-light touch across individual circuit icons with warm indicator backlighting and wireless i-Fi Pro scene pairing.',
        image: gmTouchSwitchImg,
        specs: ['Capacitive glass face', 'i-Fi Pro wireless ready', 'Noiseless switching'],
      },
      {
        id: 'gm-touch-dimmer',
        name: 'GM Touch Smart Dimmer',
        role: '450W soft-start phase-cut LED dimmer with smooth stepless intensity control.',
        howItWorks:
          'Gliding along the touch scale ramps fixtures smoothly without flicker, recalls preferred brightness scenes, and syncs remotely with the GM Connect app.',
        image: gmSmartDimmerImg,
        specs: ['Up to 450W LED load', 'Soft-start dimming', 'App & voice ready'],
      },
      {
        id: 'gm-ifi-socket',
        name: 'GM i-Fi Smart Power Socket',
        role: 'Modular universal power socket with integrated USB-A / USB-C charging and smart scheduling.',
        howItWorks:
          'Monitors plugged load wattage, lets homeowners switch heavy outlets or USB ports independently, and runs automated bedtime power-cut schedules.',
        image: gmPowerSocketImg,
        specs: ['Universal 3-pin + USB', 'Schedule & timer logic', 'Load status indicator'],
      },
    ],
  },
  {
    slug: 'lumi',
    name: 'LUMI',
    logo: '/assets/aistudio/lumi_2304c47a.png',
    blendOnTint: true,
    role: 'Wireless smart home controllers and lighting automation modules',
    products: [
      {
        id: 'lumi-touch-switch',
        name: 'Lumi Smart Touch Switch',
        role: 'Tempered Gorilla Glass capacitive wall switch framed with precision LED halo rings.',
        howItWorks:
          'Taps trigger local relays or multi-device scenes (Welcome, Movie, Night) over Zigbee/Wi-Fi with subtle status rings visible even in low light.',
        image: lumiTouchSwitchImg,
        specs: ['Tempered Gorilla Glass', 'LED ring backlight', 'Zigbee / Wi-Fi / KNX'],
      },
      {
        id: 'lumi-home-controller',
        name: 'Lumi Home Controller',
        role: 'Central Zigbee gateway linking switches, sensors, curtains, and voice routines.',
        howItWorks:
          'Coordinates every paired room device on a low-latency local mesh while bridging securely to mobile app control and automated daily routines.',
        image: lumiHomeControllerImg,
        specs: ['Central Zigbee mesh', 'Voice assistant bridge', 'Local rule engine'],
      },
      {
        id: 'lumi-curtain-controller',
        name: 'Lumi Smart Curtain Controller',
        role: 'Motorized curtain rail controller with glass Open / Stop / Close wall touch interface.',
        howItWorks:
          'Drives sheer or blackout drapes smoothly to exact percentage openings on demand, at sunrise, or tied to cinema and sleep scenes.',
        image: lumiCurtainControllerImg,
        specs: ['Open / Stop / Close / %', 'Schedule automation', 'Scene integration'],
      },
    ],
  },
  {
    slug: 'onetouch',
    name: 'ONETOUCH',
    logo: '/assets/aistudio/onetouch_fb92e8b6.png',
    blendOnTint: true,
    role: 'Video door phones, intercom systems, and smart access panels',
    products: [
      {
        id: 'onetouch-v4',
        name: 'OneTouch OT-IP-VDP-V4',
        role: '10-inch Android Smart SIP indoor video monitor with PoE, Wi-Fi, and 8-zone alarm support.',
        howItWorks:
          'Displays crisp live video when visitors ring the entrance, enables two-way intercom audio, monitors alarm zones, and unlocks the door with a single tap.',
        image: onetouchIndoorMonitorImg,
        specs: ['10" Android touchscreen', 'PoE + Wi-Fi SIP', '8-zone alarm input'],
      },
      {
        id: 'onetouch-c3s',
        name: 'OneTouch OT-IP-VDP-C3S',
        role: 'IP65 weather-sealed outdoor SIP video entry station with 2 MP wide-angle lens and NFC.',
        howItWorks:
          'Streams 125° entrance video day or night, captures motion snapshots, supports Mifare/BLE credential unlocking, and fires the electric door lock relay.',
        image: onetouchOutdoorStationImg,
        specs: ['2 MP 125° lens, IP65', 'BLE / Mifare NFC reader', 'Remote unlock relay'],
      },
      {
        id: 'onetouch-c8',
        name: 'OneTouch OT-IP-LP-C8',
        role: 'Gunmetal multi-apartment SIP access entry panel with tactile keypad and card reader.',
        howItWorks:
          'Lets visitors dial specific apartments or villas directly from the metal keypad while residents gain instant keyless entry via RFID tap or PIN.',
        image: onetouchAccessPanelImg,
        specs: ['Multi-unit SIP dialer', 'RFID + PIN access', 'Anodized metal body'],
      },
    ],
  },
  {
    slug: 'hikvision',
    name: 'HIKVISION',
    logo: '/assets/aistudio/hikvision_e71f2d34.png',
    blendOnTint: true,
    role: 'Edge-AI CCTV surveillance, NVRs, and perimeter security',
    products: [
      {
        id: 'hikvision-colorvu',
        name: 'Hikvision ColorVu 4K Bullet Camera',
        role: 'F1.0 super-aperture outdoor camera delivering vivid 24/7 full-color night imaging.',
        howItWorks:
          'Pairs a large light-gathering lens with warm auxiliary lighting (20–40 m) and edge AcuSense filtering to distinguish people and vehicles even in pitch darkness.',
        image: hikvisionColorVuImg,
        specs: ['4K F1.0 super aperture', '20–40 m warm fill light', 'Edge AcuSense AI'],
      },
      {
        id: 'hikvision-nvr',
        name: 'Hikvision AcuSense NVR (DS-7608NXI)',
        role: 'Deep-learning network video recorder with Motion Detection 2.0 and AcuSearch playback.',
        howItWorks:
          'Records compressed H.265+ multi-camera streams to 4K HDMI while automatically tagging human and vehicle clips so security teams jump straight to key events.',
        image: hikvisionNvrImg,
        specs: ['Human / vehicle filter', 'AcuSearch fast playback', 'H.265+ & 4K HDMI'],
      },
      {
        id: 'hikvision-access',
        name: 'Hikvision Face Access Terminal',
        role: 'Dual-camera AI facial recognition terminal for touchless doors and attendance control.',
        howItWorks:
          'Verifies faces in under 0.2 seconds with >99% accuracy alongside RFID card, PIN, or mobile credentials, triggering the door strike and logging NVR events.',
        image: hikvisionFaceTerminalImg,
        specs: ['<0.2 s AI face match', 'Card / PIN / Mobile', 'NVR event linking'],
      },
    ],
  },
  {
    slug: 'yale',
    name: 'YALE',
    logo: '/assets/aistudio/yale_74d012ed.jpg',
    blendOnTint: true,
    role: 'Biometric digital door locks and residential access hardware',
    products: [
      {
        id: 'yale-ydm7116a',
        name: 'Yale YDM7116A Push-Pull Lock',
        role: 'Flagship mortise push-pull biometric handle lock supporting 100 fingerprints, PINs, and RFID.',
        howItWorks:
          'Authenticates your fingerprint on the handle in one motion, includes anti-peep fake PIN scramble, child safety latch, and a 9V emergency jump terminal.',
        image: yalePushPullImg,
        specs: ['100 fingerprints / PINs', '40–90 mm door thickness', '9V emergency terminal'],
      },
      {
        id: 'yale-ydd424a',
        name: 'Yale YDD424A Deadbolt Lock',
        role: 'Compact biometric and keypad digital deadbolt engineered for secondary and timber doors.',
        howItWorks:
          'Automatically locks seconds after closing, sounds an anti-tamper break-in alarm on repeated wrong entries, and keeps a 9V emergency power override.',
        image: yaleDeadboltImg,
        specs: ['Auto-lock deadbolt', '32–55 mm wooden doors', 'Break-in alarm'],
      },
      {
        id: 'yale-wifi-bridge',
        name: 'Yale Home Wi-Fi Bridge',
        role: 'Compact plug-in bridge bringing remote Wi-Fi control to Bluetooth-enabled Yale smart locks.',
        howItWorks:
          'Connects your nearby lock to the Yale Home cloud so you can lock or unlock remotely, issue one-time guest PINs, and review real-time entry logs.',
        image: yaleWifiBridgeImg,
        specs: ['BLE-to-Wi-Fi bridge', 'Remote lock / unlock', 'Temporary guest codes'],
      },
    ],
  },
  {
    slug: 'knx',
    name: 'KNX',
    logo: '/assets/aistudio/knx_02304a47.jpg',
    blendOnTint: true,
    highlight: true,
    role: 'Global ISO/IEC 14543 open standard — Partner No. 153229',
    products: [
      {
        id: 'knx-room-controller',
        name: 'KNX Glass Room Controller',
        role: 'Flush-mount architectural wall keypad unifying lighting scenes, shading, and room climate.',
        howItWorks:
          'Sends standardized ETS group telegrams across the decentralized twisted-pair KNX bus while displaying crisp room temperature and setpoint adjustments.',
        image: knxRoomControllerImg,
        specs: ['ISO/IEC 14543 bus', 'Integrated thermostat', 'ETS group addressing'],
      },
      {
        id: 'knx-psu',
        name: 'KNX DIN-Rail Power Supply',
        role: '30V DC 640mA system power supply with integrated bus choke and diagnostic protection.',
        howItWorks:
          'Delivers clean SELV bus power to up to 64 KNX devices on a line; monitors real-time current draw with green OK and red overload fault indication.',
        image: knxPowerSupplyImg,
        specs: ['30V DC · 640mA output', 'Integrated bus choke', 'Short-circuit safe'],
      },
      {
        id: 'knx-dimmer',
        name: 'KNX Universal Dimming Actuator',
        role: '4-fold leading and trailing-edge phase-cut dimmer for LED, cove, and halogen circuits.',
        howItWorks:
          'Translates KNX brightness telegrams into smooth flicker-free dimming curves across four independent zones with built-in staircase off-timers.',
        image: knxDimmingActuatorImg,
        specs: ['4-channel phase-cut', 'LED & halogen curves', 'Staircase timer logic'],
      },
    ],
  },
  {
    slug: 'nareen-electric',
    name: 'NAREN ELECTRIX',
    logo: '/assets/aistudio/image_5b94eb6b.png',
    blendOnTint: true,
    role: 'Automatic water level controllers, pump automation, and dry-run protection',
    products: [
      {
        id: 'naren-wlc',
        name: 'Naren WLC-2T / WLC-25',
        role: 'Automatic dual-tank water level controller coordinating overhead and underground sump tanks.',
        howItWorks:
          'Starts the pump automatically when overhead water drops below 25%, stops cleanly at 100% to eliminate overflow, and cuts off immediately if the sump runs dry.',
        image: narenWlcImg,
        specs: ['Overhead + sump logic', 'Up to 2 HP pump control', 'Manual "Need" override'],
      },
      {
        id: 'naren-oldrt',
        name: 'Naren OLDRT Dry-Run Relay',
        role: 'Digital overload, under-current dry-run, and single-phase motor protection relay.',
        howItWorks:
          'Continuously monitors motor amperes and supply voltage; trips the pump relay during overload or dry-run conditions to prevent costly winding burnout.',
        image: narenDryRunRelayImg,
        specs: ['Overload & dry-run trip', 'Digital amp readout', 'Single-phase safeguard'],
      },
      {
        id: 'naren-sensor',
        name: 'Naren Tank Level Sensor Kit',
        role: 'Multi-level stainless steel conductive probe sensors for continuous tank depth feedback.',
        howItWorks:
          'Submerged probes at 25%, 50%, 75%, and 100% heights complete low-voltage circuits through water, signaling exact levels back to the controller.',
        image: narenLevelSensorImg,
        specs: ['4-level SS probe kit', 'Color-coded wiring', 'Low-voltage safe'],
      },
    ],
  },
  {
    slug: 'ajax',
    name: 'AJAX',
    logo: '/assets/aistudio/ajax_3124a4c1.png',
    blendOnTint: true,
    role: 'Wireless Grade-2 intrusion detection and perimeter alarm systems',
    products: [
      {
        id: 'ajax-hub',
        name: 'Ajax Hub 2 (4G)',
        role: 'Grade-2 wireless alarm control panel supporting Jeweller sensors and photo verification.',
        howItWorks:
          'Links up to 100 devices over 2,000 m encrypted Jeweller radio, communicates via Ethernet + Dual SIM 4G, and runs up to 16 hours on backup Li-Ion battery.',
        image: ajaxHubImg,
        specs: ['100 devices · 2,000 m', 'Ethernet + Dual SIM 4G', '16-hr backup battery'],
      },
      {
        id: 'ajax-door-window-detector',
        name: 'Ajax DoorProtect',
        role: 'Wireless magnetic reed contact sensor safeguarding doors, windows, and perimeter frames.',
        howItWorks:
          'Detects opening between the sensor and magnet with a 2M+ cycle reed switch, supports entry Chime alerts, tamper alarms, and delivers up to 7 years of battery life.',
        image: ajaxDoorProtectImg,
        specs: ['1,200 m radio range', '7-yr CR123A battery', 'Chime + NC wired input'],
      },
      {
        id: 'ajax-siren',
        name: 'Ajax StreetSiren',
        role: 'IP54 outdoor wireless siren combining an 85–113 dB sounder with a flashing LED perimeter frame.',
        howItWorks:
          'Triggers adjustable acoustic alarms (3 s to 3 min) upon hub intrusion signals, flashes clearly for deterrence, and chirps on system arming and disarming.',
        image: ajaxStreetSirenImg,
        specs: ['85–113 dB at 1 m', 'IP54 weatherproof', '5-yr battery or 12V DC'],
      },
    ],
  },
  {
    slug: 'tuya',
    name: 'TUYA',
    logo: '/assets/aistudio/tuya_28a1dbe7.jpg',
    role: 'Connected wireless IoT retrofit ecosystem and voice integration',
    products: [
      {
        id: 'tuya-hub',
        name: 'Tuya Zigbee 3.0 Multi-Mode Hub',
        role: 'Compact gateway uniting Zigbee 3.0, Bluetooth LE, and 2.4 GHz Wi-Fi smart home devices.',
        howItWorks:
          'Connects up to 128 low-power sensors, bulbs, and switches over USB-C power, executing local scene automations even during temporary internet drops.',
        image: tuyaZigbeeHubImg,
        specs: ['Zigbee 3.0 + BLE + Wi-Fi', 'Up to 128 sub-devices', 'DC 5V USB-C powered'],
      },
      {
        id: 'tuya-switch',
        name: 'Tuya Wi-Fi Smart Touch Switch',
        role: 'Neutral-wired tempered glass 3-gang smart switch with Smart Life app and voice control.',
        howItWorks:
          'Offers responsive capacitive touch switching with glowing ring status indicators, remote app schedules, and hands-free Alexa / Google Home voice commands.',
        image: tuyaTouchSwitchImg,
        specs: ['3-gang tempered glass', 'App schedules & timers', 'Alexa & Google Home'],
      },
      {
        id: 'tuya-ir',
        name: 'Tuya Smart IR Blaster',
        role: 'Universal 360° infrared emitter replacing traditional AC, TV, and home-theatre remotes.',
        howItWorks:
          'Transmits coded IR bursts from a library of 4,000+ appliance brands so air conditioners and TVs join automated temperature schedules and voice routines.',
        image: tuyaIrBlasterImg,
        specs: ['4,000+ brand IR library', '360° omni emission', 'App & voice AC scenes'],
      },
    ],
  },
  {
    slug: 'ariss',
    name: 'ARISS',
    logo: '/assets/aistudio/ariss_874cef3f.png',
    blendOnTint: true,
    role: 'Architectural automation accessories and intelligent control modules',
    products: [
      {
        id: 'ariss-quad',
        name: 'ARISS Quad Switch Pro',
        role: 'Tactile luxury wall keypad pairing four physical buttons with a sharp mini OLED display.',
        howItWorks:
          'Cycles seamlessly across lighting, scenes, AC climate, and curtain pages on the integrated OLED strip while retaining dependable offline local relay control.',
        image: arissQuadSwitchImg,
        specs: ['4 tactile buttons + OLED', 'Multi-page scene deck', 'Offline relay operation'],
      },
      {
        id: 'ariss-relay',
        name: 'ARISS ARS-FS-41 Relay Module',
        role: 'Ultra-compact 4-gang retrofit module fitting behind existing architectural switch plates.',
        howItWorks:
          'Converts conventional switches into smart app-controlled circuits without replacing wall aesthetics and remembers exact relay states after power outages.',
        image: arissRelayModuleImg,
        specs: ['4-gang retrofit relays', 'Power-cut state memory', 'Hidden flush-box fit'],
      },
      {
        id: 'ariss-curtain',
        name: 'ARISS ARS-CC-11 Curtain Controller',
        role: 'Dual Wi-Fi + RF 433 MHz retrofit controller paired with a dedicated handheld curtain remote.',
        howItWorks:
          'Controls motorized blinds and drapes via wall switches, scheduled mobile app commands, or the paired RF remote with calibrated open/close stop limits.',
        image: arissCurtainControllerImg,
        specs: ['Wi-Fi + RF 433 MHz', 'Limit calibration', 'Handheld remote paired'],
      },
    ],
  },
  {
    slug: 'livfuture',
    name: 'LIVFUTURE',
    logo: '/assets/aistudio/image_21b1bc2d.png',
    blendOnTint: true,
    role: 'Automated sliding, swing, bi-fold and tri-fold driveway gate systems and RF remotes',
  },
  {
    slug: 'control4',
    name: 'CONTROL4',
    logo: '/assets/aistudio/image_2131c815.png',
    blendOnTint: true,
    role: 'Whole-home luxury automation, multi-room AV, private cinema control, and smart home orchestration',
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
  'KNX Wired Automation',
  'Smart Switches',
  'Gate Automation',
  'Intelligent Security',
  'Automatic Water Control',
  'Commercial Automation',
  'Hotel / Hospitality',
  'Hospital / Healthcare',
  'Home Theatre Automation',
];
