import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/api/client';
import { Loader2, MapPin, Search, SlidersHorizontal, Plus, Minus, Clock, Sparkles, X, MessageSquare, Send } from 'lucide-react';
import SpaceEnvironment from '@/components/SpaceEnvironment';

export default function Feed() {
  const { orbitUser } = useAuth();
  const navigate = useNavigate();

  // MOCK: Replace with real browser geolocation
  const lat = 37.7749;
  const lng = -122.4194;

  // Interactive radius state (default 9km)
  const [radius, setRadius] = useState(9000);
  const [zoomLevel, setZoomLevel] = useState(55); // 0 (far) to 100 (close)
  const [focusedPostId, setFocusedPostId] = useState<string | null>(null);
  const [openedCommentsPostId, setOpenedCommentsPostId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiveUpdatesOn, setIsLiveUpdatesOn] = useState(false);
  const [livePosts, setLivePosts] = useState<any[]>([]);

  // Premium State
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [showPromoteModal, setShowPromoteModal] = useState(false);

  // Compose state
  const [composeText, setComposeText] = useState('');
  const [showCategorySelect, setShowCategorySelect] = useState(false);
  const [composeCategory, setComposeCategory] = useState<string | null>(null);
  const [composeRadius, setComposeRadius] = useState(500);
  const [composeLifespan, setComposeLifespan] = useState(5);
  const [isPromoted, setIsPromoted] = useState(false);

  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts', 'nearby', lat, lng, radius],
    queryFn: async () => {
      const res = await apiClient.get('/posts/nearby', {
        params: { lat, lng, radius, page: 0, size: 30 }
      });
      return res.data;
    },
    enabled: !!orbitUser // Only fetch if logged in
  });

  const handlePostClick = (id: string) => {
    setFocusedPostId(id);
    setOpenedCommentsPostId(null);
  };

  const handleCommentClick = (id: string) => {
    setFocusedPostId(id);
    setOpenedCommentsPostId(id);
  };

  const closeComments = () => {
    setOpenedCommentsPostId(null);
  };

  // Simulate Live Updates
  useEffect(() => {
    if (!isLiveUpdatesOn) return;

    const LIVE_PHRASES = [
      "Prof. Sharma is taking attendance today, run!",
      "Anyone have the CS101 notes from yesterday?",
      "Free pizza at the CS club meeting in room 302.",
      "Are the library study rooms open 24/7 during finals?",
      "Need a plus one for Mood Indigo!",
      "Lost my blue water bottle near the hostel, please DM.",
      "Is the wifi down in Hostel 3 for anyone else?",
      "Can someone review my resume for the Google placement drive?"
    ];

    const interval = setInterval(() => {
      const categories = ['EXAMS', 'GOSSIP', 'CANTEEN', 'NOTES', 'PLACEMENTS'];
      const newPost = {
        id: `live-${Date.now()}`,
        content: LIVE_PHRASES[Math.floor(Math.random() * LIVE_PHRASES.length)],
        userAlias: "Live Agent #" + Math.floor(Math.random() * 999),
        categoryName: categories[Math.floor(Math.random() * categories.length)],
        upvotes: 0,
        downvotes: 0,
        commentsCount: 0,
        distance: Math.random() * radius,
        createdAt: new Date().toISOString()
      };
      setLivePosts(prev => [...prev, newPost]);
    }, 5000); // Add a new post every 5 seconds

    return () => clearInterval(interval);
  }, [isLiveUpdatesOn, radius]);

  const filteredPosts = useMemo(() => {
    let allPosts = [...(posts || []), ...livePosts];

    // Filter out expired posts
    const now = Date.now();
    allPosts = allPosts.filter(p => {
      const postTime = new Date(p.createdAt).getTime();
      const lifespanMs = (p.lifespanHours || 5) * 60 * 60 * 1000;
      return now < postTime + lifespanMs;
    });

    return allPosts.filter((p: any) => {
      // Premium posts are completely hidden from free users
      const isPremiumPost = ['PLACEMENTS', 'ALUMNI', 'CONFESSIONS'].includes(p.categoryName);
      if (isPremiumPost && !isPremiumUser) return false;

      const matchesCategory = !selectedCategory || p.categoryName === selectedCategory;
      const matchesSearch = !searchQuery || p.content.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch && p.distance <= radius;
    });
  }, [posts, livePosts, radius, selectedCategory, searchQuery, isPremiumUser]);

  const getCategoryAura = () => {
    if (!selectedCategory) return 'transparent';
    if (['EXAMS'].includes(selectedCategory)) return 'rgba(239, 68, 68, 0.15)'; // Red
    if (['NOTES'].includes(selectedCategory)) return 'rgba(59, 130, 246, 0.15)'; // Blue
    if (['PLACEMENTS'].includes(selectedCategory)) return 'rgba(16, 185, 129, 0.15)'; // Emerald
    if (['GOSSIP'].includes(selectedCategory)) return 'rgba(236, 72, 153, 0.15)'; // Pink
    if (['CLUBS'].includes(selectedCategory)) return 'rgba(168, 85, 247, 0.15)'; // Purple
    if (['SPORTS'].includes(selectedCategory)) return 'rgba(6, 182, 212, 0.15)'; // Cyan
    if (['EVENTS'].includes(selectedCategory)) return 'rgba(251, 191, 36, 0.15)'; // Amber
    if (['HOUSING'].includes(selectedCategory)) return 'rgba(234, 88, 12, 0.15)'; // Orange
    if (['CANTEEN'].includes(selectedCategory)) return 'rgba(251, 191, 36, 0.15)'; // Amber
    if (['ALUMNI'].includes(selectedCategory)) return 'rgba(59, 130, 246, 0.15)'; // Blue
    if (['CONFESSIONS'].includes(selectedCategory)) return 'rgba(156, 163, 175, 0.15)'; // Gray
    return 'rgba(255, 255, 255, 0.05)'; // Default White
  };
  const auraColor = getCategoryAura();

  return (
    <div
      className="relative w-full h-screen bg-orbit-dark overflow-hidden font-sans flex"
      onClick={() => {
        setFocusedPostId(null);
        setOpenedCommentsPostId(null);
      }}
    >

      {/* 3D Space Background and Interactive Layer */}
      <div className="flex-1 relative h-full">
        {!isLoading && posts && (
          <>
          <SpaceEnvironment
            posts={filteredPosts}
            onPostClick={handlePostClick}
            onCommentClick={handleCommentClick}
            closeComments={closeComments}
            radiusLimit={radius}
            focusedPostId={focusedPostId}
            openedCommentsPostId={openedCommentsPostId}
            zoomLevel={zoomLevel}
          />

          {/* Dynamic Radar Sweep Overlay */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] h-[150vw] sm:w-[100vw] sm:h-[100vw] pointer-events-none mix-blend-screen rounded-full animate-[spin_10s_linear_infinite]"
               style={{ 
                 background: `conic-gradient(from 0deg, transparent 70%, ${auraColor === 'transparent' ? 'rgba(255,255,255,0.08)' : auraColor} 100%)`
               }}>
          </div>
          </>
        )}

        {/* HUD (Heads Up Display) Overlay */}
        <div className="absolute inset-0 pointer-events-none z-[2000] flex flex-col justify-between p-6">

          {/* Vertical Camera Zoom Slider */}
          <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden md:flex flex-col items-center gap-4 bg-[#18181b]/80 backdrop-blur-md p-4 rounded-full border border-white/10 pointer-events-auto shadow-2xl">
            <button onClick={() => setZoomLevel(z => Math.min(100, z + 10))} className="text-white/60 hover:text-white transition-colors">
              <Plus className="w-5 h-5" />
            </button>
            <div className="h-32 flex items-center justify-center w-8 relative">
              <input 
                id="camera-zoom-slider"
                type="range"
                min="0"
                max="100"
                value={zoomLevel}
                onChange={(e) => setZoomLevel(Number(e.target.value))}
                className="w-32 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer outline-none -rotate-90 origin-center absolute"
              />
            </div>
            <button onClick={() => setZoomLevel(z => Math.max(0, z - 10))} className="text-white/60 hover:text-white transition-colors">
              <Minus className="w-5 h-5" />
            </button>
          </div>

          {/* Top Bar (Search & Categories) */}
          <div className="flex flex-col items-center w-full pointer-events-auto mt-2 transition-transform duration-300 gap-3">
            <div className="flex items-center justify-center gap-4 w-full max-w-2xl">
              <div 
                className="relative w-full transition-all duration-500"
                style={{ filter: `drop-shadow(0 0 30px ${auraColor})` }}
              >
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search local discussions..."
                  className="w-full bg-[#18181b]/80 backdrop-blur-md border border-white/10 text-white rounded-full py-3 pl-12 pr-4 outline-none focus:border-white/30 transition-colors placeholder:text-white/40 shadow-xl"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`w-12 h-12 rounded-full backdrop-blur-md border border-white/10 flex items-center justify-center transition-all flex-shrink-0 shadow-xl ${showFilters ? 'bg-white text-black hover:bg-white/90' : 'bg-[#18181b]/80 text-white/80 hover:text-white hover:bg-white/10'}`}
              >
                <SlidersHorizontal className="w-5 h-5" />
              </button>
            </div>

            {/* Category Filters */}
            {showFilters && (
              <div className="flex items-center justify-center gap-2 w-full max-w-2xl flex-wrap animate-fade-in">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all shadow-lg ${!selectedCategory ? 'bg-white text-black' : 'bg-[#18181b]/80 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white'}`}
                >
                  All
                </button>
                {['EXAMS', 'NOTES', 'PLACEMENTS', 'GOSSIP', 'CLUBS', 'SPORTS', 'EVENTS', 'HOUSING', 'LOST', 'CANTEEN', 'ALUMNI', 'CONFESSIONS'].map(cat => {
                  const isPremium = ['PLACEMENTS', 'ALUMNI', 'CONFESSIONS'].includes(cat);
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        if (isPremium && !isPremiumUser) {
                          setShowPremiumModal(true);
                        } else {
                          setSelectedCategory(cat);
                        }
                      }}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-2 shadow-lg ${selectedCategory === cat
                        ? (isPremium ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-transparent' : 'bg-white text-black')
                        : (isPremium ? 'bg-[#18181b]/80 text-amber-500/80 border border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-400' : 'bg-[#18181b]/80 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white')
                        }`}
                    >
                      <span>{cat === 'EXAMS' ? '📝' : cat === 'NOTES' ? '📚' : cat === 'PLACEMENTS' ? '💼' : cat === 'GOSSIP' ? '🤫' : cat === 'CLUBS' ? '🎭' : cat === 'SPORTS' ? '⚽' : cat === 'EVENTS' ? '🎉' : cat === 'HOUSING' ? '🏠' : cat === 'LOST' ? '🔍' : cat === 'CANTEEN' ? '🍕' : cat === 'ALUMNI' ? '🎓' : cat === 'CONFESSIONS' ? '🤐' : '📌'}</span>
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Bar Elements */}
          <div className="flex flex-col items-center w-full pointer-events-auto transition-transform duration-300">

            {/* Bottom Navigation / Filters */}
            <div className="w-full max-w-4xl flex items-center justify-between px-4 mb-6">
              {/* Live Updates Toggle */}
              <div
                onClick={() => setIsLiveUpdatesOn(!isLiveUpdatesOn)}
                className={`flex items-center gap-3 backdrop-blur-md border px-4 py-2 rounded-full cursor-pointer transition-colors shadow-lg ${isLiveUpdatesOn ? 'bg-[#3b82f6]/20 border-[#3b82f6]/50' : 'bg-[#18181b]/60 border-white/5 hover:bg-white/10'}`}
              >
                <div className={`w-10 h-6 rounded-full relative transition-colors ${isLiveUpdatesOn ? 'bg-[#3b82f6]' : 'bg-[#27272a] border border-white/10'}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${isLiveUpdatesOn ? 'bg-white left-5' : 'bg-white/40 left-1'}`} />
                </div>
                <span className={`text-sm font-medium ${isLiveUpdatesOn ? 'text-[#3b82f6]' : 'text-white/60'}`}>Live Updates</span>
              </div>

              {/* Current Location Badge */}
              <div className="flex items-center gap-2 bg-[#18181b]/80 backdrop-blur-md border border-[#3b82f6]/30 px-6 py-2 rounded-full text-sm text-white/60 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                <div className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#3b82f6]"></span>
                </div>
                <span>Verified Campus Hub: <span className="text-white font-bold ml-1">IIT Bombay</span></span>
              </div>

              {/* Distance Slider */}
              <div className="flex items-center gap-4 bg-[#18181b]/60 backdrop-blur-md border border-white/5 px-6 py-2.5 rounded-full shadow-lg">
                <span className="text-sm font-medium text-[#3b82f6] w-14 text-right">
                  {radius >= 1000 ? `${(radius / 1000).toFixed(1)} km` : `${radius} m`}
                </span>
                <input
                  type="range"
                  min="100"
                  max="50000"
                  step="100"
                  value={radius}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > 10000 && !isPremiumUser) {
                      setShowPremiumModal(true);
                      setRadius(10000);
                    } else {
                      setRadius(val);
                    }
                  }}
                  className="w-40 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#3b82f6] hover:accent-[#2563eb] transition-all"
                />
                <span className="text-xs font-medium text-white/40 flex items-center gap-1">50 km {!isPremiumUser && <span className="text-[10px]">💎</span>}</span>
              </div>
            </div>

            {/* Post Input Pill (Moved to very bottom) */}
            <div 
              className={`relative w-full max-w-xl bg-[#18181b]/95 backdrop-blur-xl border border-white/20 flex flex-col p-2 transition-all duration-500 rounded-[28px]`}
              style={{ boxShadow: `0 0 80px ${auraColor}` }}
            >
              <div className="flex items-center w-full">
                <div className="relative">
                  <button
                    onClick={() => setShowCategorySelect(!showCategorySelect)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors flex-shrink-0 ${['PLACEMENTS', 'ALUMNI', 'CONFESSIONS'].includes(composeCategory || '') ? 'bg-amber-500/20 border border-amber-500/50 text-amber-500 hover:bg-amber-500/30' : 'bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                  >
                    {composeCategory === 'EXAMS' ? '📝' : composeCategory === 'NOTES' ? '📚' : composeCategory === 'PLACEMENTS' ? '💼' : composeCategory === 'GOSSIP' ? '🤫' : composeCategory === 'CLUBS' ? '🎭' : composeCategory === 'SPORTS' ? '⚽' : composeCategory === 'EVENTS' ? '🎉' : composeCategory === 'HOUSING' ? '🏠' : composeCategory === 'LOST' ? '🔍' : composeCategory === 'CANTEEN' ? '🍕' : composeCategory === 'ALUMNI' ? '🎓' : composeCategory === 'CONFESSIONS' ? '🤐' : <Plus className={`w-5 h-5 transition-transform duration-300 ${showCategorySelect ? 'rotate-45 scale-110' : ''}`} />}
                  </button>
                  {/* Category Popup */}
                  {showCategorySelect && (
                    <div 
                      className="absolute bottom-[calc(100%+16px)] left-0 bg-[#18181b]/90 backdrop-blur-2xl border border-white/20 rounded-2xl w-48 animate-fade-in z-50 p-2 flex flex-col gap-1 max-h-64 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full"
                      style={{ boxShadow: `0 0 40px ${auraColor}` }}
                    >
                      {['EXAMS', 'NOTES', 'PLACEMENTS', 'GOSSIP', 'CLUBS', 'SPORTS', 'EVENTS', 'HOUSING', 'LOST', 'CANTEEN', 'ALUMNI', 'CONFESSIONS'].map(c => {
                        const isPremium = ['PLACEMENTS', 'ALUMNI', 'CONFESSIONS'].includes(c);
                        return (
                          <button
                            key={c}
                            onClick={() => {
                              if (isPremium && !isPremiumUser) {
                                setShowPremiumModal(true);
                                setShowCategorySelect(false);
                                return;
                              }
                              setComposeCategory(c);
                              setShowCategorySelect(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm flex items-center gap-3 transition-all ${isPremium ? 'text-amber-400 hover:bg-amber-500/10 font-medium' : 'text-white/90 hover:bg-white/10'
                              }`}
                          >
                            <span className="text-lg w-6 text-center">{c === 'EXAMS' ? '📝' : c === 'NOTES' ? '📚' : c === 'PLACEMENTS' ? '💼' : c === 'GOSSIP' ? '🤫' : c === 'CLUBS' ? '🎭' : c === 'SPORTS' ? '⚽' : c === 'EVENTS' ? '🎉' : c === 'HOUSING' ? '🏠' : c === 'LOST' ? '🔍' : c === 'CANTEEN' ? '🍕' : c === 'ALUMNI' ? '🎓' : c === 'CONFESSIONS' ? '🤐' : '📌'}</span>
                            {c}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  value={composeText}
                  onChange={(e) => setComposeText(e.target.value)}
                  placeholder="Transmit a signal..."
                  className="flex-1 bg-transparent border-none text-white px-4 outline-none placeholder:text-white/40 text-base"
                />

                {composeText.length > 0 && (
                  <button
                    onClick={() => {
                      if (composeText.trim()) {
                        // Actually post it locally to the live network!
                        const newPost = {
                          id: `local-post-${Date.now()}`,
                          content: composeText,
                          userAlias: orbitUser?.alias || "You",
                          categoryName: composeCategory || 'LOCAL',
                          upvotes: 0,
                          downvotes: 0,
                          commentsCount: 0,
                          distance: 0, // It's your post, so distance 0
                          createdAt: new Date().toISOString(),
                          lifespanHours: composeLifespan,
                          isPromoted: isPromoted
                        };
                        setLivePosts(prev => [newPost, ...prev]);

                        setComposeText('');
                        setComposeCategory(null);
                        setShowCategorySelect(false);
                        setIsPromoted(false);
                        setComposeLifespan(5);
                      }
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition-all flex-shrink-0 shadow-lg ${composeText.length > 0 ? 'bg-[#3b82f6] hover:bg-[#2563eb] shadow-blue-500/20' : 'bg-white/5 border border-white/10 text-white/40'}`}
                  >
                    <Send className="w-4 h-4 ml-0.5" />
                  </button>
                )}
              </div>

              {/* Expanded Area for Radius Selection */}
              {composeText.length > 0 && (
                <div className="flex flex-col gap-3 px-3 pt-3 pb-1 mt-1 border-t border-white/10 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/50 font-medium">Broadcast Radius:</span>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-white/40">100m</span>
                      <input
                        type="range"
                        min="100"
                        max="50000"
                        step="100"
                        value={composeRadius}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val > 10000 && !isPremiumUser) {
                            setShowPremiumModal(true);
                            setComposeRadius(10000);
                          } else {
                            setComposeRadius(val);
                          }
                        }}
                        className="w-24 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#3b82f6] hover:accent-[#2563eb] transition-all"
                      />
                      <span className={`text-xs font-bold w-14 text-right flex items-center justify-end gap-1 ${composeRadius > 10000 ? 'text-[#3b82f6]' : 'text-white/80'}`}>
                        {composeRadius >= 1000 ? `${(composeRadius / 1000).toFixed(1)}km` : `${composeRadius}m`}
                        {!isPremiumUser && <span className="text-[10px]">💎</span>}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/5 pt-2">
                    <span className="text-xs text-white/50 font-medium">Signal Lifespan:</span>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-white/40">1h</span>
                      <input
                        type="range"
                        min="1"
                        max="72"
                        step="1"
                        value={composeLifespan}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val > 5 && !isPremiumUser) {
                            setShowPremiumModal(true);
                            setComposeLifespan(5);
                          } else {
                            setComposeLifespan(val);
                          }
                        }}
                        className="w-24 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-pink-500 hover:accent-pink-400 transition-all"
                      />
                      <span className={`text-xs font-bold w-12 text-right flex items-center justify-end gap-1 ${composeLifespan > 5 ? 'text-pink-400' : 'text-white/80'}`}>
                        {composeLifespan}h {!isPremiumUser && <span className="text-[10px]">💎</span>}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/5 pt-2 pb-1">
                    <span className="text-xs text-white/50 font-medium">Boost Visibility:</span>
                    <button
                      onClick={() => {
                        if (!isPromoted) setShowPromoteModal(true);
                        else setIsPromoted(false);
                      }}
                      className={`text-xs font-bold px-4 py-1.5 rounded-full border transition-all flex items-center gap-1.5 ${isPromoted
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 border-transparent text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                        : 'bg-transparent border-purple-500/50 text-purple-400 hover:bg-purple-500/10'
                        }`}
                    >
                      🚀 {isPromoted ? 'Promoted' : 'Promote Post'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Premium Upgrade Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#18181b] border border-amber-500/30 rounded-3xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(245,158,11,0.15)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-600" />
            <button
              onClick={() => setShowPremiumModal(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center mt-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mb-6 border border-amber-500/20">
                <Sparkles className="w-8 h-8 text-amber-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Orbit <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Premium</span></h2>
              <p className="text-white/60 mb-8 leading-relaxed">
                Unlock the full potential of your local network. Reach further and access exclusive spaces.
              </p>

              <div className="w-full space-y-3 mb-8 text-left">
                <div className="flex items-center gap-3 text-white/80 text-sm bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="text-amber-500 text-lg">💼</div>
                  <span>Access to JOBS, TRAVEL, TRAFFIC, and more</span>
                </div>
                <div className="flex items-center gap-3 text-white/80 text-sm bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="text-[#3b82f6] text-lg">🌍</div>
                  <span>Expand your broadcast radius up to 50km</span>
                </div>
                <div className="flex items-center gap-3 text-white/80 text-sm bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="text-pink-500 text-lg">⏳</div>
                  <span>Extend signal lifespan up to 72 hours</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsPremiumUser(true);
                  setShowPremiumModal(false);
                }}
                className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 transition-all shadow-lg shadow-amber-500/25"
              >
                Upgrade Now
              </button>
              <p className="text-xs text-white/30 mt-4">For testing purposes, clicking upgrade is free.</p>
            </div>
          </div>
        </div>
      )}

      {/* Promote Post Modal */}
      {showPromoteModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#18181b] border border-purple-500/30 rounded-3xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(168,85,247,0.15)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-600" />
            <button
              onClick={() => setShowPromoteModal(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center mt-4">
              <div className="w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center mb-6 border border-purple-500/20 shadow-[0_0_30px_rgba(168,85,247,0.2)]">
                <span className="text-3xl">🚀</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Promote Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">Signal</span></h2>
              <p className="text-white/60 mb-8 leading-relaxed">
                Ensure your post is seen by everyone in the city. Promoted posts bypass all filters and radius limits, glowing bright for all to see.
              </p>

              <div className="w-full bg-white/5 rounded-xl p-5 mb-8 border border-white/5 flex items-center justify-between shadow-inner">
                <span className="text-white/80 font-medium">One-time global boost</span>
                <span className="text-2xl font-bold text-white">₹399</span>
              </div>

              <button
                onClick={() => {
                  setIsPromoted(true);
                  setShowPromoteModal(false);
                }}
                className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-400 hover:to-pink-500 transition-all shadow-lg shadow-purple-500/25"
              >
                Pay & Promote
              </button>
              <p className="text-xs text-white/30 mt-4">For testing purposes, clicking pay is free.</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-orbit-dark/80 backdrop-blur-sm z-20">
          <Loader2 className="w-12 h-12 animate-spin text-orbit-textMuted mb-4" />
          <p className="text-white font-medium animate-pulse">Scanning frequencies...</p>
        </div>
      )}

      {/* Empty State Overlay */}
      {!isLoading && posts?.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 text-orbit-textMuted">
          <div className="w-16 h-16 rounded-full bg-white/5 mx-auto flex items-center justify-center mb-4">
            <MapPin className="w-8 h-8" />
          </div>
          <p>It's quiet around here...</p>
          <p className="text-sm mt-1">Be the first to transmit.</p>
        </div>
      )}
    </div>
  );
}
