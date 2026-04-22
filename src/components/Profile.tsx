import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, logOut } from '../lib/firebase';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { 
  Trophy, 
  Settings, 
  LogOut, 
  Dice5, 
  MapPin, 
  Mail, 
  Flame, 
  Award,
  ChevronRight,
  Edit2
} from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!auth.currentUser) return;
      
      const docRef = doc(db, 'users', auth.currentUser.uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setProfile({ uid: docSnap.id, ...docSnap.data() } as UserProfile);
      } else {
        // Init profile if new
        const initialData = {
          uid: auth.currentUser.uid,
          displayName: auth.currentUser.displayName || 'Boardgamer',
          photoURL: auth.currentUser.photoURL || '',
          favoriteGames: [],
          level: 1,
          points: 50,
          createdAt: serverTimestamp(),
          bio: 'Ready to play!'
        };
        await setDoc(docRef, initialData);
        setProfile(initialData as any);
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  if (loading) return <div className="p-8 text-slate-400 italic">Analyzing player data...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="pb-32 min-h-screen bg-slate-50"
    >
      {/* Visual Header */}
      <div className="h-48 bg-slate-900 overflow-hidden relative">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
        <button className="absolute top-6 right-6 p-3 bg-white/10 backdrop-blur-md rounded-2xl text-white shadow-xl">
          <Settings className="w-6 h-6" />
        </button>
      </div>

      <div className="px-6 -mt-16 relative z-10">
        <div className="bg-white rounded-[40px] p-8 shadow-xl border border-slate-100 mb-6">
          <div className="flex flex-col items-center text-center">
            <div className="w-32 h-32 rounded-[48px] bg-slate-100 border-4 border-white shadow-2xl relative mb-6 overflow-hidden">
              <img src={profile?.photoURL || 'https://i.pravatar.cc/150'} alt="Avatar" className="w-full h-full object-cover" />
              <div className="absolute bottom-2 right-2 bg-indigo-600 p-2 rounded-xl text-white shadow-lg cursor-pointer">
                <Edit2 className="w-3 h-3" />
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-slate-900 mb-1 tracking-tight">{profile?.displayName}</h1>
            <div className="flex items-center space-x-2 text-slate-400 font-bold uppercase text-[10px] tracking-widest mb-6">
              <span className="text-indigo-600">Lvl {profile?.level}</span>
              <span>•</span>
              <span>{profile?.points} XP</span>
            </div>

            <p className="text-slate-500 mb-8 max-w-xs text-sm leading-relaxed tracking-tight">
              {profile?.bio || "No bio yet. Tell the community what games you're into!"}
            </p>

            <div className="grid grid-cols-2 gap-4 w-full">
              <button 
                onClick={logOut}
                className="flex items-center justify-center space-x-3 bg-slate-100 text-slate-600 py-4 rounded-3xl font-bold transition-all active:scale-95"
              >
                <LogOut className="w-5 h-5" />
                <span>Log Out</span>
              </button>
              <button className="flex items-center justify-center space-x-3 bg-indigo-600 text-white py-4 rounded-3xl font-bold transition-all shadow-xl shadow-indigo-100 active:scale-95">
                <Award className="w-5 h-5" />
                <span>Awards</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Statbox icon={Flame} label="Daily Streak" value="4 Days" color="text-orange-500" bg="bg-orange-50" />
          <Statbox icon={Trophy} label="Tourneys won" value="2" color="text-yellow-600" bg="bg-yellow-50" />
          <Statbox icon={MapPin} label="Spots visited" value="12" color="text-emerald-600" bg="bg-emerald-50" />
          <Statbox icon={Dice5} label="Games Rated" value="45" color="text-indigo-600" bg="bg-indigo-50" />
        </div>

        {/* Favorite Games */}
        <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Favorite Games</h2>
            <button className="text-indigo-600 p-2 bg-indigo-50 rounded-xl">
              <Dice5 className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-4">
            {['Catan', 'Terraforming Mars', 'Scythe'].map((game, i) => (
              <div key={i} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-2xl transition-colors cursor-pointer group">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-400 group-hover:text-slate-900 transition-colors">
                    {i + 1}
                  </div>
                  <span className="font-bold text-slate-800 tracking-tight">{game}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-slate-400 transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Statbox({ icon: Icon, label, value, color, bg }: any) {
  return (
    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-stone-100 flex flex-col items-center">
      <div className={cn("p-3 rounded-2xl mb-4 shadow-sm", bg, color)}>
        <Icon className="w-6 h-6" />
      </div>
      <span className="text-lg font-black text-stone-900 mb-1">{value}</span>
      <span className="text-[10px] uppercase font-bold text-stone-400 tracking-widest text-center leading-tight">{label}</span>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
