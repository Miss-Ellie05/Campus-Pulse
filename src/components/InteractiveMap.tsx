import { useState, MouseEvent } from 'react';
import { MapPin, ShieldAlert, Bus, HelpCircle, Navigation } from 'lucide-react';
import { Pulse, ShuttleRoute, Severity } from '../types';
import { CAMPUS_BUILDINGS } from '../data';

interface InteractiveMapProps {
  pulses: Pulse[];
  shuttles: ShuttleRoute[];
  sosAlerts: any[];
  onSelectCoordinates: (x: number, y: number, locationName: string) => void;
  selectedX?: number;
  selectedY?: number;
}

export default function InteractiveMap({
  pulses,
  shuttles,
  sosAlerts,
  onSelectCoordinates,
  selectedX,
  selectedY,
}: InteractiveMapProps) {
  const [hoveredEntity, setHoveredEntity] = useState<string | null>(null);

  // Helper to resolve map point colors based on severity
  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case Severity.RED:
        return 'bg-rose-500 text-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.6)] animate-pulse border-rose-300';
      case Severity.YELLOW:
        return 'bg-amber-500 text-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.6)] border-amber-300';
      case Severity.GREEN:
        return 'bg-emerald-500 text-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)] border-emerald-300';
    }
  };

  const handleMapClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    // Try to find if user clicked near a building
    let closetBuildingName = `Campus Pathway (X: ${x}%, Y: ${y}%)`;
    let minDistance = 15; // threshold in %

    CAMPUS_BUILDINGS.forEach((b) => {
      const dist = Math.sqrt(Math.pow(b.x - x, 2) + Math.pow(b.y - y, 2));
      if (dist < minDistance) {
        minDistance = dist;
        closetBuildingName = b.name;
      }
    });

    onSelectCoordinates(x, y, closetBuildingName);
  };

  return (
    <div className="relative w-full aspect-video min-h-[340px] md:min-h-[460px] map-gradient rounded-2xl border border-slate-800 overflow-hidden shadow-2xl group select-none">
      {/* Visual Blueprint Grid Layout */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(30,41,59,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(30,41,59,0.15)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Campus Map SVG Canvas */}
      <svg
        id="campus-vector-canvas"
        className="w-full h-full cursor-crosshair relative z-10"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        onClick={handleMapClick}
      >
        {/* Background Walkways / Roads Map Network */}
        <path
          d="M 10,25 L 90,25 M 20,70 L 80,70 M 50,10 L 50,90 M 20,20 L 20,80 M 80,20 L 80,80 M 30,32 L 78,52"
          stroke="rgba(71, 85, 105, 0.25)"
          strokeWidth="1.2"
          strokeDasharray="2,2"
          fill="none"
        />
        <path
          d="M 50,50 L 20,70 M 50,50 L 30,32 M 50,50 L 80,25 M 50,50 L 75,80 M 45,22 L 52,85"
          stroke="rgba(99, 102, 241, 0.15)"
          strokeWidth="1.5"
          fill="none"
        />

        {/* Shuttle Loop Route Trails */}
        {shuttles.map((shuttle) => {
          const pathD = shuttle.routePoints
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
            .join(' ') + ' Z';
          return (
            <path
              key={shuttle.id}
              d={pathD}
              stroke={shuttle.id === 'sh1' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(59, 130, 246, 0.25)'}
              strokeWidth="2"
              fill="none"
              strokeDasharray={shuttle.id === 'sh2' ? '5,5' : 'none'}
            />
          );
        })}

        {/* Real-time active SOS circular broadcasts */}
        {sosAlerts.filter(a => a.active).map((alert) => (
          <g key={alert.id}>
            {/* Pulsing broadcast rings */}
            <circle
              cx="50"
              cy="50"
              r="12"
              fill="rgba(244, 63, 94, 0.08)"
              stroke="rgba(244, 63, 94, 0.5)"
              strokeWidth="0.5"
              className="animate-ping origin-center"
            />
            <circle
              cx="50"
              cy="50"
              r="22"
              fill="none"
              stroke="rgba(244, 63, 94, 0.2)"
              strokeWidth="0.3"
              className="animate-pulse"
            />
          </g>
        ))}

        {/* Campus Forest Area Vector Art */}
        <rect x="58" y="55" width="10" height="12" rx="2" fill="rgba(16, 185, 129, 0.05)" stroke="rgba(16, 185, 129, 0.12)" strokeWidth="0.5" />
        <text x="63" y="62" fontSize="2" fill="rgba(16, 185, 129, 0.4)" textAnchor="middle" className="font-sans font-medium uppercase tracking-widest leading-none pointer-events-none">
          Forest Walkway
        </text>

        {/* Science Quad Area */}
        <rect x="18" y="28" width="16" height="10" rx="2" fill="rgba(99, 102, 241, 0.04)" stroke="rgba(99, 102, 241, 0.12)" strokeWidth="0.5" />
        <text x="26" y="34" fontSize="2" fill="rgba(99, 102, 241, 0.4)" textAnchor="middle" className="font-sans font-medium uppercase tracking-widest leading-none pointer-events-none">
          Science Quad
        </text>
      </svg>

      {/* Buildings Labels Overlay */}
      {CAMPUS_BUILDINGS.map((building) => (
        <button
          key={building.id}
          id={`building-node-${building.id}`}
          onClick={() => onSelectCoordinates(building.x, building.y, building.name)}
          onMouseEnter={() => setHoveredEntity(building.id)}
          onMouseLeave={() => setHoveredEntity(null)}
          style={{ left: `${building.x}%`, top: `${building.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center group/btn"
        >
          {/* Node Point */}
          <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-indigo-400 group-hover/btn:bg-indigo-400 group-hover/btn:scale-125 group-hover/btn:shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all duration-200" />
          
          {/* Label text */}
          <span className="mt-1 px-1.5 py-0.5 text-[9px] font-sans font-medium text-slate-400 bg-[#0b0f19]/90 border border-slate-800 rounded opacity-60 group-hover/btn:opacity-100 group-hover/btn:text-white group-hover/btn:border-indigo-500/50 transition-all duration-200 pointer-events-none whitespace-nowrap whitespace-pre">
            {building.name}
          </span>
        </button>
      ))}

      {/* Active Crowd-Sourced Incident Pins */}
      {pulses.map((pulse) => (
        <div
          key={pulse.id}
          id={`pulse-marker-${pulse.id}`}
          style={{ left: `${pulse.x}%`, top: `${pulse.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center"
          onMouseEnter={() => setHoveredEntity(pulse.id)}
          onMouseLeave={() => setHoveredEntity(null)}
        >
          {/* Pin Icon */}
          <div className={`p-1 rounded-full border text-white ${getSeverityColor(pulse.severity)} transition-all duration-300 hover:scale-125 cursor-pointer`}>
            <MapPin className="w-3.5 h-3.5" />
          </div>

          {/* Hover Card Detail */}
          {hoveredEntity === pulse.id && (
            <div className="absolute top-7 w-48 bg-slate-900/95 border border-slate-800 p-2.5 rounded-lg shadow-xl z-50 text-left pointer-events-none backdrop-blur-md">
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`w-2 h-2 rounded-full ${
                  pulse.severity === Severity.RED ? 'bg-rose-500' :
                  pulse.severity === Severity.YELLOW ? 'bg-amber-500' : 'bg-emerald-500'
                }`} />
                <span className="text-[10px] font-mono uppercase font-bold text-indigo-400">
                  {pulse.category}
                </span>
              </div>
              <p className="text-xs font-sans font-semibold text-slate-100 line-clamp-1">
                {pulse.locationName}
              </p>
              <p className="text-[10px] font-sans text-slate-400 line-clamp-2 mt-0.5 leading-normal">
                {pulse.description}
              </p>
              <div className="flex justify-between items-center mt-2 pt-1 border-t border-slate-800/80 text-[9px] font-mono text-slate-500">
                <span>By {pulse.reporter}</span>
                <span>🔺 {pulse.upvotes} upvotes</span>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Live Animated Transit Shuttles */}
      {shuttles.map((shuttle) => (
        <div
          key={shuttle.id}
          id={`map-shuttle-marker-${shuttle.id}`}
          style={{ left: `${shuttle.currentPos.x}%`, top: `${shuttle.currentPos.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-1000 ease-in-out"
          onMouseEnter={() => setHoveredEntity(shuttle.id)}
          onMouseLeave={() => setHoveredEntity(null)}
        >
          <div className={`p-1.5 rounded-full border text-white shadow-lg ${
            shuttle.id === 'sh1'
              ? 'bg-rose-600 border-rose-400 shadow-[0_0_8px_rgba(239,68,68,0.5)]'
              : 'bg-blue-600 border-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]'
          } hover:scale-110 cursor-pointer`}>
            <Bus className="w-3.5 h-3.5" />
          </div>

          {/* Shuttle Hover Details */}
          {hoveredEntity === shuttle.id && (
            <div className="absolute top-8 -left-16 w-44 bg-slate-900/95 border border-slate-800 p-2.5 rounded-lg shadow-xl z-50 text-left pointer-events-none backdrop-blur-md">
              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                shuttle.id === 'sh1' ? 'bg-rose-950/50 text-rose-400 border border-rose-900/40' : 'bg-blue-950/50 text-blue-400 border border-blue-900/40'
              }`}>
                {shuttle.name.split(' ')[0]} Line
              </span>
              <p className="text-xs font-sans font-bold text-slate-100 mt-1.5">
                Next: {shuttle.lastSeen}
              </p>
              <div className="flex justify-between mt-1 text-[10px] font-mono text-slate-400">
                <span>Wait: ~{shuttle.waitMinutes}m</span>
                <span className={shuttle.status === 'On Time' ? 'text-emerald-400' : 'text-amber-400'}>
                  {shuttle.status}
                </span>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Selected Temporary Placement Marker */}
      {selectedX !== undefined && selectedY !== undefined && (
        <div
          id="placed-pin-marker"
          style={{ left: `${selectedX}%`, top: `${selectedY}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-40 flex flex-col items-center pointer-events-none"
        >
          <div className="flex items-center justify-center w-5 h-5 bg-indigo-500 rounded-full text-white ring-4 ring-indigo-500/30 animate-bounce shadow-[0_0_12px_rgba(99,102,241,1)]">
            <Navigation className="w-3 h-3 rotate-45" />
          </div>
          <span className="mt-1 px-1.5 py-0.5 text-[8px] font-mono text-indigo-300 bg-[#0c1224] border border-indigo-500/40 rounded tracking-wider uppercase font-bold select-none">
            Selected
          </span>
        </div>
      )}

      {/* Bottom Floating Info Strip */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 z-30 glass px-4 py-2 rounded-xl flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-sans font-bold tracking-widest text-slate-400 uppercase">
            Live Safety Grid
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 pulse-red" />
            <span className="text-[10px] font-sans font-medium text-slate-300">Poor Light / Threat</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-[10px] font-sans font-medium text-slate-300">Buddy Request</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-[10px] font-sans font-medium text-slate-300">Safe Zone / Live Transit</span>
          </div>
        </div>
        <p className="text-[10px] font-mono text-slate-500 hidden sm:block">
          💡 Click anywhere on map to select coordinates
        </p>
      </div>
    </div>
  );
}
