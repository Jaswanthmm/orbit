import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Target, Clock, Zap } from 'lucide-react';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunch: (data: {
    content: string;
    category: string;
    radius: number;
    expiryHours: number;
    isBoosted: boolean;
  }) => void;
  isPremiumUser: boolean;
  onPremiumRequest: () => void;
  categories: string[];
}

export default function CreatePostModal({
  isOpen,
  onClose,
  onLaunch,
  isPremiumUser,
  onPremiumRequest,
  categories
}: CreatePostModalProps) {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Thought');
  const [radius, setRadius] = useState(2500); // meters
  const [expiryHours, setExpiryHours] = useState(12);
  const [isBoosted, setIsBoosted] = useState(false);

  const displayCategories = categories.length > 0 ? categories : ['Thought', 'Question', 'Alert'];

  const handleSubmit = () => {
    if (!content.trim()) return;
    onLaunch({
      content,
      category,
      radius,
      expiryHours,
      isBoosted
    });
    // Reset state for next time
    setContent('');
    setCategory(displayCategories[0]);
    setRadius(2500);
    setExpiryHours(12);
    setIsBoosted(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-[3000] flex items-center justify-center pointer-events-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-full max-w-[360px] max-h-[90dvh] bg-[#121212] rounded-[32px] flex flex-col relative overflow-hidden shadow-2xl mx-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4">
              <h2 className="text-2xl font-black tracking-tight text-white">Drop a signal</h2>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pb-6 flex flex-col gap-6">
              
              {/* Text Area */}
              <div>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What's floating in your orbit?"
                  className="w-full bg-transparent border-none outline-none resize-none text-white text-lg placeholder:text-white/30 min-h-[80px]"
                />
                <div className="h-px w-full bg-white/10 mt-2" />
              </div>

              {/* Category */}
              <div>
                <h3 className="text-[10px] font-bold text-white/40 tracking-widest uppercase mb-3">Category</h3>
                <div className="flex flex-wrap gap-2">
                  {displayCategories.slice(0, 5).map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                        category === cat 
                          ? 'bg-white/10 border-white/50 text-white shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                          : 'bg-transparent border-white/10 text-white/50 hover:border-white/30 hover:text-white/80'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders Container */}
              <div className="flex flex-col gap-5">
                {/* Visibility Radius */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-white/40">
                      <Target className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold tracking-widest uppercase">Visibility Radius</span>
                    </div>
                    <span className="text-xs font-bold text-white">
                      {radius >= 1000 ? `${(radius/1000).toFixed(1)}km` : `${radius}m`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max={isPremiumUser ? 50000 : 10000}
                    step="100"
                    value={radius}
                    onChange={(e) => setRadius(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                </div>

                {/* Expiry Time */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-white/40">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold tracking-widest uppercase">Expiry Time</span>
                    </div>
                    <span className="text-xs font-bold text-white">{expiryHours}h</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="24"
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                </div>
              </div>

              {/* Boost Post Card */}
              <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-4 flex items-center justify-between mt-2">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-white font-bold text-sm">
                    <Zap className="w-4 h-4" />
                    Boost Post
                  </div>
                  <div className="text-[10px] text-white/40 font-medium">Increase visibility range by 50%</div>
                </div>
                <button 
                  onClick={() => {
                    if (!isPremiumUser) {
                      onPremiumRequest();
                    } else {
                      setIsBoosted(!isBoosted);
                    }
                  }}
                  className={`w-11 h-6 rounded-full relative transition-colors ${isBoosted ? 'bg-white' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${isBoosted ? 'left-[26px] bg-black' : 'left-1 bg-white/40'}`} />
                </button>
              </div>

            </div>

            {/* Footer */}
            <div className="p-6 pt-2 pb-6 border-t border-white/5">
              <button
                onClick={handleSubmit}
                disabled={!content.trim()}
                className="w-full py-4 rounded-xl bg-white text-black font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.15)] active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100"
              >
                Launch Signal 🚀
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
