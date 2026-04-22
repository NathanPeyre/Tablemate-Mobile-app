import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { SocialEvent } from '../types';
import { motion } from 'motion/react';
import { Calendar, Clock, MapPin, CheckCircle2, ChevronRight, Share2, ClipboardList } from 'lucide-react';

export default function MyEvents() {
  const [hostedEvents, setHostedEvents] = useState<SocialEvent[]>([]);
  const [attendedEvents, setAttendedEvents] = useState<SocialEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyEvents = async () => {
      if (!auth.currentUser) return;
      try {
        const hQuery = query(collection(db, 'events'), where('hostId', '==', auth.currentUser.uid));
        const aQuery = query(collection(db, 'events'), where('attendees', 'array-contains', auth.currentUser.uid));
        
        const [hSnap, aSnap] = await Promise.all([getDocs(hQuery), getDocs(aQuery)]);
        
        setHostedEvents(hSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as SocialEvent)));
        setAttendedEvents(aSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as SocialEvent))
          .filter(e => e.hostId !== auth.currentUser?.uid)); // Exclude self-hosted from attended
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyEvents();
  }, []);

  const addToCalendar = (event: SocialEvent) => {
    // Generate .ics or handle via API if possible, for now just a toast simulation
    alert(`Added "${event.title}" to your calendar!`);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="p-6 pb-32 bg-slate-50 min-h-screen"
    >
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-slate-800 mb-2 leading-tight tracking-tighter">My <br/><span className="text-slate-300">Schedule</span></h1>
        <p className="text-slate-500 font-medium">Tracking {hostedEvents.length + attendedEvents.length} upcoming board game sessions.</p>
      </header>

      <div className="grid grid-cols-3 gap-3 mb-10">
        <StatCard label="Attending" value={attendedEvents.length} icon={CheckCircle2} color="bg-indigo-50 text-indigo-600" />
        <StatCard label="Hosting" value={hostedEvents.length} icon={ClipboardList} color="bg-violet-50 text-violet-600" />
        <StatCard label="Waitlist" value={0} icon={Clock} color="bg-slate-100 text-slate-400" />
      </div>

      <Section title="Events You're Hosting" empty={hostedEvents.length === 0}>
        {hostedEvents.map((event, i) => (
          <EventItem key={event.id} event={event} onCalendar={() => addToCalendar(event)} isHost />
        ))}
      </Section>

      <div className="mt-8">
        <Section title="Attending" empty={attendedEvents.length === 0}>
          {attendedEvents.map((event, i) => (
            <EventItem key={event.id} event={event} onCalendar={() => addToCalendar(event)} />
          ))}
        </Section>
      </div>

      {hostedEvents.length === 0 && attendedEvents.length === 0 && (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col items-center justify-center pt-20"
        >
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border border-slate-100 mb-6 shadow-sm">
            <Calendar className="w-10 h-10 text-slate-200" />
          </div>
          <h3 className="font-bold text-slate-800 text-lg mb-2">No plans yet?</h3>
          <p className="text-slate-400 text-sm mb-6 text-center max-w-[200px]">Head to the map to find your next gathering.</p>
        </motion.div>
      )}
    </motion.div>
  );
}

function StatCard({ label, value, icon: Icon, color }: any) {
  return (
    <div className="bg-white p-4 rounded-3xl border border-stone-50 shadow-sm flex flex-col items-center space-y-2">
      <div className={cn("p-2 rounded-xl", color)}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-2xl font-black text-stone-900 leading-none">{value}</span>
      <span className="text-[10px] uppercase font-bold text-stone-400 tracking-tighter">{label}</span>
    </div>
  );
}

function Section({ title, children, empty }: any) {
  if (empty) return null;
  return (
    <div className="space-y-4">
      <h2 className="font-black uppercase text-xs text-slate-400 tracking-widest pl-1">{title}</h2>
      {children}
    </div>
  );
}

function EventItem({ event, onCalendar, isHost }: any) {
  return (
    <motion.div 
      whileTap={{ scale: 0.98 }}
      className="sleek-card p-6 relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="pr-12">
          <h3 className="font-bold text-slate-900 text-lg leading-tight mb-1 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{event.title}</h3>
          <div className="flex items-center space-x-2 text-slate-400">
            <MapPin className="w-3 h-3" />
            <span className="text-xs truncate max-w-[150px]">{event.locationName}</span>
          </div>
        </div>
        <button 
          onClick={onCalendar}
          className="bg-slate-50 p-3 rounded-2xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all shadow-sm"
        >
          <Calendar className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-slate-300" />
            <span className="text-xs font-bold text-slate-500">{event.date?.toDate ? event.date.toDate().toLocaleDateString() : 'Dec 22'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Share2 className="w-4 h-4 text-slate-300" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-none">{event.type}</span>
          </div>
        </div>
        <button className="flex items-center space-x-1 text-indigo-600 font-bold text-xs uppercase tracking-widest">
          Details <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {isHost && (
        <div className="absolute top-0 right-0 p-1">
          <div className="bg-indigo-600 text-white text-[8px] font-black uppercase tracking-tighter px-3 py-1 rounded-bl-xl shadow-md">
            Host
          </div>
        </div>
      )}
    </motion.div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
