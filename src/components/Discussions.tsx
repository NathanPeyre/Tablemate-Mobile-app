import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, limit, addDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { ChatMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Hash, MessageCircle, Info, ChevronLeft } from 'lucide-react';

export default function Discussions() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'community_chats/general/messages'), 
      orderBy('createdAt', 'desc'), 
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
      setMessages(msgs.reverse());
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !auth.currentUser) return;

    const msgContent = newMessage;
    setNewMessage('');

    try {
      await addDoc(collection(db, 'community_chats/general/messages'), {
        senderId: auth.currentUser.uid,
        senderName: auth.currentUser.displayName,
        senderPhoto: auth.currentUser.photoURL,
        content: msgContent,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <header className="p-6 border-b border-slate-100 flex items-center justify-between bg-white z-10">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-50 text-indigo-600 p-2 rounded-2xl shadow-sm">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 leading-none mb-1 tracking-tight">General Chat</h1>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Global Community • 12 Active</p>
          </div>
        </div>
        <button className="text-slate-400 hover:text-slate-900 transition-colors">
          <Info className="w-6 h-6" />
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar pb-32">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full opacity-30 italic text-slate-400 text-sm">
            <MessageCircle className="w-12 h-12 mb-4" />
            <p>Spark a conversation about your favorite games!</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            const isMe = msg.senderId === auth.currentUser?.uid;
            return (
              <motion.div 
                key={msg.id}
                initial={{ x: isMe ? 20 : -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className={cn("flex items-end space-x-3", isMe ? "flex-row-reverse space-x-reverse" : "flex-row")}
              >
                {!isMe && (
                  <div className="w-8 h-8 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 shadow-sm border border-slate-200">
                    <img src={msg.senderPhoto || `https://i.pravatar.cc/150?u=${msg.senderId}`} alt="User" />
                  </div>
                )}
                <div className={cn(
                  "max-w-[80%] px-5 py-3 rounded-[28px] shadow-sm",
                  isMe ? "bg-indigo-600 text-white rounded-br-none shadow-indigo-100 shadow-md" : "bg-white text-slate-800 rounded-bl-none border border-slate-100 shadow-sm"
                )}>
                  {!isMe && <p className="text-[10px] font-black uppercase text-indigo-600 mb-1 tracking-widest">{msg.senderName}</p>}
                  <p className="text-sm font-medium leading-relaxed tracking-tight">{msg.content}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="fixed bottom-[96px] left-0 right-0 p-4 max-w-lg mx-auto z-20">
        <form 
          onSubmit={sendMessage}
          className="bg-white/80 backdrop-blur-md border border-slate-200 rounded-[32px] p-2 flex items-center shadow-2xl shadow-slate-200/50 space-x-2"
        >
          <input 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..." 
            className="flex-1 bg-transparent px-4 py-2 font-medium focus:outline-none placeholder:text-slate-300 text-sm"
          />
          <button 
            type="submit"
            disabled={!newMessage.trim()}
            className="bg-indigo-600 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-lg shadow-indigo-200 active:scale-90 transition-transform disabled:opacity-50"
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
