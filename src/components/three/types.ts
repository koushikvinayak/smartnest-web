export type BuildingModelId = 'house' | 'hotel' | 'commercial' | 'hospital' | 'theatre';

export type CameraPreset = 'iso' | 'front' | 'top' | 'detail';

export type RoomId = string;

export type KeypadButtonKind =
  | 'light'
  | 'access'
  | 'sensor'
  | 'door'
  | 'alert'
  | 'energy'
  | 'hvac'
  | 'cinema';

export interface KeypadButtonDef {
  id: string;
  label: string;
  ga: string;
  watts: number;
  role: string;
  defaultOn: boolean;
  /** Functional hardware category so UI and 3D actuators stay cleanly separated */
  kind: KeypadButtonKind;
  /** Optional semantic color hint for 3D indicator & subtle badge */
  tone?: 'warm' | 'cool' | 'alert' | 'door' | 'sensor';
  /** Optional room id to briefly highlight or associate */
  roomId?: string;
}

export interface RoomDef {
  id: string;
  name: string;
  shortLabel: string;
  subtitle: string;
  gaBase: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  defaultWatts: number;
}

export interface ScenePresetDef {
  id: string;
  label: string;
  description: string;
  ga: string;
  zones: Record<string, boolean>;
  dimLevel?: number;
  blindPosition?: number;
  colorTemp?: number;
  hvac?: boolean;
  fan?: boolean;
  fanSpeed?: 1 | 2 | 3;
}

export interface BuildingControlState {
  /** Exact per-button states matching each building's SMARTNEST • KNX KEYPAD */
  zones: Record<string, boolean>;
  dimLevel: number; // 0..100
  blindPosition: number; // 0 open .. 100 closed
  hvac: boolean;
  tempSetpoint: number; // 16..30 °C
  fan: boolean;
  fanSpeed: 1 | 2 | 3;
  colorTemp: number; // 2700..6000 K
}

export interface BuildingSpec {
  id: BuildingModelId;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  chips: string[];
  rooms: RoomDef[];
  /** Exactly 6 tactile buttons arranged as 3 horizontal double-rocker rows on the right side */
  keypadButtons: [
    KeypadButtonDef,
    KeypadButtonDef,
    KeypadButtonDef,
    KeypadButtonDef,
    KeypadButtonDef,
    KeypadButtonDef,
  ];
  scenes: ScenePresetDef[];
  defaultState: BuildingControlState;
  defaultCamera: { pos: [number, number, number]; target: [number, number, number] };
  highlights: { title: string; body: string }[];
  baselineWatts: number;
  allOnGa: string;
  allOffGa: string;
}

function makeDefaultZones(buttons: KeypadButtonDef[]): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  buttons.forEach((b) => {
    out[b.id] = b.defaultOn;
  });
  return out;
}

const HOUSE_BUTTONS: BuildingSpec['keypadButtons'] = [
  {
    id: 'living',
    label: 'Living & Dining',
    ga: '1/0/1',
    watts: 340,
    role: 'Cove LEDs, recessed downlights, brass fan, floor lamp & dining pendants',
    defaultOn: true,
    kind: 'light',
    tone: 'warm',
    roomId: 'living',
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    ga: '1/0/2',
    watts: 260,
    role: 'Waterfall island strips, under-cabinet task wash & pendant domes',
    defaultOn: true,
    kind: 'light',
    tone: 'warm',
    roomId: 'kitchen',
  },
  {
    id: 'circularSuite',
    label: 'Circular Suite',
    ga: '1/1/1',
    watts: 280,
    role: 'Curved feature lounge halo ring, acoustic wall glow & skylight cove',
    defaultOn: true,
    kind: 'light',
    tone: 'cool',
    roomId: 'circularSuite',
  },
  {
    id: 'bedrooms',
    label: 'Bedrooms',
    ga: '1/1/2',
    watts: 240,
    role: 'Master suite headboard LED, bedside sconces & wardrobe strip',
    defaultOn: false,
    kind: 'light',
    tone: 'warm',
    roomId: 'bedroom',
  },
  {
    id: 'mainDoor',
    label: 'Main Door',
    ga: '1/2/1',
    watts: 65,
    role: 'Motorized pivot oak entrance door, magnetic lock & foyer intercom',
    defaultOn: false,
    kind: 'door',
    tone: 'door',
    roomId: 'living',
  },
  {
    id: 'garageGate',
    label: 'Garage Gate',
    ga: '1/2/2',
    watts: 140,
    role: 'Automated sliding driveway gate & perimeter bollards',
    defaultOn: true,
    kind: 'door',
    tone: 'door',
    roomId: 'garage',
  },
];

const HOTEL_BUTTONS: BuildingSpec['keypadButtons'] = [
  {
    id: 'lobby',
    label: 'Lobby',
    ga: '2/0/1',
    watts: 480,
    role: 'Grand atrium chandeliers, travertine reception backlight & fountain glow',
    defaultOn: true,
    kind: 'light',
    tone: 'warm',
    roomId: 'lobby',
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    ga: '2/0/2',
    watts: 420,
    role: 'Dining booths, warm table pendants, bar counter & wine wall',
    defaultOn: true,
    kind: 'light',
    tone: 'warm',
    roomId: 'restaurant',
  },
  {
    id: 'rooms1',
    label: 'Rooms 101–103',
    ga: '2/1/1',
    watts: 540,
    role: 'Garden wing guest suites lighting, bedside dimming & balcony glow',
    defaultOn: false,
    kind: 'light',
    tone: 'cool',
    roomId: 'rooms1',
  },
  {
    id: 'rooms2',
    label: 'Rooms 201–204',
    ga: '2/1/2',
    watts: 680,
    role: 'Upper deck deluxe suites, sheer drapes & corridor accent wash',
    defaultOn: false,
    kind: 'light',
    tone: 'cool',
    roomId: 'rooms2',
  },
  {
    id: 'autoEntrance',
    label: 'Auto Entrance',
    ga: '2/2/1',
    watts: 120,
    role: 'Touchless curved glass lobby doors & porte-cochère welcome actuator',
    defaultOn: false,
    kind: 'door',
    tone: 'door',
    roomId: 'lobby',
  },
  {
    id: 'keyCard',
    label: 'Key-Card',
    ga: '2/2/2',
    watts: 90,
    role: 'Master occupancy energy relay linking suite wall readers & climate',
    defaultOn: false,
    kind: 'energy',
    tone: 'sensor',
    roomId: 'rooms1',
  },
];

const COMMERCIAL_BUTTONS: BuildingSpec['keypadButtons'] = [
  {
    id: 'reception',
    label: 'Reception',
    ga: '3/0/1',
    watts: 310,
    role: 'Reception zone light circuit: backlit travertine desk wash, pendant rings & floor pool',
    defaultOn: true,
    kind: 'light',
    tone: 'warm',
    roomId: 'lobby',
  },
  {
    id: 'workspace',
    label: 'Workspace',
    ga: '3/0/2',
    watts: 780,
    role: 'Workspace zone light circuit: suspended DALI linear bars & desk task glow',
    defaultOn: true,
    kind: 'light',
    tone: 'cool',
    roomId: 'workstations',
  },
  {
    id: 'conference',
    label: 'Conference',
    ga: '3/1/1',
    watts: 420,
    role: 'Boardroom light circuit: acoustic baffle glow, cove strip & presentation wash',
    defaultOn: true,
    kind: 'light',
    tone: 'cool',
    roomId: 'boardroom',
  },
  {
    id: 'mdMeeting',
    label: 'MD & Meeting',
    ga: '3/1/2',
    watts: 290,
    role: 'Executive cabin light circuit: warm ceiling downlights, credenza strip & floor lamp',
    defaultOn: true,
    kind: 'light',
    tone: 'warm',
    roomId: 'executive',
  },
  {
    id: 'accessControl',
    label: 'Access Control',
    ga: '3/2/1',
    watts: 110,
    role: 'Door & speed-gate hardware only: slides glass lobby doors & unlocks turnstile barrier arms',
    defaultOn: false,
    kind: 'access',
    tone: 'door',
    roomId: 'lobby',
  },
  {
    id: 'daylightSensor',
    label: 'Daylight Sensor',
    ga: '3/2/2',
    watts: 35,
    role: 'Automated roof lux sensor: rolls western solar shades & subtly trims workspace output',
    defaultOn: false,
    kind: 'sensor',
    tone: 'sensor',
    roomId: 'workstations',
  },
];

const HOSPITAL_BUTTONS: BuildingSpec['keypadButtons'] = [
  {
    id: 'reception',
    label: 'Reception',
    ga: '4/0/1',
    watts: 360,
    role: 'Clinical triage welcome desk lighting, queue board & corridor guide LEDs',
    defaultOn: true,
    kind: 'light',
    tone: 'cool',
    roomId: 'reception',
  },
  {
    id: 'emergency',
    label: 'Emergency',
    ga: '4/0/2',
    watts: 580,
    role: 'ER triage bay high-CRI clinical LEDs, bay wash & sliding ambulance doors',
    defaultOn: true,
    kind: 'light',
    tone: 'alert',
    roomId: 'emergency',
  },
  {
    id: 'opTheatre',
    label: 'Op. Theatre',
    ga: '4/1/1',
    watts: 920,
    role: 'Sterile surgical shadowless lamp boom, laminar HEPA ceiling glow & scrub LEDs',
    defaultOn: true,
    kind: 'light',
    tone: 'cool',
    roomId: 'opTheatre',
  },
  {
    id: 'icuWard',
    label: 'ICU & Ward',
    ga: '4/1/2',
    watts: 640,
    role: 'Critical care beds, circadian cove lighting & vitals bay illumination',
    defaultOn: true,
    kind: 'light',
    tone: 'cool',
    roomId: 'icu',
  },
  {
    id: 'nurseCall',
    label: 'Nurse Call',
    ga: '4/2/1',
    watts: 45,
    role: 'Triggers amber call beacons above patient beds & central nurse desk',
    defaultOn: false,
    kind: 'alert',
    tone: 'alert',
    roomId: 'reception',
  },
  {
    id: 'emergencyAlert',
    label: 'Emergency Alert',
    ga: '4/2/2',
    watts: 80,
    role: 'Code-red strobe beacons, pulsing floor evacuation strips & alert status',
    defaultOn: false,
    kind: 'alert',
    tone: 'alert',
    roomId: 'emergency',
  },
];

const THEATRE_BUTTONS: BuildingSpec['keypadButtons'] = [
  {
    id: 'cove',
    label: 'Cove Lights',
    ga: '5/0/1',
    watts: 120,
    role: 'Perimeter warm cove LEDs & slatted walnut wall grazing',
    defaultOn: true,
    kind: 'light',
    tone: 'warm',
    roomId: 'acoustics',
  },
  {
    id: 'surround',
    label: '4-Corner Sound',
    ga: '5/0/2',
    watts: 280,
    role: 'Activates all 4 corner surround speakers with visible acoustic wave rings',
    defaultOn: true,
    kind: 'cinema',
    tone: 'cool',
    roomId: 'acoustics',
  },
  {
    id: 'projectorOn',
    label: 'Projector On',
    ga: '5/1/1',
    watts: 440,
    role: 'Launches the laser beam cone from the projector lens to illuminate the logo on screen',
    defaultOn: true,
    kind: 'cinema',
    tone: 'cool',
    roomId: 'screen',
  },
  {
    id: 'projectorOff',
    label: 'Projector Off',
    ga: '5/1/2',
    watts: 15,
    role: 'Fades the logo off screen and retracts the light cone smoothly back into the projector',
    defaultOn: false,
    kind: 'cinema',
    tone: 'warm',
    roomId: 'screen',
  },
  {
    id: 'curtains',
    label: 'Velvet Drapes',
    ga: '5/2/1',
    watts: 65,
    role: 'Motorized blackout stage curtains sweeping open or closed across the screen',
    defaultOn: false,
    kind: 'door',
    tone: 'warm',
    roomId: 'screen',
  },
  {
    id: 'acousticDoor',
    label: 'Acoustic Door',
    ga: '5/2/2',
    watts: 45,
    role: 'Sound-sealed sliding theatre entrance door & foyer snack bar lock',
    defaultOn: false,
    kind: 'door',
    tone: 'door',
    roomId: 'rearRow',
  },
];

export const BUILDING_SPECS: Record<BuildingModelId, BuildingSpec> = {
  house: {
    id: 'house',
    label: 'Smart House',
    eyebrow: 'RESIDENTIAL KNX DIGITAL TWIN',
    title: 'Smart Residence & Circular Suite',
    description:
      'Orbit a realistic architectural cutaway residence complete with Living & Dining, Kitchen Island, Circular Feature Suite, Master Bedrooms, pivot Main Door, and animated Garage Gate with an electric SUV. Tap any switch on the SmartNest KNX keypad below.',
    chips: ['ISO/IEC 14543', 'Partner No. 153229', '6-Zone Keypad'],
    defaultCamera: { pos: [11.4, 8.2, 12.2], target: [0, 1.1, 0.2] },
    baselineWatts: 2400,
    allOnGa: '1/0/0',
    allOffGa: '1/0/9',
    keypadButtons: HOUSE_BUTTONS,
    defaultState: {
      zones: makeDefaultZones(HOUSE_BUTTONS),
      dimLevel: 88,
      blindPosition: 20,
      hvac: true,
      tempSetpoint: 22,
      fan: true,
      fanSpeed: 2,
      colorTemp: 3200,
    },
    rooms: [
      {
        id: 'living',
        name: 'Living & Dining',
        shortLabel: 'Living',
        subtitle: 'Leather sectional, OLED wall, brass ceiling fan, dining table & pivot door',
        gaBase: '1/0',
        cameraPos: [-3.5, 5.4, 8.0],
        cameraTarget: [-2.8, 1.1, 1.4],
        defaultWatts: 340,
      },
      {
        id: 'kitchen',
        name: 'Kitchen Island',
        shortLabel: 'Kitchen',
        subtitle: 'Waterfall marble island, smoked oak millwork & brass pendant domes',
        gaBase: '1/0',
        cameraPos: [7.2, 5.5, 7.6],
        cameraTarget: [3.1, 1.1, 1.4],
        defaultWatts: 260,
      },
      {
        id: 'circularSuite',
        name: 'Circular Suite',
        shortLabel: 'Circular Suite',
        subtitle: 'Curved feature pavilion with warm LED halo ring & lounge',
        gaBase: '1/1',
        cameraPos: [-7.8, 5.8, -6.2],
        cameraTarget: [-3.0, 1.2, -3.0],
        defaultWatts: 280,
      },
      {
        id: 'bedroom',
        name: 'Master Bedrooms',
        shortLabel: 'Bedrooms',
        subtitle: 'Platform bed, walnut headboard, bedside sconces & terrace',
        gaBase: '1/1',
        cameraPos: [7.8, 5.8, -5.8],
        cameraTarget: [3.1, 1.2, -3.0],
        defaultWatts: 240,
      },
      {
        id: 'garage',
        name: 'Driveway & Garage Gate',
        shortLabel: 'Garage',
        subtitle: 'Automated sliding gate, infinity reflecting pool & EV bay',
        gaBase: '1/2',
        cameraPos: [6.4, 5.0, 10.6],
        cameraTarget: [2.8, 0.8, 4.9],
        defaultWatts: 140,
      },
    ],
    scenes: [
      {
        id: 'welcome',
        label: 'Welcome Home',
        description: 'Living, kitchen, circular suite, and garage gate active.',
        ga: '1/0/10',
        zones: { living: true, kitchen: true, circularSuite: true, bedrooms: false, mainDoor: false, garageGate: true },
        dimLevel: 88,
        blindPosition: 18,
        colorTemp: 3200,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'warmGlow',
        label: 'Warm Ambience',
        description: 'Warm 2700K architectural wash across every living zone.',
        ga: '1/0/11',
        zones: { living: true, kitchen: true, circularSuite: true, bedrooms: true, mainDoor: false, garageGate: false },
        dimLevel: 74,
        blindPosition: 65,
        colorTemp: 2700,
        hvac: true,
        fan: true,
        fanSpeed: 1,
      },
      {
        id: 'arrival',
        label: 'Guest Arrival',
        description: 'Main pivot door & garage gate open with full welcome lights.',
        ga: '1/0/12',
        zones: { living: true, kitchen: true, circularSuite: true, bedrooms: false, mainDoor: true, garageGate: true },
        dimLevel: 96,
        blindPosition: 10,
        colorTemp: 3000,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'standby',
        label: 'All Standby',
        description: 'All lights off, doors locked, drapes closed.',
        ga: '1/0/9',
        zones: { living: false, kitchen: false, circularSuite: false, bedrooms: false, mainDoor: false, garageGate: false },
        dimLevel: 0,
        blindPosition: 100,
        hvac: false,
        fan: false,
      },
    ],
    highlights: [
      {
        title: 'Iconic Circular Suite',
        body: 'Dedicated halo-ring cove LEDs and curved bronze-framed glazing highlight architectural feature spaces directly from one tactile KNX rocker.',
      },
      {
        title: 'Dual-Access Entry Control',
        body: 'Operate the pivot Main Door and automated Garage Gate independently with synchronized pathway bollards and arrival lights.',
      },
      {
        title: 'Architectural Light Pools',
        body: 'Warm recessed ceiling downlights, glowing floor wash pools, rotating ceiling fan, OLED wall, and reflecting pool respond instantly.',
      },
    ],
  },

  hotel: {
    id: 'hotel',
    label: 'Smart Hotel',
    eyebrow: 'HOSPITALITY KNX DIGITAL TWIN',
    title: 'Boutique Hotel & Guest Wing',
    description:
      'Explore a realistic boutique hotel featuring a grand atrium Lobby, warm wood-and-brass Restaurant, Rooms 101–103 garden suites, Rooms 201–204 deluxe suites, automated curved entrance doors, and Key-Card master energy relays.',
    chips: ['GRMS Key-Card', 'Hospitality Scenes', 'Energy Saving'],
    defaultCamera: { pos: [11.8, 8.4, 12.6], target: [0, 1.2, 0.2] },
    baselineWatts: 3800,
    allOnGa: '2/0/0',
    allOffGa: '2/0/9',
    keypadButtons: HOTEL_BUTTONS,
    defaultState: {
      zones: makeDefaultZones(HOTEL_BUTTONS),
      dimLevel: 86,
      blindPosition: 22,
      hvac: true,
      tempSetpoint: 21,
      fan: true,
      fanSpeed: 2,
      colorTemp: 3000,
    },
    rooms: [
      {
        id: 'lobby',
        name: 'Grand Lobby & Fountain',
        shortLabel: 'Lobby',
        subtitle: 'Travertine desk, architectural urns, chandelier ring & auto glass doors',
        gaBase: '2/0',
        cameraPos: [-3.4, 5.2, 9.0],
        cameraTarget: [-2.6, 1.2, 1.6],
        defaultWatts: 480,
      },
      {
        id: 'restaurant',
        name: 'Dining Restaurant',
        shortLabel: 'Restaurant',
        subtitle: 'Cognac leather booths, brass pendants, bar counter & wine rack',
        gaBase: '2/0',
        cameraPos: [7.6, 5.4, 8.4],
        cameraTarget: [3.1, 1.2, 1.5],
        defaultWatts: 420,
      },
      {
        id: 'rooms1',
        name: 'Rooms 101–103 Wing',
        shortLabel: '101–103',
        subtitle: 'Garden-facing suites with Key-Card energy readers',
        gaBase: '2/1',
        cameraPos: [-8.0, 5.8, -6.0],
        cameraTarget: [-3.0, 1.2, -2.9],
        defaultWatts: 540,
      },
      {
        id: 'rooms2',
        name: 'Rooms 201–204 Wing',
        shortLabel: '201–204',
        subtitle: 'Deluxe balcony suites with bronze railings and recessed lighting',
        gaBase: '2/1',
        cameraPos: [8.0, 6.2, -5.8],
        cameraTarget: [3.1, 1.4, -2.9],
        defaultWatts: 680,
      },
    ],
    scenes: [
      {
        id: 'welcomeActive',
        label: 'Welcome Active',
        description: 'Lobby & restaurant lit warmly, guest suites on standby.',
        ga: '2/0/10',
        zones: { lobby: true, restaurant: true, rooms1: false, rooms2: false, autoEntrance: false, keyCard: false },
        dimLevel: 86,
        blindPosition: 20,
        colorTemp: 3100,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'checkin',
        label: 'VIP Check-In',
        description: 'Auto entrance doors open, key-card relay active, all suites glowing.',
        ga: '2/0/11',
        zones: { lobby: true, restaurant: true, rooms1: true, rooms2: true, autoEntrance: true, keyCard: true },
        dimLevel: 94,
        blindPosition: 10,
        colorTemp: 2900,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'dinner',
        label: 'Fine Dining',
        description: 'Warm amber restaurant focus with calm lobby ambience.',
        ga: '2/0/12',
        zones: { lobby: true, restaurant: true, rooms1: false, rooms2: true, autoEntrance: false, keyCard: true },
        dimLevel: 70,
        blindPosition: 70,
        colorTemp: 2700,
        hvac: true,
        fan: true,
        fanSpeed: 1,
      },
      {
        id: 'ecoStandby',
        label: 'Eco Standby',
        description: 'Empty wings powered down automatically by key-card relays.',
        ga: '2/0/9',
        zones: { lobby: false, restaurant: false, rooms1: false, rooms2: false, autoEntrance: false, keyCard: false },
        dimLevel: 0,
        blindPosition: 100,
        hvac: false,
        fan: false,
      },
    ],
    highlights: [
      {
        title: 'Key-Card Energy Savings',
        body: 'Toggle the Key-Card relay to simulate guest occupancy activating suite lights, bedside lamps, and comfort climate simultaneously.',
      },
      {
        title: 'Independent Wing Control',
        body: 'Switch Rooms 101–103 and Rooms 201–204 individually directly from the central hospitality KNX glass keypad.',
      },
      {
        title: 'Automated Grand Entrance',
        body: 'Coordinate sliding lobby canopy doors with warm chandelier glow and porte-cochère pathway illumination.',
      },
    ],
  },

  commercial: {
    id: 'commercial',
    label: 'Commercial Office',
    eyebrow: 'CORPORATE BMS DIGITAL TWIN',
    title: 'Intelligent Corporate Workspace',
    description:
      'Reception, Workspace, Conference, and MD & Meeting operate as four dedicated lighting circuits. Access Control strictly drives the sliding glass doors and RFID turnstile barrier arms, while the roof-mounted lux sensor adjusts solar roller blinds independently.',
    chips: ['4 Light Zones', 'Access Hardware', 'Solar Sensor'],
    defaultCamera: { pos: [11.8, 8.4, 12.6], target: [0, 1.2, 0.1] },
    baselineWatts: 4600,
    allOnGa: '3/0/0',
    allOffGa: '3/0/9',
    keypadButtons: COMMERCIAL_BUTTONS,
    defaultState: {
      zones: makeDefaultZones(COMMERCIAL_BUTTONS),
      dimLevel: 88,
      blindPosition: 24,
      hvac: true,
      tempSetpoint: 21,
      fan: true,
      fanSpeed: 2,
      colorTemp: 4100,
    },
    rooms: [
      {
        id: 'lobby',
        name: 'Reception & Access',
        shortLabel: 'Reception',
        subtitle: 'Backlit desk lighting, RFID speed-gate arms & sliding glass doors',
        gaBase: '3/0',
        cameraPos: [-3.2, 5.2, 8.8],
        cameraTarget: [-2.6, 1.2, 2.0],
        defaultWatts: 310,
      },
      {
        id: 'workstations',
        name: 'Workspace Floor',
        shortLabel: 'Workspace',
        subtitle: 'Charcoal acoustic desks, DALI linear bars & automated roller shades',
        gaBase: '3/0',
        cameraPos: [-7.4, 5.8, -5.8],
        cameraTarget: [-3.0, 1.1, -2.8],
        defaultWatts: 780,
      },
      {
        id: 'boardroom',
        name: 'Conference Room',
        shortLabel: 'Conference',
        subtitle: 'Live BMS energy wall display, bronze mullions & acoustic baffles',
        gaBase: '3/1',
        cameraPos: [7.8, 5.8, -5.6],
        cameraTarget: [3.1, 1.2, -2.8],
        defaultWatts: 420,
      },
      {
        id: 'executive',
        name: 'MD & Meeting Suite',
        shortLabel: 'MD Suite',
        subtitle: 'Walnut executive desk, cognac lounge sofa & floor lamp',
        gaBase: '3/1',
        cameraPos: [7.8, 5.6, 7.6],
        cameraTarget: [3.2, 1.1, 2.0],
        defaultWatts: 290,
      },
    ],
    scenes: [
      {
        id: 'peak',
        label: 'Peak Active',
        description: 'All four office lighting circuits illuminated cleanly.',
        ga: '3/0/10',
        zones: { reception: true, workspace: true, conference: true, mdMeeting: true, accessControl: false, daylightSensor: false },
        dimLevel: 88,
        blindPosition: 20,
        colorTemp: 4200,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'solarEco',
        label: 'Solar Blind Eco',
        description: 'Roof lux sensor deploys western shades & trims workspace output.',
        ga: '3/0/11',
        zones: { reception: true, workspace: true, conference: true, mdMeeting: false, accessControl: true, daylightSensor: true },
        dimLevel: 58,
        blindPosition: 68,
        colorTemp: 4600,
        hvac: true,
        fan: true,
        fanSpeed: 1,
      },
      {
        id: 'board',
        label: 'Board Presentation',
        description: 'Conference & MD suites focused with lowered privacy shades.',
        ga: '3/0/12',
        zones: { reception: true, workspace: false, conference: true, mdMeeting: true, accessControl: true, daylightSensor: false },
        dimLevel: 64,
        blindPosition: 92,
        colorTemp: 3300,
        hvac: true,
        fan: true,
        fanSpeed: 1,
      },
      {
        id: 'lockdown',
        label: 'After-Hours Lock',
        description: 'All lighting circuits off, doors & turnstiles locked.',
        ga: '3/0/9',
        zones: { reception: false, workspace: false, conference: false, mdMeeting: false, accessControl: false, daylightSensor: false },
        dimLevel: 0,
        blindPosition: 100,
        hvac: false,
        fan: false,
      },
    ],
    highlights: [
      {
        title: 'Dedicated 4-Zone Lighting',
        body: 'Reception, Workspace, Conference, and MD & Meeting each switch real ceiling luminaires and radial floor light pools independently.',
      },
      {
        title: 'Hardware-Only Access Control',
        body: 'Toggling Access Control smoothly slides the glass entrance doors and lifts the speed-gate turnstile arms without altering room lights.',
      },
      {
        title: 'Independent Solar Sensor',
        body: 'Activating the roof lux sensor lowers western solar blinds and subtly trims workspace lighting while preserving your manual keypad settings.',
      },
    ],
  },

  hospital: {
    id: 'hospital',
    label: 'Hospital Wing',
    eyebrow: 'HEALTHCARE KNX DIGITAL TWIN',
    title: 'Smart Clinical & Critical Care Wing',
    description:
      'Explore a refined architectural healthcare wing featuring Reception & Nurse Hub, high-CRI Emergency bay, sterile Operating Theatre with surgical lamp boom, ICU & Ward with live ECG monitor, amber Nurse Call beacons, and Code-Red Emergency Alert strobes.',
    chips: ['Circadian Lighting', 'Nurse Call Link', 'HEPA Airflow'],
    defaultCamera: { pos: [11.8, 8.4, 12.6], target: [0, 1.2, 0.1] },
    baselineWatts: 4100,
    allOnGa: '4/0/0',
    allOffGa: '4/0/9',
    keypadButtons: HOSPITAL_BUTTONS,
    defaultState: {
      zones: makeDefaultZones(HOSPITAL_BUTTONS),
      dimLevel: 84,
      blindPosition: 20,
      hvac: true,
      tempSetpoint: 21,
      fan: true,
      fanSpeed: 2,
      colorTemp: 4700,
    },
    rooms: [
      {
        id: 'reception',
        name: 'Reception & Nurse Desk',
        shortLabel: 'Reception',
        subtitle: 'Triage desk, queue monitors & central nurse call hub',
        gaBase: '4/0',
        cameraPos: [-2.8, 5.2, 8.8],
        cameraTarget: [-2.4, 1.2, 2.0],
        defaultWatts: 360,
      },
      {
        id: 'emergency',
        name: 'Emergency Bay',
        shortLabel: 'Emergency',
        subtitle: 'High-CRI ER bay, red-cross beacon, crash cart & ambulance door',
        gaBase: '4/0',
        cameraPos: [7.6, 5.4, 8.2],
        cameraTarget: [3.2, 1.2, 1.8],
        defaultWatts: 580,
      },
      {
        id: 'opTheatre',
        name: 'Operating Theatre',
        shortLabel: 'Op. Theatre',
        subtitle: 'Shadowless surgical dome light, HEPA laminar flow & scrub zone',
        gaBase: '4/1',
        cameraPos: [-7.6, 5.8, -5.8],
        cameraTarget: [-3.0, 1.2, -2.8],
        defaultWatts: 920,
      },
      {
        id: 'icu',
        name: 'ICU & Ward',
        shortLabel: 'ICU & Ward',
        subtitle: 'Articulated clinical beds, live ECG vitals & privacy blinds',
        gaBase: '4/1',
        cameraPos: [7.8, 5.8, -5.6],
        cameraTarget: [3.0, 1.2, -2.8],
        defaultWatts: 640,
      },
    ],
    scenes: [
      {
        id: 'clinical',
        label: 'Clinical Active',
        description: 'Reception, ER, Op. Theatre & ICU illuminated at 5000K.',
        ga: '4/0/10',
        zones: { reception: true, emergency: true, opTheatre: true, icuWard: true, nurseCall: false, emergencyAlert: false },
        dimLevel: 88,
        blindPosition: 15,
        colorTemp: 5000,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'nurse',
        label: 'Nurse Call Active',
        description: 'Amber visual beacons engage across beds & central desk.',
        ga: '4/2/10',
        zones: { reception: true, emergency: true, opTheatre: true, icuWard: true, nurseCall: true, emergencyAlert: false },
        dimLevel: 92,
        blindPosition: 20,
        colorTemp: 4700,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'codeRed',
        label: 'Emergency Alert',
        description: 'Flashing crimson ER strobes & evacuation path lights.',
        ga: '4/2/11',
        zones: { reception: true, emergency: true, opTheatre: true, icuWard: true, nurseCall: true, emergencyAlert: true },
        dimLevel: 100,
        blindPosition: 0,
        colorTemp: 5400,
        hvac: true,
        fan: true,
        fanSpeed: 3,
      },
      {
        id: 'quiet',
        label: 'Quiet Standby',
        description: 'Low-glare patient rest with clinical alerts on standby.',
        ga: '4/0/9',
        zones: { reception: false, emergency: false, opTheatre: false, icuWard: false, nurseCall: false, emergencyAlert: false },
        dimLevel: 0,
        blindPosition: 100,
        hvac: true,
        fan: true,
        fanSpeed: 1,
      },
    ],
    highlights: [
      {
        title: 'Dual-Tier Visual Alerts',
        body: 'Test calm amber Nurse Call indicators separately from high-visibility Emergency Alert strobes and pulsing corridor evacuation guides.',
      },
      {
        title: 'Color-Coded Clinical Zones',
        body: 'Clearly distinguish sterile teal Operating Theatre, crimson Emergency bay, and serene circadian ICU & Ward suites at a glance.',
      },
      {
        title: 'Live ECG & HEPA Airflow',
        body: 'Dynamic vitals monitor screens respond directly to Emergency Alert states while positive-pressure HEPA air exchange runs continuously.',
      },
    ],
  },

  theatre: {
    id: 'theatre',
    label: 'Home Theatre',
    eyebrow: 'DEDICATED PRIVATE CINEMA 3D',
    title: 'Acoustic Private Cinema & Media Suite',
    description:
      'Explore an open-top private cinema engineered for unobstructed viewing, featuring four sculpted walnut corner surround speakers with pulsing woofer cones and concentric acoustic sound waves, a truss-mounted 4K laser projector whose light cone shoots directly from the lens onto the screen to reveal the company logo, motorized velvet drapes, and Projector On / Projector Off control.',
    chips: ['4-Corner Sound Waves', 'Projector Beam Sequence', 'Open-Top Cutaway'],
    defaultCamera: { pos: [10.4, 7.6, 11.2], target: [0, 1.3, -0.3] },
    baselineWatts: 1850,
    allOnGa: '5/0/0',
    allOffGa: '5/0/9',
    keypadButtons: THEATRE_BUTTONS,
    defaultState: {
      zones: makeDefaultZones(THEATRE_BUTTONS),
      dimLevel: 68,
      blindPosition: 10,
      hvac: true,
      tempSetpoint: 21,
      fan: true,
      fanSpeed: 2,
      colorTemp: 2800,
    },
    rooms: [
      {
        id: 'screen',
        name: 'Projection Screen & Stage',
        shortLabel: 'Stage',
        subtitle: 'Frameless live screen, front corner speakers, subwoofers & velvet drapes',
        gaBase: '5/0',
        cameraPos: [0.0, 4.0, 5.6],
        cameraTarget: [0.0, 1.65, -4.6],
        defaultWatts: 480,
      },
      {
        id: 'frontRow',
        name: 'Front Seating Tier',
        shortLabel: 'Front Row',
        subtitle: 'Plush leather recliners inside the animated acoustic sweet spot',
        gaBase: '5/1',
        cameraPos: [6.8, 4.4, 2.8],
        cameraTarget: [0.0, 1.0, -1.0],
        defaultWatts: 180,
      },
      {
        id: 'rearRow',
        name: 'VIP Tier & Projector Truss',
        shortLabel: 'VIP Tier',
        subtitle: 'Stepped riser, rear steel projector pillar & concession bar',
        gaBase: '5/2',
        cameraPos: [-7.2, 4.8, 5.8],
        cameraTarget: [0.0, 1.5, 2.9],
        defaultWatts: 220,
      },
      {
        id: 'acoustics',
        name: '4-Corner Speaker Array',
        shortLabel: 'Speakers',
        subtitle: 'Four walnut corner surround speakers with glowing acoustic wave rings',
        gaBase: '5/0',
        cameraPos: [7.6, 5.2, 2.4],
        cameraTarget: [-3.8, 1.8, -1.8],
        defaultWatts: 120,
      },
    ],
    scenes: [
      {
        id: 'projectorOn',
        label: 'Projector On',
        description: 'Laser beam cone shoots from the projector lens to illuminate the logo on screen.',
        ga: '5/0/10',
        zones: { cove: true, surround: true, projectorOn: true, projectorOff: false, curtains: false, acousticDoor: false },
        dimLevel: 68,
        blindPosition: 10,
        colorTemp: 2700,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'intermission',
        label: 'Intermission',
        description: 'Warm cove glow rises while the acoustic door opens to the lounge.',
        ga: '5/0/11',
        zones: { cove: true, surround: true, projectorOn: true, projectorOff: false, curtains: false, acousticDoor: true },
        dimLevel: 84,
        blindPosition: 10,
        colorTemp: 3000,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'soundOnly',
        label: 'Sound Only',
        description: 'All four corner speakers radiate acoustic waves with projector retracted.',
        ga: '5/0/12',
        zones: { cove: true, surround: true, projectorOn: false, projectorOff: true, curtains: false, acousticDoor: false },
        dimLevel: 76,
        blindPosition: 10,
        colorTemp: 3200,
        hvac: true,
        fan: true,
        fanSpeed: 2,
      },
      {
        id: 'closed',
        label: 'Projector Off',
        description: 'Logo clears and the light cone retracts smoothly back into the projector lens.',
        ga: '5/0/9',
        zones: { cove: false, surround: false, projectorOn: false, projectorOff: true, curtains: false, acousticDoor: false },
        dimLevel: 0,
        blindPosition: 100,
        hvac: false,
        fan: false,
      },
    ],
    highlights: [
      {
        title: 'Projector On / Projector Off',
        body: 'Press Projector On to shoot the laser cone from the lens until it hits the screen and reveals the company logo; press Projector Off to reverse it.',
      },
      {
        title: 'Four-Corner Surround Array',
        body: 'Sculpted walnut surround speakers sit in all four corners angled inward, emitting concentric expanding acoustic wave rings and floor sweet-spot ripples.',
      },
      {
        title: 'Unobstructed Open-Top View',
        body: 'The open-top acoustic shell exposes every tier, step LED, live speaker animation, and projection light cone from any orbit angle.',
      },
    ],
  },
};
