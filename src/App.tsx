import { useState, useEffect, FormEvent } from 'react';
import {
  Map,
  Users,
  Bus,
  Shield,
  ShieldAlert,
  Clock,
  User,
  Plus,
  Bell,
  Check,
  CheckCircle,
  AlertOctagon,
  Copy,
  Terminal,
  HelpCircle,
  Sun,
  Moon
} from 'lucide-react';

import { Severity, Pulse, WalkGroup, ShuttleRoute, GroupChatMessage, SOSAlert } from './types';
import { CAMPUS_BUILDINGS, INITIAL_PULSES, INITIAL_WALKS, SHUTTLES } from './data';

import InteractiveMap from './components/InteractiveMap';
import IncidentSlideSheet from './components/IncidentSlideSheet';
import BuddySystem from './components/BuddySystem';
import ShuttleTracker from './components/ShuttleTracker';
import SecurityGuide from './components/SecurityGuide';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const cached = localStorage.getItem('cp_theme');
    return (cached as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
    localStorage.setItem('cp_theme', theme);
  }, [theme]);

  // Navigation active state
  const [activeTab, setActiveTab] = useState<'map' | 'buddy' | 'transit' | 'guide'>('map');

  // Load state with local storage backups to simulate persistent state engine
  const [pulses, setPulses] = useState<Pulse[]>(() => {
    const cached = localStorage.getItem('cp_pulses');
    return cached ? JSON.parse(cached) : INITIAL_PULSES;
  });

  const [walks, setWalks] = useState<WalkGroup[]>(() => {
    const cached = localStorage.getItem('cp_walks');
    return cached ? JSON.parse(cached) : INITIAL_WALKS;
  });

  const [shuttles, setShuttles] = useState<ShuttleRoute[]>(SHUTTLES);

  const [chatMessages, setChatMessages] = useState<GroupChatMessage[]>(() => {
    const cached = localStorage.getItem('cp_chats');
    if (cached) return JSON.parse(cached);

    // Initial coordination chats
    return [
      { id: 'm1', groupId: 'w1', sender: 'Aisha Patel', text: 'Hey guys, I am sitting by the central water fountain on Floor 1 of Library.', time: '10:35 PM' },
      { id: 'm2', groupId: 'w1', sender: 'Kevin S.', text: 'Cool, packing up my math textbooks now. Be down in 5 mins.', time: '10:38 PM' },
      { id: 'm3', groupId: 'w1', sender: 'Ria Chen', text: 'I am right outside the elevator already. Ready when you are.', time: '10:40 PM' },
      { id: 'm4', groupId: 'w2', sender: 'Marcus Vance', text: 'Still at the Engineering lab desk. Cleaning up the 3D printer and then leaving.', time: '10:50 PM' },
    ];
  });

  // Client User customization state
  const [sessionUser, setSessionUser] = useState<string>(() => {
    const names = ['Sarah_K', 'Alex_D', 'Tyler_W', 'Nisha_P', 'Jordan_B'];
    return names[Math.floor(Math.random() * names.length)];
  });
  
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [userInputVal, setUserInputVal] = useState(sessionUser);

  // Safety reporting coordinates state
  const [selectedX, setSelectedX] = useState<number>(30);
  const [selectedY, setSelectedY] = useState<number>(32);
  const [selectedLocationName, setSelectedLocationName] = useState<string>('Science & Tech Hall');
  const [isSlideOpen, setIsSlideOpen] = useState(false);

  // SOS Emergency system state
  const [sosActive, setSosActive] = useState(false);
  const [sosSuccessDetails, setSosSuccessDetails] = useState<any | null>(null);

  // UTC/Local Clock tracking state
  const [currentTime, setCurrentTime] = useState<string>('');

  // Save changes to client storage when states shift
  useEffect(() => {
    localStorage.setItem('cp_pulses', JSON.stringify(pulses));
  }, [pulses]);

  useEffect(() => {
    localStorage.setItem('cp_walks', JSON.stringify(walks));
  }, [walks]);

  useEffect(() => {
    localStorage.setItem('cp_chats', JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Current clock ticker loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // AUTOMATED TRANSIT COORDINATORS SIMULATION LOOP
  // Interpolates shuttle positions around their route paths every 2 seconds to make the map animate beautifully!
  useEffect(() => {
    const interval = setInterval(() => {
      setShuttles((prevShuttles) =>
        prevShuttles.map((shuttle) => {
          // Find direct route index coordinates index
          const points = shuttle.routePoints;
          const current = shuttle.currentPos;
          
          // Simple interpolation: find next point on the list
          let targetIndex = 0;
          let minDistance = 9999;
          
          // Find which point we are closest to
          points.forEach((p, idx) => {
            const dist = Math.sqrt(Math.pow(p.x - current.x, 2) + Math.pow(p.y - current.y, 2));
            if (dist < minDistance) {
              minDistance = dist;
              targetIndex = idx;
            }
          });

          // Head toward next index
          const nextIndex = (targetIndex + 1) % points.length;
          const targetPoint = points[nextIndex];

          // Calculate step shift
          const dx = targetPoint.x - current.x;
          const dy = targetPoint.y - current.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          let newX = current.x;
          let newY = current.y;

          if (distance <= 4) {
            // snapped to target node
            newX = targetPoint.x;
            newY = targetPoint.y;
          } else {
            // step 4% closer
            newX += (dx / distance) * 4;
            newY += (dy / distance) * 4;
          }

          // Randomize timing slightly to look like slow traffic
          const waitMinutesOffset = Math.random() > 0.8
            ? Math.max(1, shuttle.waitMinutes + (Math.random() > 0.5 ? 1 : -1))
            : shuttle.waitMinutes;

          return {
            ...shuttle,
            currentPos: { x: Math.round(newX), y: Math.round(newY) },
            waitMinutes: waitMinutesOffset
          };
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // State Handler: Adding a new safety pulse logged from map/modal
  const handleAddPulse = (newPulseData: Omit<Pulse, 'id' | 'createdAt' | 'upvotes' | 'active'>) => {
    const createdPulse: Pulse = {
      ...newPulseData,
      id: `p_${Date.now()}`,
      upvotes: 0,
      createdAt: 'Just now',
      active: true,
    };

    setPulses([createdPulse, ...pulses]);
  };

  // State Handler: Map coordinates click sync
  const handleMapSelectCoordinates = (x: number, y: number, name: string) => {
    setSelectedX(x);
    setSelectedY(y);
    setSelectedLocationName(name);
    // Auto slide open form when clicking map
    setIsSlideOpen(true);
  };

  // State Handler: Upvoting an incident
  const handleUpvotePulse = (pulseId: string) => {
    setPulses(
      pulses.map((p) => (p.id === pulseId ? { ...p, upvotes: p.upvotes + 1 } : p))
    );
  };

  // State Handler: Add walks route broadcaster
  const handleCreateWalk = (newWalkData: Omit<WalkGroup, 'id' | 'members' | 'status' | 'createdAt'>) => {
    const createdWalk: WalkGroup = {
      ...newWalkData,
      id: `w_${Date.now()}`,
      members: [newWalkData.creatorName],
      status: 'seeking',
      createdAt: 'Just now'
    };

    // Auto append initial chat message welcoming walkers
    const welcomeMsg: GroupChatMessage = {
      id: `m_${Date.now()}`,
      groupId: createdWalk.id,
      sender: 'System Coordinator',
      text: `Walk group initialized by ${createdWalk.creatorName}. Coordinate departure below!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setWalks([createdWalk, ...walks]);
    setChatMessages(prev => [...prev, welcomeMsg]);
  };

  // State Handler: Join buddy walk
  const handleJoinWalk = (walkId: string, userName: string) => {
    setWalks(
      walks.map((w) => {
        if (w.id === walkId && !w.members.includes(userName)) {
          // Append joined message
          const joinMsg: GroupChatMessage = {
            id: `m_${Date.now()}`,
            groupId: walkId,
            sender: 'System',
            text: `👤 ${userName} joined the walk squad!`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setChatMessages(prev => [...prev, joinMsg]);
          return { ...w, members: [...w.members, userName] };
        }
        return w;
      })
    );
  };

  // State Handler: Leave buddy walk
  const handleLeaveWalk = (walkId: string, userName: string) => {
    setWalks(
      walks.map((w) => {
        if (w.id === walkId && w.members.includes(userName)) {
          // Append parting message
          const leaveMsg: GroupChatMessage = {
            id: `m_${Date.now()}`,
            groupId: walkId,
            sender: 'System',
            text: `🚶 ${userName} departed the squad.`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setChatMessages(prev => [...prev, leaveMsg]);
          return { ...w, members: w.members.filter((m) => m !== userName) };
        }
        return w;
      })
    );
  };

  // State Handler: Send Chat Massage inside walkgroups
  const handleSendMessage = (groupId: string, sender: string, text: string) => {
    const message: GroupChatMessage = {
      id: `m_${Date.now()}`,
      groupId,
      sender,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, message]);
  };

  // State Handler: Transit logger report sync
  const handleReportShuttle = (
    shuttleId: string,
    lastSeenLocation: string,
    waitMin: number,
    crowdMax: 'Low' | 'Medium' | 'High'
  ) => {
    setShuttles(
      shuttles.map((sh) => {
        if (sh.id === shuttleId) {
          return {
            ...sh,
            lastSeen: lastSeenLocation,
            waitMinutes: waitMin,
            crowdLevel: crowdMax,
            status: waitMin > 15 ? 'Delayed' : 'On Time'
          };
        }
        return sh;
      })
    );
  };

  // State Handler: SOS Alert Broadcast Trigger simulation
  const handleTriggerSOS = () => {
    if (sosActive) {
      setSosActive(false);
      setSosSuccessDetails(null);
    } else {
      setSosActive(true);
      // Simulate Backend SMS Dispatch payload response
      setSosSuccessDetails({
        dispatchId: `DSP_${Math.floor(1000 + Math.random() * 9000)}`,
        units: ['Campus Security Escort Cart Beta', 'Northeast Quad Rover'],
        eta: '3 mins',
        sirenStatus: 'EMERGENCY_PEER_ALERTS_ROUTED_500M'
      });
    }
  };

  const handleUpdateUsernameSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (userInputVal.trim()) {
      setSessionUser(userInputVal.trim());
      setIsEditingUser(false);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans relative selection:bg-indigo-500/30 overflow-x-hidden ${
      sosActive ? 'ring-8 ring-rose-600/40' : ''
    }`}>
      
      {/* Dynamic Alarm Beacon Banner on SOS activation */}
      {sosActive && (
        <div className="bg-rose-600 text-white py-2 px-4 flex items-center justify-between text-xs font-mono font-bold uppercase tracking-widest animate-pulse relative z-50 shadow-md">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-white animate-spin-slow animate-bounce" />
            <span>🚨 CAMPUS SOS BROADCAST ACTIVE. SAFETY SECURE CONSOLE LIVE</span>
          </div>
          <button
            onClick={() => setSosActive(false)}
            className="px-3 py-1 bg-slate-950/80 border border-rose-300 rounded hover:bg-slate-900 transition-all cursor-pointer text-[10px] font-sans font-bold"
          >
            DISARM ALARM
          </button>
        </div>
      )}

      {/* HEADER BAR */}
      <header className="bg-slate-900/50 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3">
          {/* Logo badge */}
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white font-display text-sm tracking-tighter select-none">
            CP
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-sans font-bold tracking-tight text-white select-none">
                Campus<span className="text-indigo-400">Pulse</span>
              </h1>
              <div className="px-2 py-0.5 rounded bg-slate-800 text-[9px] uppercase tracking-widest text-slate-400 border border-slate-700 font-mono">
                Buildathon Edition
              </div>
            </div>
            <p className="text-[10.5px] text-slate-500 font-sans mt-0.5">
              Crowdsourced Night-Safety Map & Unified Transit Ledger
            </p>
          </div>
        </div>

        {/* Real-time details logs & active profiles */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* UTC Timer watch */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl font-mono text-[10px] text-slate-300">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>UTC Clock:</span>
            <span className="font-bold text-white">{currentTime || "15:29 PM"}</span>
          </div>

          {/* Theme Mode selector button */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl font-mono text-[10px] text-slate-300 hover:text-white cursor-pointer select-none transition-all hover:border-slate-700 active:scale-95"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            id="theme-toggle-btn"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                <span>Theme: <strong className="font-bold uppercase tracking-wider text-indigo-600">Light</strong></span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
                <span>Theme: <strong className="font-bold uppercase tracking-wider text-amber-400">Dark</strong></span>
              </>
            )}
          </button>

          {/* User selection setup */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1 rounded-xl text-xs">
            <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            <User className="w-3.5 h-3.5 text-slate-500" />
            {isEditingUser ? (
              <form onSubmit={handleUpdateUsernameSubmit} className="flex gap-1">
                <input
                  type="text"
                  value={userInputVal}
                  onChange={(e) => setUserInputVal(e.target.value)}
                  className="bg-slate-900 text-xs border border-indigo-500 rounded px-1.5 py-0.5 outline-none text-slate-200 w-24"
                  maxLength={15}
                  required
                />
                <button type="submit" className="text-indigo-400 font-bold hover:text-indigo-300">
                  Save
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-1">
                <span className="text-slate-400 text-[11px]">Walker:</span>
                <span className="font-semibold text-slate-200">{sessionUser}</span>
                <button
                  onClick={() => {
                    setUserInputVal(sessionUser);
                    setIsEditingUser(true);
                  }}
                  className="text-[9px] text-indigo-400 hover:underline ml-1 font-bold select-none cursor-pointer"
                >
                  Edit
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* HORIZONTAL scrolling active transit tracker bar */}
      <section className="bg-slate-950 border-b border-slate-800/60 py-2.5 px-4 overflow-hidden relative select-none">
        <div className="flex items-center gap-4 flex-nowrap shrink-0 whitespace-nowrap animate-marquee">
          <span className="text-[9px] font-mono font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1">
            <Bell className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            REALTIME TRANSIT FEEDS:
          </span>
          {shuttles.map((sh) => (
            <span key={sh.id} className="text-xs font-sans text-slate-300 flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${sh.id === 'sh1' ? 'bg-rose-500 animate-pulse' : 'bg-blue-400'}`} />
              <strong className="text-slate-200">{sh.name.split(' ')[0]} Line:</strong>
              <span>Next {sh.lastSeen} ({sh.waitMinutes} min)</span>
              <span className={`text-[10px] font-mono ${sh.status === 'On Time' ? 'text-emerald-400' : 'text-amber-400'}`}>
                [{sh.status}]
              </span>
              <span className="text-slate-700 mx-1">|</span>
            </span>
          ))}
          <span className="text-xs text-rose-400 font-sans font-bold flex items-center gap-1">
            🛡️ CAMPUS ESCORT: Active cart stationed at Alden Library and studentUnion. Escorts run hourly.
          </span>
        </div>
      </section>

      {/* CORE CONTROL AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">

        {/* SOS BROADCAST HIGH IMPACT WIDGET */}
        <section className={`rounded-2xl p-5 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4 transition-all duration-300 ${
          sosActive 
            ? 'bg-rose-950/10 border border-rose-500/40 shadow-[0_0_20px_rgba(244,63,94,0.15)]' 
            : 'glass border-slate-800'
        }`}>
          
          <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-rose-500" />
          
          <div className="space-y-1 text-center md:text-left pl-2.5">
            <h2 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-slate-100 flex items-center justify-center md:justify-start gap-2">
              <ShieldAlert className={`w-4 h-4 ${sosActive ? 'text-rose-500 animate-bounce' : 'text-rose-400'}`} />
              EMERGENCY SOS BROADCAST
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Activate to instantly notify Campus Emergency services and dispatch immediate geolocation peer signals.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-shrink-0">
            {sosSuccessDetails && (
              <div className="glass border-rose-500/20 p-3 rounded-xl max-w-sm text-xs space-y-1 bg-slate-900/60">
                <span className="text-[9px] font-mono font-bold text-rose-400 block uppercase tracking-wider">
                  DISPATCH SECURE CONNECTED
                </span>
                <p className="text-slate-300">ID: <span className="font-mono text-white text-[11px]">{sosSuccessDetails.dispatchId}</span></p>
                <p className="text-slate-400">ETA: <strong className="text-emerald-400 font-bold">{sosSuccessDetails.eta}</strong></p>
              </div>
            )}
            
            <button
              onClick={handleTriggerSOS}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all duration-300 border cursor-pointer select-none ${
                sosActive
                  ? 'bg-rose-600 border-rose-400 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/50'
                  : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {sosActive ? 'Cancel Alarm' : 'Broadcast SOS'}
            </button>
          </div>
        </section>

        {/* NAVIGATION TAB CONTROLS */}
        <section className="flex glass p-1.5 rounded-xl max-w-3xl justify-around sm:justify-start gap-1.5 select-none relative z-10 mx-auto">
          {[
            { id: 'map', label: 'Safety Map', icon: Map, color: 'text-indigo-400' },
            { id: 'buddy', label: 'Buddy Finder', icon: Users, color: 'text-emerald-400' },
            { id: 'transit', label: 'Transit Tracker', icon: Bus, color: 'text-amber-400' },
            { id: 'guide', label: 'Tactical Specs', icon: Shield, color: 'text-indigo-400' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all relative cursor-pointer select-none ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : tab.color}`} />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </section>

        {/* MAIN VIEWPORT CARD FRAME */}
        <section className="relative min-h-[400px]">
          
          {/* TAB 1: SAFETY MAP CONTROLS */}
          {activeTab === 'map' && (
            <div className="space-y-6">
              
              {/* Grid map row */}
              <div className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-sans font-extrabold text-slate-100 uppercase tracking-wider">
                      Live university Safety Grid Map
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Monitor safety logs, deserted walkway request beacons, and transit loops across Alden campus.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedX(50);
                      setSelectedY(50);
                      setSelectedLocationName('Alden Library');
                      setIsSlideOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-all shadow-[0_2px_8px_rgba(99,102,241,0.2)] cursor-pointer select-none"
                  >
                    <Plus className="w-4 h-4" />
                    Report Incident Mode
                  </button>
                </div>

                {/* Mapping component frame */}
                <InteractiveMap
                  pulses={pulses}
                  shuttles={shuttles}
                  sosAlerts={sosActive ? [{ id: 'sos_active', active: true }] : []}
                  onSelectCoordinates={handleMapSelectCoordinates}
                  selectedX={selectedX}
                  selectedY={selectedY}
                />
              </div>

              {/* Grid of existing safety hazards below the map */}
              <div className="space-y-4">
                <h4 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-slate-500 block">
                  Active Beacons & Safety Logs ({pulses.length})
                </h4>
                
                {pulses.length === 0 ? (
                  <div className="glass border-slate-800 rounded-xl p-8 text-center text-slate-500 text-xs">
                    No active pulses reported on campus safety grid yet. Use mapping tools above to report!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pulses.map((pulse) => (
                      <div
                        key={pulse.id}
                        id={`safety-log-card-${pulse.id}`}
                        className="glass border-slate-800/80 rounded-xl p-4 hover:border-slate-700/85 transition-all duration-200 flex flex-col justify-between space-y-3.5"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                              pulse.severity === Severity.RED ? 'bg-rose-500/15 text-rose-400 border border-rose-500/25 pulse-red' :
                              pulse.severity === Severity.YELLOW ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' :
                              'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                            }`}>
                              {pulse.category}
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">
                              📍 X:{pulse.x}% Y:{pulse.y}%
                            </span>
                          </div>

                          <div>
                            <h5 className="text-xs font-bold text-slate-200 font-sans truncate">
                              {pulse.locationName}
                            </h5>
                            <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed font-sans">
                              {pulse.description}
                            </p>
                          </div>
                        </div>

                        {/* Card footer details with upvote actions */}
                        <div className="flex items-center justify-between border-t border-slate-800/60 pt-3 text-[10px] font-mono text-slate-500">
                          <div>
                            <span>By {pulse.reporter}</span>
                            <span className="mx-1.5">•</span>
                            <span>{pulse.createdAt}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleUpvotePulse(pulse.id)}
                            className="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded-md transition-all text-[10px] font-bold cursor-pointer select-none font-sans"
                          >
                            🔺 Upvote ({pulse.upvotes})
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: PEER-TO-PEER NIGHT BUDDY FINDER */}
          {activeTab === 'buddy' && (
            <BuddySystem
              walks={walks}
              chatMessages={chatMessages}
              onCreateWalk={handleCreateWalk}
              onJoinWalk={handleJoinWalk}
              onLeaveWalk={handleLeaveWalk}
              onSendMessage={handleSendMessage}
              currentUser={sessionUser}
            />
          )}

          {/* TAB 3: TRANSIT LOG AND TRACKERS */}
          {activeTab === 'transit' && (
            <ShuttleTracker
              shuttles={shuttles}
              onReportShuttle={handleReportShuttle}
            />
          )}

          {/* TAB 4: ARCHITECT specs GUIDE VIEWER */}
          {activeTab === 'guide' && (
            <SecurityGuide />
          )}

        </section>

      </main>

      {/* FOOTER METRICS AND PLATFORM ATTRIBUTES */}
      <footer className="bg-slate-900 border-t border-slate-800/80 mt-auto px-4 sm:px-6 py-5 select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-500" />
            <span className="text-[11px] font-mono text-slate-400">
              CampusPulse Safety Node Network • Coordinated Community solutions.
            </span>
          </div>

          <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500">
            <span>Server Status: <strong className="text-emerald-400">ONLINE</strong></span>
            <span>•</span>
            <span>Platform Syncing: <strong className="text-indigo-400">ACTIVE</strong></span>
          </div>
        </div>
      </footer>

      {/* RENDER BOTTOM INCIDENT REPORT SLIDE SHEET FORM */}
      <IncidentSlideSheet
        isOpen={isSlideOpen}
        onClose={() => setIsSlideOpen(false)}
        onSubmit={handleAddPulse}
        selectedLocationName={selectedLocationName}
        selectedX={selectedX}
        selectedY={selectedY}
      />
    </div>
  );
}
