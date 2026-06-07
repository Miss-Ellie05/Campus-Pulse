import { useState, FormEvent } from 'react';
import { Bus, Clock, Users, ArrowRight, CheckCircle, Navigation, ChevronRight, Share } from 'lucide-react';
import { ShuttleRoute } from '../types';
import { CAMPUS_BUILDINGS } from '../data';

interface ShuttleTrackerProps {
  shuttles: ShuttleRoute[];
  onReportShuttle: (shuttleId: string, lastSeen: string, waitMinutes: number, crowdLevel: 'Low' | 'Medium' | 'High') => void;
}

export default function ShuttleTracker({ shuttles, onReportShuttle }: ShuttleTrackerProps) {
  const [selectedShuttleId, setSelectedShuttleId] = useState<string>('sh1');
  const [lastSeen, setLastSeen] = useState<string>('');
  const [waitMinutes, setWaitMinutes] = useState<number>(5);
  const [crowdLevel, setCrowdLevel] = useState<'Low' | 'Medium' | 'High'>('Low');
  const [successMsg, setSuccessMsg] = useState(false);

  const handleSubmitReport = (e: FormEvent) => {
    e.preventDefault();
    onReportShuttle(selectedShuttleId, lastSeen || 'Central Hub', Number(waitMinutes), crowdLevel);
    
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);

    // reset fields
    setLastSeen('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Scrollable Transit Line detail */}
      <div className="lg:col-span-7 space-y-4">
        <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-400 mb-3.5 block">
          SHUTTLE RUN STATUS & ROUTE LOG
        </h3>

        <div className="space-y-4">
          {shuttles.map((shuttle) => (
            <div
              key={shuttle.id}
              className="glass rounded-xl p-5 hover:border-slate-700/80 transition-all duration-200 relative overflow-hidden"
            >
              {/* Colored Ribbon */}
              <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                shuttle.id === 'sh1' ? 'bg-rose-500' : 'bg-blue-500'
              }`} />

              <div className="pl-2.5">
                {/* Header info */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg border text-white ${
                      shuttle.id === 'sh1' ? 'bg-rose-950/40 border-rose-900/50 text-rose-400' : 'bg-blue-950/40 border-blue-900/50 text-blue-400'
                    }`}>
                      <Bus className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-sans font-bold text-slate-100">
                        {shuttle.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        University late night safe shuttle loop
                      </p>
                    </div>
                  </div>

                  {/* Arrival timing indicator */}
                  <div className="text-right">
                    <span className="text-xs font-mono font-black text-indigo-400 bg-indigo-950/50 border border-indigo-900/50 px-2 py-1 rounded">
                      ⏱️ {shuttle.waitMinutes} mins away
                    </span>
                    <span className={`block text-[9px] font-mono font-semibold uppercase mt-1 ${
                      shuttle.status === 'On Time' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'
                    }`}>
                      {shuttle.status}
                    </span>
                  </div>
                </div>

                {/* Tracking stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-950/40 border border-slate-800/60 p-3.5 rounded-xl mt-4 text-xs font-sans text-slate-300">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-mono block mb-0.5">
                      Last Confirmed Location
                    </span>
                    <span className="font-semibold text-slate-200 truncate block">
                      📍 {shuttle.lastSeen}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-mono block mb-0.5">
                      Transit Crew Level
                    </span>
                    <span className="font-semibold text-slate-200 block flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      {shuttle.crowdLevel} Density
                    </span>
                  </div>
                  <div className="col-span-2 md:col-span-1 border-t md:border-t-0 border-slate-800/80 pt-2.5 md:pt-0">
                    <span className="text-[10px] text-slate-500 uppercase font-mono block mb-0.5">
                      Sync Source
                    </span>
                    <span className="font-mono text-[10px] text-indigo-400 font-bold block">
                      ⚡ Crowdsourced live
                    </span>
                  </div>
                </div>

                {/* Visual Route Points map line equivalent */}
                <div className="mt-4 flex items-center justify-between gap-1.5 flex-wrap">
                  <span className="text-[9px] font-mono text-slate-500 uppercase font-bold tracking-wider">
                    Loop Stops Network:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-400 h-6">
                    {shuttle.id === 'sh1' ? (
                      <>
                        <span className="hover:text-slate-200">Library</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                        <span className="hover:text-slate-200">Union</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                        <span className="hover:text-amber-400 font-semibold">West Deck</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                        <span className="hover:text-slate-200">Engineering</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                        <span className="hover:text-slate-200">Library</span>
                      </>
                    ) : (
                      <>
                        <span className="hover:text-slate-200">North Quad</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                        <span className="hover:text-rose-400 font-semibold">Science Hall</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                        <span className="hover:text-slate-200">South dining</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                        <span className="hover:text-slate-200">Gym</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                        <span className="hover:text-slate-200">North Quad</span>
                      </>
                    )}
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Crowdsourcing Logging widget (5 Cols) */}
      <div className="lg:col-span-5">
        <div className="glass rounded-xl p-5 relative overflow-hidden">
          
          {/* Subtle background flare */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />

          <h3 className="text-sm font-sans font-extrabold tracking-wider text-slate-100 flex items-center gap-2 mb-3">
            <Share className="w-5 h-5 text-indigo-400" />
            CROWDSOURCE TRANSRADIO WAIT
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-normal">
            Spot a shuttle or currently waiting at a campus loop stop? Log a live update to calibrate arrival schedules for everyone.
          </p>

          <form onSubmit={handleSubmitReport} className="space-y-4">
            
            {/* Choose Shuttle Line */}
            <div>
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1.5">
                Select Transit Line
              </label>
              <div className="grid grid-cols-2 gap-2">
                {shuttles.map((shuttle) => (
                  <button
                    key={shuttle.id}
                    type="button"
                    onClick={() => setSelectedShuttleId(shuttle.id)}
                    className={`p-2.5 rounded-xl border text-xs font-semibold font-sans text-left transition-all ${
                      selectedShuttleId === shuttle.id
                        ? shuttle.id === 'sh1'
                          ? 'bg-rose-950/20 border-rose-500 text-rose-300'
                          : 'bg-blue-950/20 border-blue-500 text-blue-300'
                        : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    🚌 {shuttle.name.split(' ')[0]} Line
                  </button>
                ))}
              </div>
            </div>

            {/* Last Seen Node Dropdown */}
            <div>
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1.5">
                Where did you see it? (Select Campus Building)
              </label>
              <select
                value={lastSeen}
                onChange={(e) => setLastSeen(e.target.value)}
                className="w-full text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg p-3 outline-none focus:border-indigo-400 appearance-none pointer-events-auto cursor-pointer"
                required
              >
                <option value="">-- Choose Building / Stop Node --</option>
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b.id} value={`Leaving ${b.name}`}>
                    📍 {b.name} Stop
                  </option>
                ))}
                <option value="Alden Forest Trail">📍 Alden Forest Walkway Stop</option>
                <option value="Campus Loop Road North">📍 Campus Loop Road North</option>
              </select>
            </div>

            {/* Expected timing log slider */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400">
                  Estimated Waiting Range
                </label>
                <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/50 border border-indigo-900/30 px-1.5 py-0.5 rounded">
                  {waitMinutes} minutes wait
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={waitMinutes}
                onChange={(e) => setWaitMinutes(Number(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                <span>1 min (Arriving)</span>
                <span>15 min</span>
                <span>30 min (Heavy delay)</span>
              </div>
            </div>

            {/* Capacity tracker crowd index */}
            <div>
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1.5">
                Crowd Capacity Density
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Low', 'Medium', 'High'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setCrowdLevel(level as any)}
                    className={`p-2 border text-[10px] font-sans font-bold rounded-lg cursor-pointer transition-all ${
                      crowdLevel === level
                        ? 'bg-indigo-950/20 border-indigo-500 text-indigo-400 shadow-sm'
                        : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    👤 {level} Load
                  </button>
                ))}
              </div>
            </div>

            {/* Status success ticker */}
            {successMsg && (
              <div className="bg-emerald-950/30 border border-emerald-900/50 p-2.5 rounded-lg flex items-center gap-2 text-[10px] text-emerald-400 font-sans">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                Transit reports safely broadcasted! Coordinates updated on safety grid.
              </div>
            )}

            {/* Trigger Button */}
            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-all shadow-[0_2px_8px_rgba(99,102,241,0.2)] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Bus className="w-4 h-4" />
              Sync Transit Tracker
            </button>

          </form>

        </div>
      </div>

    </div>
  );
}
