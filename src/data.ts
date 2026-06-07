import { Severity, Pulse, WalkGroup, ShuttleRoute, SOSAlert } from './types';

export const CAMPUS_BUILDINGS = [
  { id: '1', name: 'Alden Library', x: 50, y: 50, desc: 'Central study hub, open 24/7' },
  { id: '2', name: 'Science & Tech Hall', x: 30, y: 32, desc: 'Lab building with dark rear walkway' },
  { id: '3', name: 'North Residence Quad', x: 20, y: 70, desc: 'High density student dorms area' },
  { id: '4', name: 'West Parking Deck', x: 80, y: 25, desc: 'Large structure, noted poor light on Lvl 3' },
  { id: '5', name: 'Falcon Athletics Center', x: 75, y: 80, desc: 'Gym and athletic complex' },
  { id: '6', name: 'Student Activity Union', x: 45, y: 22, desc: 'Dining hall and campus security post' },
  { id: '7', name: 'South Commons Dining', x: 52, y: 85, desc: 'Dining hall, shuttle loop connector' },
  { id: '8', name: 'Engineering Foundry', x: 78, y: 52, desc: 'Makerspace and laboratory complex' }
];

export const INITIAL_PULSES: Pulse[] = [
  {
    id: 'p1',
    category: 'Broken Light',
    severity: Severity.RED,
    locationName: 'Rear Alley - Science & Tech Hall',
    description: 'All 3 floodlights are dark. Extremely hard to see paths walking from the labs toward North Quad.',
    x: 28,
    y: 35,
    reporter: 'Marcus K.',
    upvotes: 18,
    createdAt: '10 mins ago',
    active: true
  },
  {
    id: 'p2',
    category: 'Dark Path',
    severity: Severity.RED,
    locationName: 'Alden Forest Walkway',
    description: 'Path lights flickering. Pitch black in the middle stretch near the old fountain.',
    x: 62,
    y: 58,
    reporter: 'Siddharth M.',
    upvotes: 24,
    createdAt: '24 mins ago',
    active: true
  },
  {
    id: 'p3',
    category: 'Dark Path',
    severity: Severity.YELLOW,
    locationName: 'West Parking Deck - Level 3',
    description: 'Very few cars left on Level 3. Walkways are deserted, recommend requesting walking companion.',
    x: 82,
    y: 28,
    reporter: 'Jenny L.',
    upvotes: 9,
    createdAt: '42 mins ago',
    active: true
  },
  {
    id: 'p4',
    category: 'Safe Zone',
    severity: Severity.GREEN,
    locationName: 'Student Union Plaza',
    description: 'Well-lit. Active Student Security escort cart stationed here right now.',
    x: 45,
    y: 19,
    reporter: 'Officer Davis',
    upvotes: 14,
    createdAt: '1 hour ago',
    active: true
  },
  {
    id: 'p5',
    category: 'No Shuttle',
    severity: Severity.YELLOW,
    locationName: 'South Commons Stop',
    description: 'Night shuttle missed the 10:15 scheduled pass. About 12 students waiting.',
    x: 52,
    y: 88,
    reporter: 'Aisha T.',
    upvotes: 7,
    createdAt: '15 mins ago',
    active: true
  }
];

export const INITIAL_WALKS: WalkGroup[] = [
  {
    id: 'w1',
    creatorName: 'Aisha Patel',
    creatorAvatar: '👩🏽‍💻',
    startLocation: 'Alden Library',
    destination: 'North Residence Quad',
    departureTime: '10:45 PM (In 10 mins)',
    notes: 'Studying late at Library. Walking down the forest trail, want to cluster together for safety!',
    members: ['Aisha Patel', 'Kevin S.', 'Ria Chen'],
    status: 'seeking',
    createdAt: '10 mins ago'
  },
  {
    id: 'w2',
    creatorName: 'Marcus Vance',
    creatorAvatar: '👨🏻‍🎓',
    startLocation: 'Engineering Foundry',
    destination: 'West Parking Deck',
    departureTime: '10:55 PM (In 20 mins)',
    notes: 'Heading back after finishing lab build. Taking the bypass sidewalk. Let’s walk!',
    members: ['Marcus Vance'],
    status: 'seeking',
    createdAt: '5 mins ago'
  },
  {
    id: 'w3',
    creatorName: 'Zoe Jenkins',
    creatorAvatar: '👩🏻‍🎨',
    startLocation: 'Student Activity Union',
    destination: 'South Commons Dining',
    departureTime: 'Ended 5 mins ago',
    notes: 'Walking back from dinner club. Safe walk, completed smoothly.',
    members: ['Zoe Jenkins', 'Nate Robinson'],
    status: 'completed',
    createdAt: '40 mins ago'
  }
];

export const SHUTTLES: ShuttleRoute[] = [
  {
    id: 'sh1',
    name: 'Red Line Loop (Express)',
    lastSeen: 'Entering North Campus',
    waitMinutes: 4,
    crowdLevel: 'High',
    status: 'On Time',
    routePoints: [
      { x: 50, y: 50 }, // Library
      { x: 45, y: 22 }, // Union
      { x: 80, y: 25 }, // West Deck
      { x: 78, y: 52 }, // Engineering
      { x: 50, y: 50 }  // Back to Library
    ],
    currentPos: { x: 55, y: 23 }
  },
  {
    id: 'sh2',
    name: 'Blue Line Loop (Dorm Connector)',
    lastSeen: 'Leaving South Commons',
    waitMinutes: 12,
    crowdLevel: 'Medium',
    status: 'Delayed',
    routePoints: [
      { x: 20, y: 70 }, // North Dorms
      { x: 30, y: 32 }, // Science Hall
      { x: 52, y: 85 }, // South Commons
      { x: 75, y: 80 }, // Gym
      { x: 20, y: 70 }  // Back to North Dorms
    ],
    currentPos: { x: 45, y: 79 }
  }
];
