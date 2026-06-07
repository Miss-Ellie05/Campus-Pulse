import { useState, FormEvent } from 'react';
import { Users, Clock, MapPin, Plus, Send, Shield, ChevronRight, MessageSquare, ArrowRight, CheckCircle } from 'lucide-react';
import { WalkGroup, GroupChatMessage } from '../types';

interface BuddySystemProps {
  walks: WalkGroup[];
  chatMessages: GroupChatMessage[];
  onCreateWalk: (newWalk: Omit<WalkGroup, 'id' | 'members' | 'status' | 'createdAt'>) => void;
  onJoinWalk: (walkId: string, userName: string) => void;
  onLeaveWalk: (walkId: string, userName: string) => void;
  onSendMessage: (groupId: string, sender: string, text: string) => void;
  currentUser: string;
}

export default function BuddySystem({
  walks,
  chatMessages,
  onCreateWalk,
  onJoinWalk,
  onLeaveWalk,
  onSendMessage,
  currentUser,
}: BuddySystemProps) {
  // Navigation internal state inside Buddy section
  const [activeWalkId, setActiveWalkId] = useState<string | null>('w1');
  
  // Create walk form state
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [notes, setNotes] = useState('');
  
  // Chat input
  const [typedMessage, setTypedMessage] = useState('');

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!startLocation || !destination || !departureTime) return;

    onCreateWalk({
      creatorName: currentUser,
      creatorAvatar: '🛡️',
      startLocation,
      destination,
      departureTime,
      notes: notes || 'Walking along main route. Let’s buddy up!',
    });

    // Reset fields
    setStartLocation('');
    setDestination('');
    setDepartureTime('');
    setNotes('');
  };

  const handleSendChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!typedMessage || !activeWalkId) return;

    onSendMessage(activeWalkId, currentUser, typedMessage);
    setTypedMessage('');
  };

  const currentActiveWalk = walks.find(w => w.id === activeWalkId);
  const activeWalkMessages = chatMessages.filter(m => m.groupId === activeWalkId);
  const userIsMemberOfActiveWalk = currentActiveWalk?.members.includes(currentUser);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT SECTION: Create Walk & Active Walks List (8 Cols combined) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Create Walk Form Card */}
        <div className="glass rounded-xl p-5 relative overflow-hidden">
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <h3 className="text-sm font-sans font-extrabold tracking-wider text-slate-100 flex items-center gap-2 mb-3">
            <Plus className="w-5 h-5 text-indigo-400" />
            CREATE A NEW WALK ROUTE
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-normal">
            Broadcasting a route invites other night students walking standard directions to cluster together.
          </p>

          <form onSubmit={handleCreateSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">
                  Starting Point
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={startLocation}
                    onChange={(e) => setStartLocation(e.target.value)}
                    placeholder="e.g. Alden Library"
                    className="w-full text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-9 pr-3 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">
                  Destination
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. North Quad Residence"
                    className="w-full text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-9 pr-3 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">
                  Estimated Departure Time
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-3 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    placeholder="e.g. 10:50 PM or In 15 mins"
                    className="w-full text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-9 pr-3 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">
                  Walk Guidelines / Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Meeting by main stairs, carry umbrella"
                  className="w-full text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg p-2.5 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-all shadow-[0_2px_8px_rgba(99,102,241,0.3)] flex items-center justify-center gap-1.5 cursor-pointer ml-auto"
            >
              <Users className="w-4 h-4" />
              Broadcast Walks Route
            </button>
          </form>
        </div>

        {/* List of Available Walks */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-400">
              AVAILABLE WALKS NEAR YOU ({walks.filter(w => w.status === 'seeking').length})
            </h3>
            <span className="text-[10px] font-mono text-slate-500">
              Select one to view live group chat alignment
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {walks.map((walk) => {
              const isSelected = activeWalkId === walk.id;
              const isMember = walk.members.includes(currentUser);

              return (
                <div
                  key={walk.id}
                  id={`walk-group-card-${walk.id}`}
                  onClick={() => setActiveWalkId(walk.id)}
                  className={`border rounded-xl p-4 transition-all duration-200 text-left relative cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-slate-900/90 border-indigo-500/50 shadow-[0_4px_12px_rgba(99,102,241,0.15)]'
                      : 'glass border-slate-800/60 hover:border-slate-700/80'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {/* User Avatar Badge */}
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-lg">
                      {walk.creatorAvatar}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-200">
                          {walk.creatorName}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-950/50 text-indigo-300 font-mono font-bold border border-indigo-900/40 uppercase">
                          {walk.status}
                        </span>
                      </div>

                      {/* Route Path Indicator */}
                      <div className="flex items-center gap-2 mt-1.5 text-slate-300 font-semibold font-sans text-xs">
                        <span>{walk.startLocation}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{walk.destination}</span>
                      </div>

                      {/* Notes / Walk Details */}
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                        {walk.notes}
                      </p>

                      <div className="flex items-center gap-4 mt-2.5 text-[10px] font-mono text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-indigo-400" />
                          {walk.departureTime}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3 h-3 text-indigo-400" />
                          {walk.members.length} Swappers
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Area */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    {isMember ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onLeaveWalk(walk.id, currentUser);
                        }}
                        className="px-3.5 py-1.5 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/40 hover:border-rose-500/50 text-rose-300 text-[10px] uppercase font-bold rounded-lg transition-all cursor-pointer"
                      >
                        Leave Walk
                      </button>
                    ) : walk.status === 'seeking' ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onJoinWalk(walk.id, currentUser);
                        }}
                        className="px-3.5 py-1.5 bg-indigo-950/30 hover:bg-indigo-600 border border-indigo-900/40 hover:border-indigo-500 text-indigo-300 hover:text-white text-[10px] uppercase font-bold rounded-lg transition-all cursor-pointer"
                      >
                        Join Walk
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-mono font-bold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5 text-slate-500" />
                        COMPLETED
                      </span>
                    )}
                    <ChevronRight className={`w-4 h-4 text-slate-500 ${isSelected ? 'translate-x-0.5 text-indigo-400' : ''}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* RIGHT SECTION: Match Coordination Live Chat (5 Cols) */}
      <div className="lg:col-span-5 h-full">
        {currentActiveWalk ? (
          <div className="glass rounded-xl flex flex-col h-[520px] overflow-hidden relative">
            
            {/* Chat Head */}
            <div className="p-4 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-sans font-bold text-slate-200 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-400" />
                  Buddy Walk Coordination
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[200px]">
                  {currentActiveWalk.startLocation} to {currentActiveWalk.destination}
                </p>
              </div>

              {/* Members Count Badge */}
              <div className="bg-indigo-950/50 border border-indigo-900/60 px-2 py-0.5 rounded text-[9px] font-mono font-bold text-indigo-400">
                {currentActiveWalk.members.length} Member(s)
              </div>
            </div>

            {/* List of Joined Walkers list */}
            <div className="p-3 bg-slate-950/40 border-b border-slate-800/80 flex items-center gap-1.5 flex-wrap">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">
                Party:
              </span>
              {currentActiveWalk.members.map((member) => (
                <span
                  key={member}
                  className={`text-[10px] px-2 py-0.5 rounded font-medium border ${
                    member === currentUser
                      ? 'bg-indigo-950/30 text-indigo-300 border-indigo-900'
                      : 'bg-slate-900 text-slate-300 border-slate-800'
                  }`}
                >
                  👤 {member}
                </span>
              ))}
            </div>

            {/* Chat Messages Feed container */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#0a0e1a]/20">
              {activeWalkMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center p-6 h-full text-slate-500">
                  <Shield className="w-10 h-10 text-slate-700 mb-2 animate-pulse" />
                  <p className="text-xs font-sans">No messages posted yet.</p>
                  <p className="text-[10px] text-slate-600 mt-1 max-w-[180px]">
                    Coordinate safe rendezvous coordinates before walking!
                  </p>
                </div>
              ) : (
                activeWalkMessages.map((msg) => {
                  const isOwn = msg.sender === currentUser;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1 text-[9px] font-mono text-slate-500 mb-0.5">
                        <span>{msg.sender}</span>
                        <span>•</span>
                        <span>{msg.time}</span>
                      </div>
                      <div
                        className={`text-xs px-3.5 py-2.5 rounded-2xl max-w-[85%] font-sans ${
                          isOwn
                            ? 'bg-indigo-600 text-white rounded-tr-none shadow-sm'
                            : 'bg-slate-800 text-slate-200 rounded-tl-none'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Message input footer */}
            <div className="p-3 bg-slate-950/70 border-t border-slate-800">
              {!userIsMemberOfActiveWalk ? (
                <div className="text-center py-2 text-[11px] text-slate-400 font-sans">
                  ⚠️ Join this group walk to coordinate with members.
                </div>
              ) : (
                <form onSubmit={handleSendChatSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={typedMessage}
                    onChange={(e) => setTypedMessage(e.target.value)}
                    placeholder="Provide meeting point or update..."
                    className="flex-1 text-xs font-sans text-slate-200 bg-slate-950 border border-slate-800 rounded-lg p-2 outline-none focus:border-indigo-400"
                    required
                  />
                  <button
                    type="submit"
                    className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all flexitems-center justify-center cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>

          </div>
        ) : (
          <div className="glass rounded-xl h-[520px] flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <MessageSquare className="w-12 h-12 text-slate-600 mb-2.5" />
            <h4 className="text-sm font-bold text-slate-300">No Walk Selected</h4>
            <p className="text-xs text-slate-500 max-w-[200px] mt-1 lead-normal">
              Select or join one from the available listings on the left to participate in live coordination!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
