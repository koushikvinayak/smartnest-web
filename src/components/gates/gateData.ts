import villaSwingImg from '../../assets/images/villa_angle_swing_1798020964609.jpg';
import villaBifoldImg from '../../assets/images/villa_angle_bifold_1798020962939.jpg';
import villaTrifoldImg from '../../assets/images/villa_angle_trifold_1798020962142.jpg';

export type GateType = 'sliding' | 'swing' | 'bifold' | 'trifold';

export type GateAction =
  | 'open'
  | 'close'
  | 'stop'
  | 'part'
  | 'lights'
  | 'lock';

export interface GateModelSpec {
  id: GateType;
  label: string;
  shortTitle: string;
  subtitle: string;
  cameraAngle: string;
  bgImage: string;
  panels: string;
  cycleTime: string;
  sweepSaved: string;
  driveType: string;
  maxCapacity: string;
  remoteBrand: string;
  remoteModel: string;
  remoteFreq: string;
  remoteCoding: string;
  remoteButtons: { key: string; label: string; functionDesc: string }[];
  bestFor: string;
  highlights: string[];
}

export const GATE_MODELS: GateModelSpec[] = [
  {
    id: 'sliding',
    label: 'Sliding Gate',
    shortTitle: 'Track Slide',
    subtitle: 'Heavy-duty lateral track slider with warm LED top strip',
    cameraAngle: 'Front-Left Dusk Approach',
    bgImage: '/assets/gate-bg.jpg',
    panels: '1 Monolith Leaf',
    cycleTime: '12–16 sec',
    sweepSaved: 'Zero inward swing',
    driveType: 'Rack & pinion AC/DC slide motor',
    maxCapacity: 'Up to 1,200 kg · 8 m span',
    remoteBrand: 'LIVFUTURE',
    remoteModel: '4-Button Brushed-Steel Transmitter',
    remoteFreq: '433.92 MHz',
    remoteCoding: 'Rolling Code (Hopping)',
    remoteButtons: [
      { key: 'Close', label: 'Close Gate', functionDesc: 'Full motorized close to pillar stop' },
      { key: 'Open', label: 'Open Gate', functionDesc: 'Retracts full leaf along wall track' },
      { key: 'Stop', label: 'Stop', functionDesc: 'Immediate safety brake anywhere' },
      { key: 'P', label: 'Pedestrian', functionDesc: 'Opens 30% width for walk-in entry' },
    ],
    bestFor: 'Short driveways with ample clear side-wall runback space.',
    highlights: [
      'Zero inward driveway sweep radius required',
      'Heavy-duty steel rack & silent nylon rollers',
      '30% pedestrian mode for quick walk-in access',
    ],
  },
  {
    id: 'swing',
    label: 'Swing Gate',
    shortTitle: 'Dual-Leaf Swing',
    subtitle: 'Symmetrical articulated inward-swinging architectural leaves',
    cameraAngle: 'Symmetrical Straight-On View',
    bgImage: villaSwingImg,
    panels: '2 Hinged Leaves',
    cycleTime: '14–18 sec',
    sweepSaved: 'Full leaf radius',
    driveType: 'Dual articulated 24V DC arms',
    maxCapacity: 'Up to 500 kg / leaf · 6 m span',
    remoteBrand: 'LIVFUTURE',
    remoteModel: '4-Button Brushed-Steel Transmitter',
    remoteFreq: '433.92 MHz',
    remoteCoding: 'Rolling Code (Hopping)',
    remoteButtons: [
      { key: 'Close', label: 'Close Gate', functionDesc: 'Synchronized dual-leaf inward close' },
      { key: 'Open', label: 'Open Gate', functionDesc: 'Synchronized dual-leaf inward open' },
      { key: 'Stop', label: 'Stop', functionDesc: 'Pauses both swing arms immediately' },
      { key: 'P', label: 'Pedestrian', functionDesc: 'Opens single leaf only (~85°) for walking' },
    ],
    bestFor: 'Classic villa entrances with generous driveway setback and narrow side walls.',
    highlights: [
      'Independent single-leaf pedestrian wicket mode',
      'Integrated driveway courtesy lighting trigger',
      'Soft deceleration & obstacle reversal encoders',
    ],
  },
  {
    id: 'bifold',
    label: 'Bi-Fold Gate',
    shortTitle: '4-Panel Rapid Fold',
    subtitle: 'Space-saving hinged panels folding neatly against stone pillars',
    cameraAngle: 'Low 3/4 Left Diagonal View',
    bgImage: villaBifoldImg,
    panels: '4 Leaves (2 + 2)',
    cycleTime: '6–9 sec (2× faster)',
    sweepSaved: '55% less sweep',
    driveType: '24V DC brushless linkage operators',
    maxCapacity: 'Up to 350 kg / wing · 6 m span',
    remoteBrand: 'LIVFUTURE',
    remoteModel: '4-Button Brushed-Steel Transmitter',
    remoteFreq: '433.92 MHz',
    remoteCoding: 'Rolling Code (Hopping)',
    remoteButtons: [
      { key: 'Close', label: 'Unfold Close', functionDesc: 'Extends & interlocks center seam' },
      { key: 'Open', label: 'Rapid Fold Open', functionDesc: 'Folds both pairs 180° in ~7 seconds' },
      { key: 'Stop', label: 'Safety Stop', functionDesc: 'Instant anti-crush motor halt' },
      { key: 'P', label: 'Partial 40%', functionDesc: 'Quick narrow fold for bikes/guests' },
    ],
    bestFor: 'Tight city driveways where parked cars sit close behind the gate.',
    highlights: [
      'Cuts inward clearance footprint by roughly 55%',
      'Opens nearly twice as fast as standard swing gates',
      'Master/slave encoder sync prevents panel collision',
    ],
  },
  {
    id: 'trifold',
    label: 'Tri-Fold Gate',
    shortTitle: '6-Panel Accordion',
    subtitle: 'Ultra-compact 3-panel-per-side accordion folding entrance',
    cameraAngle: 'Elevated 3/4 Right Perspective',
    bgImage: villaTrifoldImg,
    panels: '6 Leaves (3 + 3)',
    cycleTime: '9–13 sec',
    sweepSaved: '68% less sweep',
    driveType: 'Synchronized multi-link pivot drive',
    maxCapacity: 'Up to 1,200 kg total · 9 m span',
    remoteBrand: 'LIVFUTURE',
    remoteModel: '4-Button Brushed-Steel Transmitter',
    remoteFreq: '433.92 MHz',
    remoteCoding: 'Rolling Code (Hopping)',
    remoteButtons: [
      { key: 'Close', label: 'Accordion Close', functionDesc: 'Smoothly spans full wide driveway' },
      { key: 'Open', label: 'Accordion Open', functionDesc: 'Retracts all 6 panels flush to pillars' },
      { key: 'Stop', label: 'Pause / Stop', functionDesc: 'Locks panels mid-travel for inspection' },
      { key: 'P', label: 'Partial 40%', functionDesc: 'Partial accordion open for walk-in entry' },
    ],
    bestFor: 'Extra-wide villas, sloped entries, or minimal-depth forecourts.',
    highlights: [
      'Smallest possible arc clearance for wide spans',
      'Heavy-duty bearing hinges eliminate panel sag',
      'Hardware Holiday Lock prevents accidental presses',
    ],
  },
];

export const ECOSYSTEM_FEATURES = [
  {
    eyebrow: '01 · ENCRYPTED RF + APP',
    title: 'Dual Remote & Mobile Access',
    description:
      'Every motor ships with rolling-code 433.92 MHz handheld transmitters paired seamlessly with optional Wi-Fi, Bluetooth, and voice control.',
  },
  {
    eyebrow: '02 · ANTI-CRUSH SAFETY',
    title: 'Photocells & Obstacle Encoders',
    description:
      'Infrared beam sensors across the stone pillars plus real-time torque monitoring automatically stop or reverse panels when vehicles or people cross.',
  },
  {
    eyebrow: '03 · ARRIVAL SCENES',
    title: 'Linked Lighting & Intercom',
    description:
      'Tie gate opening after dusk directly to warm driveway soffit lights, exterior sconces, CCTV markers, and indoor video door phones.',
  },
];
