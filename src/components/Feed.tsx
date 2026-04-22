import React, { useState, useEffect } from 'react';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Game } from '../types';
import { motion } from 'motion/react';
import { Star, Users, Briefcase, ChevronRight, Search } from 'lucide-react';

export default function Feed() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data for initial fill if DB is empty
  const mockGames: Game[] = [
    {
      id: '1',
      title: 'Catan',
      description: 'The classic game of trading and building on the island of Catan.',
      imageUrl: 'https://images.unsplash.com/photo-1611996591156-b040e53f090d?q=80&w=800&auto=format&fit=crop',
      minPlayers: 3,
      maxPlayers: 4,
      difficulty: 'Beginner',
      category: 'Strategy',
      rating: 4.8,
      reviewCount: 124
    },
    {
      id: '2',
      title: 'Terraforming Mars',
      description: 'Corporations compete to make Mars habitable.',
      imageUrl: 'https://images.unsplash.com/photo-1629739681321-4d3752e2531a?q=80&w=800&auto=format&fit=crop',
      minPlayers: 1,
      maxPlayers: 5,
      difficulty: 'Expert',
      category: 'Sci-Fi',
      rating: 4.9,
      reviewCount: 350
    },
    {
      id: '3',
      title: 'Wingspan',
      description: 'A beautiful bird-collection engine-building game.',
      imageUrl: 'https://images.unsplash.com/photo-1611996591156-b040e53f090d?q=80&w=800&auto=format&fit=crop', // Reusing for placeholder
      minPlayers: 1,
      maxPlayers: 5,
      difficulty: 'Intermediate',
      category: 'Nature',
      rating: 4.7,
      reviewCount: 210
    }
  ];

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const q = query(collection(db, 'games'), limit(10));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
          setGames(mockGames);
        } else {
          setGames(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Game)));
        }
      } catch (error) {
        console.error(error);
        setGames(mockGames);
      } finally {
        setLoading(false);
      }
    };
    fetchGames();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="p-6 pb-32 bg-slate-50 min-h-screen"
    >
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-slate-800 mb-2 leading-tight tracking-tighter">Tablemate <br/><span className="text-slate-300">Feed</span></h1>
        <div className="relative mt-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search games or reviews..." 
            className="w-full bg-white border border-slate-100 py-3 pl-12 pr-4 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
          />
        </div>
      </header>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-900 tracking-tight text-xl">Top Discoveries</h2>
          <button className="text-indigo-600 font-bold text-sm flex items-center">
            View All <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        
        <div className="flex space-x-4 overflow-x-auto pb-4 -mx-6 px-6 no-scrollbar">
          {games.map((game, i) => (
            <motion.div 
              key={game.id}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="sleek-card flex-shrink-0 w-64 overflow-hidden group cursor-pointer active:scale-95"
            >
              <div className="h-40 overflow-hidden relative">
                <img src={game.imageUrl} alt={game.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center space-x-1 shadow-sm">
                  <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                  <span className="text-xs font-bold text-slate-800">{game.rating}</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-900 leading-tight">{game.title}</h3>
                  <span className={cn(
                    "text-[10px] uppercase font-black px-2 py-0.5 rounded-md",
                    game.difficulty === 'Expert' ? "bg-red-50 text-red-600" : 
                    game.difficulty === 'Intermediate' ? "bg-indigo-50 text-indigo-600" : "bg-emerald-50 text-emerald-600"
                  )}>
                    {game.difficulty}
                  </span>
                </div>
                <p className="text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed tracking-tight">{game.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Users className="w-4 h-4" />
                    <span className="text-xs font-medium">{game.minPlayers}-{game.maxPlayers}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Briefcase className="w-4 h-4" />
                    <span className="text-xs font-medium">{game.category}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-bold text-slate-900 tracking-tight text-xl mb-4">Player Reviews</h2>
        <div className="space-y-4">
          {[1, 2].map((_, i) => (
            <div key={i} className="sleek-card p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <img src={`https://i.pravatar.cc/150?u=${i}`} alt="User" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm tracking-tight">Alex Boardgamer</h4>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Lvl 24 • Strategist</p>
                </div>
                <div className="ml-auto flex items-center bg-indigo-50 px-2 py-1 rounded-lg">
                  <Star className="w-3 h-3 text-indigo-600 fill-indigo-600 mr-1" />
                  <span className="text-xs font-bold text-indigo-600">4.5</span>
                </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-4">
                "Absolutely loved the tactical depth in Terraforming Mars! It takes a while to learn but the payoff is incredible. Highly recommend for any core group."
              </p>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reviewed for</span>
                <span className="text-[10px] font-bold text-slate-800 bg-slate-50 px-2 py-0.5 rounded-md uppercase tracking-wider">Terraforming Mars</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
