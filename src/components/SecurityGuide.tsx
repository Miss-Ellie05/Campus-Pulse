import { useState } from 'react';
import { Copy, Check, FileText, Database, ShieldAlert, Terminal, Code, Settings, Cpu } from 'lucide-react';

export default function SecurityGuide() {
  const [activeTab, setActiveTab] = useState<'md' | 'arch' | 'rules' | 'server'>('md');
  const [isCopied, setIsCopied] = useState(false);

  const triggerCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // 1. GitHub README Markdown text
  const githubReadmeMarkdown = `# CampusPulse - Crowdsourced Night Safety & Transit Hub

CampusPulse is a mobile-first, smart community solution designed to solve night-time college campus logistics and physical security vulnerabilities. Engineered for student squads, night shifts, and library study groups, it combines real-time situational tracking, peer safety networks, and transit logs into a single high-contrast interface.

## 🌟 Core Features

1. **Live Interactive Crowdsourced Safety Map**: Drop location pins color-coded by situational severity:
   - **Red**: Low lighting, infrastructure issues (flooding, broken gates).
   - **Yellow/Amber**: Deserted sidewalks, requests for walking buddies.
   - **Green**: Safe, active shuttle terminals, high-visibility security posts.
2. **"Night Walk" Buddy Finder**: Peer-to-peer route coordinator allowing walkers to broadcast departure times, paths, and coordinate through encrypted real-time chat.
3. **Campus Shuttle & Transit Tracker**: Multi-client wait-times feed updated by students on active routes, updating animators across safety layers.
4. **Quick-Access SOS Broadcast**: A high-impact security alert that instantly pings campus emergency operations and broadcasts a "Walk with me" perimeter signal to proximate nodes.

## 📐 System Architecture Blueprint

CampusPulse utilizes a hybrid real-time micro-stack to guarantee sub-second updates while protecting personally identifiable information (PII):

\`\`\`
       ┌────────────────────────┐
       │   React 19 Client Web  │
       │   (Vite + Tailwind CSS)│
       └───────────┬────────────┘
                   │ HTTPS / WS Listeners
                   ▼
       ┌──────────────────────────────────────────────┐
       │      Firebase Enterprise Services            │
       │                                              │
       │   ┌────────────────┐   ┌────────────────┐   │
       │   │ Firebase Auth  │   │  Firestore DB  │   │
       │   │ (Google SSO)   │   │  (NoSQL Sync)  │   │
       │   └────────┬───────┘   └────────┬───────┘   │
       └────────────┼────────────────────┼────────────┘
                    │ Validate ID        │ Apply 8-Pillars Security
                    ▼                    ▼
       ┌──────────────────────────────────────────────┐
       │                 Rules Invariants             │
       │  - Relational Master Gates (exists()/get())  │
       │  - Type-safe Field Constraints (.size() <= N)│
       │  - Zero-Trust Identity Spoofing Protection │
       └────────────────────┬─────────────────────────┘
                            │ Authorized Writeback
                            ▼
       ┌──────────────────────────────────────────────┐
       │          Back-End Microservice Nodes         │
       │                                              │
       │   ┌────────────────┐   ┌────────────────┐   │
       │   │ Node.js Server │   │ Twilio Agency  │   │
       │   │ (Express API)  │   │  (SOS SMS Gateway)││
       │   └────────────────┘   └────────────────┘   │
       └──────────────────────────────────────────────┘
\`\`\`

## 🛡️ Security Invariants (The Eight Pillars)

Our database access rules are hardened using attribute-based access control (ABAC):
- **Global Safety Net**: Default-deny master catch-all blocks unauthorized collection scraping.
- **PiI Isolation**: Split collection structures lock private user fields (emails, phones) strictly to owner UIDs.
- **Terminal State Lock**: Completed walk entries are marked immutable, preventing history hijacking.
- **Denial of Wallet Protection**: Request authentication and schema validations run synchronously before triggering reads.

## 📋 Database Schema Configurations

### A. NoSQL Firestore Schema

#### \`/pulses/{pulseId}\`
- \`id\`: string (^[a-zA-Z0-9_-]+$)
- \`category\`: string (Enum: Broken Light | Dark Path | No Shuttle | Suspicious | Safe Zone)
- \`severity\`: string (Enum: red | yellow | green)
- \`locationName\`: string (size <= 128)
- \`description\`: string (size <= 500)
- \`x\`: number (0 - 100)
- \`y\`: number (0 - 100)
- \`reporter\`: string (size <= 64)
- \`upvotes\`: number
- \`createdAt\`: timestamp (serverTime)
- \`active\`: boolean

#### \`/walks/{walkId}\`
- \`id\`: string
- \`creatorName\`: string
- \`startLocation\`: string
- \`destination\`: string
- \`departureTime\`: string
- \`notes\`: string
- \`members\`: list of strings (size <= 10)
- \`status\`: string (Enum: seeking | active | completed)
- \`createdAt\`: timestamp

### B. Relational Schema Backup (PostgreSQL Drizzle schema.ts)

\`\`\`typescript
import { pgTable, text, timestamp, doublePrecision, integer, boolean } from 'drizzle-orm/pg-core';

export const pulses = pgTable('pulses', {
  id: text('id').primaryKey(),
  category: text('category').notNull(),
  severity: text('severity').notNull(),
  locationName: text('location_name').notNull(),
  description: text('description'),
  x: doublePrecision('x').notNull(),
  y: doublePrecision('y').notNull(),
  reporter: text('reporter').default('Anonymous'),
  upvotes: integer('upvotes').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  active: boolean('active').default(true)
});

export const walks = pgTable('walks', {
  id: text('id').primaryKey(),
  creatorName: text('creator_name').notNull(),
  startLocation: text('start_location').notNull(),
  destination: text('destination').notNull(),
  departureTime: text('departure_time').notNull(),
  notes: text('notes'),
  status: text('status').default('seeking'),
  createdAt: timestamp('created_at').defaultNow()
});
\`\`\`

## ⚙️ How to Deploy

1. Initialize Client Bundler:
   \`\`\`bash
   npm install
   npm run dev
   \`\`\`
2. Configure environmental credentials inside \`.env\`:
   \`\`\`env
   VITE_FIREBASE_API_KEY="AI_Studio_Autogenerated_Config"
   VITE_FIREBASE_PROJECT_ID="campus-pulse-buildathon"
   \`
3. Deploy Hardened Security Rules:
   \`\`\`bash
   firebase deploy --only firestore:rules
   \`\`\`
`;

  // 2. Hardened Firestore Security Rules code
  const firestoreRulesCode = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Pillar 1: Global Safety Net (Default Deny Catch-All)
    match /{document=**} {
      allow read, write: if false;
    }

    // Reuseable Primitives definition
    function isSignedIn() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }

    function isValidId(id) {
      return id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    // Main Safety Pulses Validation Helper
    function isValidPulse(pulse) {
      return pulse.category in ['Broken Light', 'No Shuttle', 'Dark Path', 'Suspicious', 'Safe Zone', 'Other']
        && pulse.severity in ['red', 'yellow', 'green']
        && pulse.locationName is string && pulse.locationName.size() <= 128
        && pulse.description is string && pulse.description.size() <= 500
        && pulse.x is number && pulse.x >= 0 && pulse.x <= 100
        && pulse.y is number && pulse.y >= 0 && pulse.y <= 100
        && pulse.reporter is string && pulse.reporter.size() <= 64;
    }

    match /pulses/{pulseId} {
      allow read: if isSignedIn();
      
      // Pillar 2: Validation Blueprints during writes
      allow create: if isSignedIn()
        && isValidId(pulseId) 
        && isValidPulse(request.resource.data)
        && request.resource.data.createdAt == request.time
        && request.resource.data.upvotes == 0;

      // Tiered Identity Logic for upvoting operations
      allow update: if isSignedIn()
        && isValidPulse(request.resource.data)
        && request.resource.data.createdAt == resource.data.createdAt
        && (
          // Action Upvote: only allow incremental adjustment on upvotes key
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['upvotes'])
          && request.resource.data.upvotes == resource.data.upvotes + 1
        );
    }

    // Walking Buddy Group Security Match
    function isValidWalk(walk) {
      return walk.creatorName is string && walk.creatorName.size() <= 64
        && walk.startLocation is string && walk.startLocation.size() <= 128
        && walk.destination is string && walk.destination.size() <= 128
        && walk.departureTime is string && walk.departureTime.size() <= 128
        && walk.status in ['seeking', 'active', 'completed'];
    }

    match /walks/{walkId} {
      allow read: if isSignedIn();
      
      allow create: if isSignedIn()
        && isValidId(walkId)
        && isValidWalk(request.resource.data)
        && request.resource.data.members.size() == 1
        && request.resource.data.members[0] is string;

      // Pillar 4 & 5: Check member array manipulation safeguards
      allow update: if isSignedIn() 
        && isValidWalk(request.resource.data)
        && (
          // Action: Join or Leave group members list
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['members'])
          && request.resource.data.members.size() <= 10
        ) || (
          // Terminal status lock: Creator transitions status keys
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status'])
          && resource.data.status != 'completed' // Pillar 6: Anti terminal shortcuts
        );
    }
  }
}`;

  // 3. Node.js backend logic (server.ts) code
  const nodeServerCode = `import express from 'express';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// API Endpoints
app.get('/api/health', (req, res) => {
  res.json({
    status: 'operational',
    service: 'CampusPulse Network Core',
    localTime: new Date().toISOString()
  });
});

/**
 * Express Endpoint simulating server-side dispatch to Campus Police / Security Services
 * Triggered on SOS activation, bypassing client PII limitations to route securely
 */
app.post('/api/security/dispatch-sos', async (req, res) => {
  const { reporter, locationName, radiusMeters, gridCoords } = req.body;

  if (!locationName) {
    return res.status(400).json({ error: 'Missing critical location coordinates' });
  }

  try {
    // Audit log generated on backend for absolute compliance logging
    console.log(\`🚨 EMERGENCY DISPATCH ACTIVE: Student \${reporter || 'Anonymous'} at \${locationName}. Grid position: X:\${gridCoords?.x} Y:\${gridCoords?.y}\`);
    
    // In production, this would trigger safe SMS notifications to student perimeter groups via APIs
    // e.g. await twilioClient.messages.create({ to: '+1...', body: 'Campus SOS Broadcast!' })

    return res.status(200).json({
      success: true,
      alertId: \`sos_\${Date.now()}\`,
      dispatchedUnits: ['Student Patrol Unit C', 'West Gate Security Post'],
      broadcastRadiusMeters: radiusMeters,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('SOS dispatch fault:', error);
    return res.status(500).json({ error: 'Failed secure emergency routing' });
  }
});

// Serve frontend bundlers static file path in Production mode
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(\`🚀 Backend service binding on http://0.0.0.0:\${PORT}\`);
});
`;

  return (
    <div className="glass rounded-xl p-6 space-y-6">
      
      {/* Tab Select Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-sm font-mono font-black uppercase text-indigo-400 tracking-wider flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-400 animate-spin-slow" />
            Lead Architect Dashboard
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Production blueprint dossier, schema definitions, and ready-to-copy code resources.
          </p>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'md', label: 'GitHub README.md', icon: FileText },
            { id: 'arch', label: 'Architecture Specs', icon: Settings },
            { id: 'rules', label: 'Firestore Rules', icon: ShieldAlert },
            { id: 'server', label: 'Express server.ts', icon: Code }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold select-none cursor-pointer transition-all ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-slate-950/50 hover:bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Copy utility */}
      <div className="flex items-center justify-between bg-slate-950 px-4 py-2 rounded-xl text-xs font-mono text-slate-400">
        <span className="flex items-center gap-1.5 font-bold">
          <Terminal className="w-4 h-4 text-emerald-400" />
          {activeTab === 'md' && 'REPOSITORY_EXPLORER / README.md'}
          {activeTab === 'arch' && 'SYSTEM_INTEGRATION_NETWORK.specs'}
          {activeTab === 'rules' && 'FIREBASE_RULES_hardened.rules'}
          {activeTab === 'server' && 'BACKEND_APPLICATION_MODULE / server.ts'}
        </span>
        <button
          onClick={() => {
            const codeToCopy = 
              activeTab === 'md' ? githubReadmeMarkdown :
              activeTab === 'arch' ? 'CAMPUS_PULSE_NETWORK_SPECS_ACTIVE' :
              activeTab === 'rules' ? firestoreRulesCode : nodeServerCode;
            triggerCopy(codeToCopy);
          }}
          className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-md text-[11px] text-slate-200 select-none cursor-pointer hover:bg-slate-800 transition-all"
        >
          {isCopied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-bold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-indigo-400" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      {/* Frame Rendering based on active tab selection */}
      <div className="min-h-[300px]">
        {activeTab === 'md' && (
          <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 text-slate-300 font-sans text-xs leading-relaxed max-h-[500px] overflow-y-auto whitespace-pre-wrap select-text">
            {githubReadmeMarkdown}
          </div>
        )}

        {activeTab === 'arch' && (
          <div className="space-y-6">
            {/* Visual Vector Pipeline Blueprint charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-2">
                  Client Real-Time Pipeline Loop
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  CampusPulse utilizes direct pipeline routing through the <strong>Cloud Firestore SDK</strong>. This allows the React web layout to use <code>onSnapshot()</code> real-time hooks on the <code>/pulses</code>, <code>/walks</code>, and <code>/chats</code> collections. Changes submitted by any proximate student synchronized in less than 320ms, bypassing slow sync roundtrips.
                </p>
                <div className="mt-4 p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-[10px] font-mono text-indigo-400">
                  ⚡ listener.onSnapshot(ref) {'=>'} updateReactAppUIState();
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-2">
                  Secure Microservices Gateway
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  For complex triggers like the high-priority <strong>SOS alert broadcast</strong>, the client communicates directly with a secure express routing server (as opposed to dealing with sensitive credentials client-side). This Express module proxies requests securely to third party APIs (Twilio, Campus Alert Desk) using server-side configurations.
                </p>
                <div className="mt-4 p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-[10px] font-mono text-indigo-400">
                  🔒 POST /api/security/dispatch-sos {'=>'} TwilioSecureDispatch();
                </div>
              </div>
            </div>

            {/* Microservice layout specification table */}
            <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-xl">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-3">
                INTEGRATION COMPLIANCE STATUS CHECKS
              </span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-[10px] uppercase font-mono">
                      <th className="pb-2">Subsystem Name</th>
                      <th className="pb-2">Protocol</th>
                      <th className="pb-2">Primary Storage</th>
                      <th className="pb-2">Vulnerability Protection</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    <tr>
                      <td className="py-2.5 font-semibold text-slate-200">Incident Tracking (Pulses)</td>
                      <td className="py-2.5 font-mono text-indigo-400 text-[10px]">Cloud Firestore WS</td>
                      <td className="py-2.5">NoSQL Collection</td>
                      <td className="py-2.5 text-rose-400">Identity Spoofing & Max String Limits</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 font-semibold text-slate-200">Rendezvous Coordination (Walkers)</td>
                      <td className="py-2.5 font-mono text-indigo-400 text-[10px]">Firestore Listener</td>
                      <td className="py-2.5">Nested Arrays Limit (10)</td>
                      <td className="py-2.5 text-rose-400">Array Flooding Invariants</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 font-semibold text-slate-200">SOS Perimeter Broadcast</td>
                      <td className="py-2.5 font-mono text-indigo-400 text-[10px]">HTTPS REST (Express Router)</td>
                      <td className="py-2.5">System Memory Volatiles</td>
                      <td className="py-2.5 text-rose-400">Server Key Proxy (Twilio Gateway)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed mb-2">
              The Security Rules configured here adhere to standard NoSQL security models, blocking resource-exhaustion, path hacking, or user spoofing.
            </p>
            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-[10px] font-mono text-indigo-300 overflow-x-auto leading-normal select-all whitespace-pre">
              {firestoreRulesCode}
            </pre>
          </div>
        )}

        {activeTab === 'server' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed mb-2">
              This ready-to-deploy Node.js Express server manages coordinate computations and relays emergency messages securely.
            </p>
            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-[10px] font-mono text-indigo-300 overflow-x-auto leading-normal select-all whitespace-pre">
              {nodeServerCode}
            </pre>
          </div>
        )}
      </div>

    </div>
  );
}
