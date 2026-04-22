import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { SocialEvent } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, 
  Search, 
  Filter, 
  Crosshair, 
  Clock, 
  Users, 
  Beer, 
  ShoppingBag, 
  Dice5,
  X,
  Plus
} from 'lucide-react';

export default function GameMap() {
  const [events, setEvents] = useState<SocialEvent[]>([]);
  const [filter, setFilter] = useState<'all' | 'event' | 'bar' | 'shop'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const mockLocations: SocialEvent[] = [
    {
      id: 'l1',
      title: 'Friday Night Magic',
      description: 'Casual draft tournament at the local shop.',
      type: 'event',
      hostId: 'system',
      hostName: 'Dragon\'s Den',
      locationName: 'Dragon\'s Den Games',
      address: '123 Main St, Central City',
      lat: 40.7128,
      lng: -74.0060,
      date: new Date(),
      maxPlayers: 16,
      attendees: ['1', '2', '3'],
      difficulty: 'Intermediate',
      createdAt: new Date()
    },
    {
      id: 'l2',
      title: 'Roll for Initiative Bar',
      description: 'The best board game bar in town. Hundreds of titles available.',
      type: 'bar',
      hostId: 'system',
      hostName: 'Sarah',
      locationName: 'Roll for Initiative',
      address: '456 Oak Ave, East Side',
      lat: 40.7306,
      lng: -73.9352,
      date: null,
      maxPlayers: 50,
      attendees: [],
      difficulty: 'All Levels',
      createdAt: new Date()
    }
  ];

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const q = query(collection(db, 'events'));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
          setEvents(mockLocations);
        } else {
          setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SocialEvent)));
        }
      } catch (err) {
        setEvents(mockLocations);
      }
    };
    fetchEvents();
  }, []);

  const filteredEvents = filter === 'all' ? events : events.filter(e => e.type === filter);

  return (
    <div className="relative min-h-screen bg-slate-100/50">
      {/* Search Header */}
      <div className="absolute top-0 left-0 right-0 p-4 z-10">
        <div className="max-w-md mx-auto space-y-2">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Finding board game spots near you..." 
              className="w-full bg-white/90 backdrop-blur-md border border-slate-100 py-3 pl-12 pr-4 rounded-2xl shadow-lg shadow-slate-200/20 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all font-medium"
            />
          </div>
          
          <div className="flex space-x-2 overflow-x-auto no-scrollbar py-1">
            <FilterChip label="All" active={filter === 'all'} onClick={() => setFilter('all')} icon={Crosshair} />
            <FilterChip label="Events" active={filter === 'event'} onClick={() => setFilter('event')} icon={Dice5} />
            <FilterChip label="Bars" active={filter === 'bar'} onClick={() => setFilter('bar')} icon={Beer} />
            <FilterChip label="Shops" active={filter === 'shop'} onClick={() => setFilter('shop')} icon={ShoppingBag} />
          </div>
        </div>
      </div>

      {/* Simulated Map View (Abstract UI) */}
      <div className="pt-32 p-4 space-y-4 pb-32">
        <AnimatePresence mode="popLayout">
          {filteredEvents.map((loc, i) => (
            <motion.div 
              key={loc.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ delay: i * 0.05 }}
              className="sleek-card p-5 flex items-start space-x-4 active:scale-[0.98]"
            >
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-colors",
                loc.type === 'event' ? "bg-indigo-50 text-indigo-600" :
                loc.type === 'bar' ? "bg-purple-50 text-purple-600" : "bg-emerald-50 text-emerald-600"
              )}>
                {loc.type === 'event' ? <Dice5 className="w-6 h-6" /> : loc.type === 'bar' ? <Beer className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-slate-900 truncate pr-2 tracking-tight">{loc.title}</h3>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">{i + 0.3}km</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-400 mb-2">
                  <MapPin className="w-3 h-3" />
                  <span className="text-xs truncate">{loc.locationName}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{loc.date ? 'Today' : 'Open Now'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="w-3 h-3 text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{loc.attendees?.length || 0} Joined</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredEvents.length === 0 && (
          <div className="text-center py-20">
            <Dice5 className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-medium tracking-tight">No {filter} found in this area.</p>
          </div>
        )}
      </div>

      <button 
        onClick={() => setIsModalOpen(true)}
        className="fixed right-6 bottom-28 w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl z-20 active:scale-90 transition-transform"
      >
        <Plus className="w-8 h-8" />
      </button>

      <CreateEventModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

function FilterChip({ label, active, onClick, icon: Icon }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center space-x-2 px-4 py-2 rounded-full border transition-all text-sm font-bold whitespace-nowrap",
        active ? "bg-orange-600 border-orange-600 text-white shadow-md shadow-orange-100" : "bg-white border-stone-100 text-stone-600 hover:border-stone-200"
      )}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}

function CreateEventModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'event',
    locationName: '',
    date: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      await addDoc(collection(db, 'events'), {
        ...formData,
        hostId: auth.currentUser.uid,
        hostName: auth.currentUser.displayName,
        lat: 40.7128 + (Math.random() - 0.5) * 0.1,
        lng: -74.0060 + (Math.random() - 0.5) * 0.1,
        attendees: [auth.currentUser.uid],
        createdAt: serverTimestamp(),
      });
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-sm rounded-[40px] p-8 shadow-2xl relative z-10"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-stone-400 hover:text-stone-900">
          <X className="w-6 h-6" />
        </button>
        <h2 className="font-serif text-3xl mb-6 text-stone-800">Host an Event</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest pl-1 mb-1 block">Event Title</label>
            <input 
              required
              className="w-full bg-stone-50 border border-stone-100 p-4 rounded-2xl focus:ring-2 focus:ring-orange-100 outline-none font-bold placeholder:text-stone-300"
              placeholder="e.g. Strategy Night"
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest pl-1 mb-1 block">Location</label>
            <input 
              required
              className="w-full bg-stone-50 border border-stone-100 p-4 rounded-2xl focus:ring-2 focus:ring-orange-100 outline-none font-bold placeholder:text-stone-300"
              placeholder="Where are you playing?"
              onChange={e => setFormData({...formData, locationName: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest pl-1 mb-1 block">Date</label>
              <input 
                type="date"
                required
                className="w-full bg-stone-50 border border-stone-100 p-4 rounded-2xl focus:ring-2 focus:ring-orange-100 outline-none font-bold"
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest pl-1 mb-1 block">Type</label>
              <select 
                className="w-full bg-stone-50 border border-stone-100 p-4 rounded-2xl focus:ring-2 focus:ring-orange-100 outline-none font-bold"
                onChange={e => setFormData({...formData, type: e.target.value as any})}
              >
                <option value="event">Event</option>
                <option value="bar">Bar</option>
                <option value="shop">Shop</option>
              </select>
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-orange-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-orange-200 mt-4 active:scale-95 transition-transform"
          >
            Go Live
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
