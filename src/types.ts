export enum Severity {
  RED = 'red', // Poor lighting, dangerous, infrastructure issue
  YELLOW = 'yellow', // Deserted walkway, needs a walking buddy
  GREEN = 'green', // Safe, active shuttle zone, high traffic
}

export type PulseCategory = 'Broken Light' | 'No Shuttle' | 'Dark Path' | 'Suspicious' | 'Safe Zone' | 'Other';

export interface Pulse {
  id: string;
  category: PulseCategory;
  severity: Severity;
  locationName: string;
  description: string;
  x: number; // Percentage on visual vector map (0-100)
  y: number; // Percentage on visual vector map (0-100)
  reporter: string;
  upvotes: number;
  createdAt: string;
  active: boolean;
}

export interface WalkGroup {
  id: string;
  creatorName: string;
  creatorAvatar: string;
  startLocation: string;
  destination: string;
  departureTime: string;
  notes: string;
  members: string[]; // usernames of joined walkers
  status: 'seeking' | 'active' | 'completed';
  createdAt: string;
}

export interface GroupChatMessage {
  id: string;
  groupId: string;
  sender: string;
  text: string;
  time: string;
}

export interface ShuttleRoute {
  id: string;
  name: string;
  lastSeen: string;
  waitMinutes: number;
  crowdLevel: 'Low' | 'Medium' | 'High';
  status: 'On Time' | 'Delayed' | 'Crowded';
  routePoints: { x: number; y: number }[]; // Coordinates on scale
  currentPos: { x: number; y: number };
}

export interface SOSAlert {
  id: string;
  reporter: string;
  location: string;
  time: string;
  radiusMeters: number;
  active: boolean;
}
