import { useState, useEffect, FormEvent } from 'react';
import { AlertTriangle, Lightbulb, Bus, EyeOff, ShieldCheck, X, Navigation } from 'lucide-react';
import { Severity, Pulse, PulseCategory } from '../types';

interface IncidentSlideSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (pulse: Omit<Pulse, 'id' | 'createdAt' | 'upvotes' | 'active'>) => void;
  selectedLocationName: string;
  selectedX: number;
  selectedY: number;
}

export default function IncidentSlideSheet({
  isOpen,
  onClose,
  onSubmit,
  selectedLocationName,
  selectedX,
  selectedY,
}: IncidentSlideSheetProps) {
  const [category, setCategory] = useState<PulseCategory>('Broken Light');
  const [severity, setSeverity] = useState<Severity>(Severity.RED);
  const [locationName, setLocationName] = useState('');
  const [description, setDescription] = useState('');
  const [reporter, setReporter] = useState('');

  // Sync with selected coordinates from map
  useEffect(() => {
    setLocationName(selectedLocationName);
  }, [selectedLocationName]);

  if (!isOpen) return null;

  // Quick preset taps to reduce screen layout interaction time
  const categoryPresets = [
    {
      name: 'Broken Light' as PulseCategory,
      severity: Severity.RED,
      icon: Lightbulb,
      desc: 'Infrastructure issue, no illumination',
      presetText: 'Street lamp/floodlight completely dark here.',
    },
    {
      name: 'Dark Path' as PulseCategory,
      severity: Severity.RED,
      icon: EyeOff,
      desc: 'Overgrown bushes or shadows making walkable path unsafe',
      presetText: 'Walkway is extremely dark and visibility is low.',
    },
    {
      name: 'No Shuttle' as PulseCategory,
      severity: Severity.YELLOW,
      icon: Bus,
      desc: 'Late transit or skipped stop loop',
      presetText: 'Transit shuttle late or off-schedule. Multiple students waiting.',
    },
    {
      name: 'Suspicious' as PulseCategory,
      severity: Severity.YELLOW,
      icon: AlertTriangle,
      desc: 'Unusual behavior, requires caution',
      presetText: 'Suspicious activity or crowds making walk uncomfortable.',
    },
    {
      name: 'Safe Zone' as PulseCategory,
      severity: Severity.GREEN,
      icon: ShieldCheck,
      desc: 'Active student guard or well lit community space',
      presetText: 'Highly active area with university safety patrol stationed.',
    },
  ];

  const handleSelectPreset = (preset: typeof categoryPresets[0]) => {
    setCategory(preset.name);
    setSeverity(preset.severity);
    if (!description || categoryPresets.some(p => p.presetText === description)) {
      setDescription(preset.presetText);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({
      category,
      severity,
      locationName: locationName || 'Unnamed Campus Pathway',
      description: description || `Incident logged under ${category}`,
      x: selectedX,
      y: selectedY,
      reporter: reporter || 'Anonymous Student',
    });
    // Reset secondary fields
    setDescription('');
    setReporter('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-transparent pointer-events-none">
      {/* Dark Overlay (Click to close) */}
      <div
        className="fixed inset-0 bg-[#02050c]/80 backdrop-blur-xs pointer-events-auto transition-opacity"
        onClick={onClose}
      />

      {/* Slide Up Content */}
      <div className="relative w-full max-w-xl glass border-t border-slate-700/60 rounded-t-2xl shadow-2xl pointer-events-auto z-10 overflow-hidden max-h-[92vh] flex flex-col bg-slate-900/95">
        {/* Top Decorative Color Bar */}
        <div className={`h-1.5 w-full ${
          severity === Severity.RED ? 'bg-rose-500' :
          severity === Severity.YELLOW ? 'bg-amber-500' : 'bg-emerald-500'
        } transition-all duration-300`} />

        {/* Header */}
        <div className="p-4 flex justify-between items-center border-b border-slate-800">
          <div>
            <h3 className="text-base font-sans font-bold text-slate-100 flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  severity === Severity.RED ? 'bg-rose-400' :
                  severity === Severity.YELLOW ? 'bg-amber-400' : 'bg-emerald-400'
                }`} />
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  severity === Severity.RED ? 'bg-rose-500' :
                  severity === Severity.YELLOW ? 'bg-amber-500' : 'bg-emerald-500'
                }`} />
              </span>
              Crowdsource Safety "Pulse"
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Let other students know about active hazards or safety factors
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all pointer-events-auto cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body Form (Scrollable) */}
        <form onSubmit={handleFormSubmit} className="p-5 space-y-4 overflow-y-auto max-h-[75vh]">
          {/* Coordinates display of the dropped pin */}
          <div className="flex items-center gap-3 bg-slate-950/70 border border-slate-800/80 px-3 py-2.5 rounded-xl text-xs">
            <Navigation className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-500 block leading-none">
                Mapped Location Coordinates
              </span>
              <p className="text-slate-200 font-semibold truncate mt-1">
                {locationName}
              </p>
              <span className="text-[9px] font-mono text-indigo-400 font-bold block mt-0.5">
                GRID X: {selectedX}% | Y: {selectedY}%
              </span>
            </div>
          </div>

          {/* Quick-Tap Presets (Horizontal Scroll / Layout Flex) */}
          <div>
            <label className="text-[10px] uppercase font-mono font-extrabold tracking-wider text-slate-400 block mb-2">
              Tap Quick Hazard presets
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {categoryPresets.map((preset) => {
                const Icon = preset.icon;
                const isSelected = category === preset.name;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? preset.severity === Severity.RED
                          ? 'bg-rose-950/30 border-rose-500 text-rose-300 ring-2 ring-rose-500/20 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                          : preset.severity === Severity.YELLOW
                          ? 'bg-amber-950/30 border-amber-500 text-amber-300 ring-2 ring-amber-500/20 shadow-[0_0_8px_rgba(245,158,11,0.2)]'
                          : 'bg-emerald-950/30 border-emerald-500 text-emerald-300 ring-2 ring-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                        : 'bg-slate-950/50 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-1.5 ${
                      isSelected ? '' : 'text-slate-500'
                    }`} />
                    <span className="text-[10px] font-sans font-bold whitespace-nowrap">
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location details & Custom Description */}
          <div className="space-y-3.5">
            <div>
              <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block mb-1.5">
                Location Name Description (Manual Edit)
              </label>
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g. Near Science Hall Entrance"
                className="w-full text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg p-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                required
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block mb-1.5">
                Describe the situation
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain what is going on. (Type of infrastructure fault, buddy need details...)"
                rows={3}
                className="w-full text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg p-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 resize-none"
                required
              />
            </div>
          </div>

          {/* Severity & Anonymous Reporter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block mb-1.5">
                Severity Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: Severity.RED, label: 'High Danger', color: 'bg-rose-500 border-rose-500 text-rose-500' },
                  { id: Severity.YELLOW, label: 'Caution', color: 'bg-amber-500 border-amber-500 text-amber-500' },
                  { id: Severity.GREEN, label: 'Safe Factor', color: 'bg-emerald-500 border-emerald-500 text-emerald-500' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSeverity(item.id)}
                    className={`p-2 border text-[10px] font-sans font-bold rounded-lg cursor-pointer transition-all ${
                      severity === item.id
                        ? 'bg-indigo-950/20 border-indigo-500 text-indigo-400 shadow-sm'
                        : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block mb-1.5">
                Reporter Username (Optional)
              </label>
              <input
                type="text"
                value={reporter}
                onChange={(e) => setReporter(e.target.value)}
                placeholder="e.g. Student91 (Leave blank for Anonymous)"
                className="w-full text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg p-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Action trigger footer inside bottom-sheet */}
          <button
            type="submit"
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 uppercase tracking-[0.15em] cursor-pointer"
          >
            Broadcast Safety Pulse
          </button>
        </form>
      </div>
    </div>
  );
}
