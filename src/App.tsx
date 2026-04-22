import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signInWithGoogle } from './lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dices, 
  Map as MapIcon, 
  Calendar, 
  MessageSquare, 
  User as UserIcon,
  Plus
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Screens
import Feed from './components/Feed';
import GameMap from './components/GameMap';
import MyEvents from './components/MyEvents';
import Discussions from './components/Discussions';
import Profile from './components/Profile';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NavItem = ({ to, icon: Icon, label, active }: { to: string; icon: any; label: string; active: boolean }) => (
  <Link 
    to={to} 
    className={cn(
      "flex flex-col items-center justify-center space-y-1 transition-all duration-300",
      active ? "text-indigo-600 scale-110" : "text-slate-400"
    )}
  >
    <Icon className="w-6 h-6" />
    <span className="text-[10px] font-medium tracking-tight uppercase">{label}</span>
    {active && (
      <motion.div 
        layoutId="nav-active" 
        className="w-1 h-1 rounded-full bg-indigo-600"
      />
    )}
  </Link>
);

const Navigation = () => {
  const location = useLocation();
  const path = location.pathname;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 px-6 py-3 pb-8 z-50 flex justify-between items-center max-w-lg mx-auto rounded-t-[32px] shadow-[0_-8px_30px_rgb(0,0,0,0.04)] translate-y-2 hover:translate-y-0 transition-transform duration-500">
      <NavItem to="/" icon={Dices} label="Feed" active={path === '/'} />
      <NavItem to="/map" icon={MapIcon} label="Map" active={path === '/map'} />
      <div className="relative -top-8">
        <Link to="/map" className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-indigo-200 hover:scale-110 active:scale-95 transition-all">
          <Plus className="w-8 h-8" />
        </Link>
      </div>
      <NavItem to="/events" icon={Calendar} label="Events" active={path === '/events'} />
      <NavItem to="/chat" icon={MessageSquare} label="Chat" active={path === '/chat'} />
      <NavItem to="/profile" icon={UserIcon} label="Profile" active={path === '/profile'} />
    </nav>
  );
};

const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-slate-300"
        >
          <Dices className="w-12 h-12 text-indigo-200" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-slate-50 text-slate-800">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center"
        >
          <Dices className="w-20 h-20 text-indigo-600 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-4 tracking-tighter text-slate-900">Tablemate</h1>
          <p className="text-slate-500 mb-8 max-w-xs mx-auto leading-relaxed">
            Find your seat at the perfect board game table. Discover nearby events and meet new players.
          </p>
          <button 
            onClick={signInWithGoogle}
            className="w-full max-w-sm px-6 py-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-center space-x-3 shadow-sm hover:shadow-md transition-shadow active:scale-95"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            <span className="font-bold text-slate-700">Continue with Google</span>
          </button>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-100 font-sans selection:bg-indigo-100">
        <AuthGate>
          <div className="max-w-lg mx-auto pb-24 relative min-h-screen shadow-2xl bg-white lg:shadow-slate-200/50">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Feed />} />
                <Route path="/map" element={<GameMap />} />
                <Route path="/events" element={<MyEvents />} />
                <Route path="/chat" element={<Discussions />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </AnimatePresence>
            <Navigation />
          </div>
        </AuthGate>
      </div>
    </Router>
  );
}
