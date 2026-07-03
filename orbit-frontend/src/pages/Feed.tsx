import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/api/client';
import { Loader2, MapPin, Search, SlidersHorizontal, Plus, Clock, Sparkles, X, MessageSquare, Send, Menu, User, ChevronRight } from 'lucide-react';
import SpaceEnvironment from '@/components/SpaceEnvironment';
import CreatePostModal from '@/components/CreatePostModal';
import { calculateDistance } from '@/utils/geo';
import { getRandomPost } from '@/utils/dummyData';
import { motion, AnimatePresence } from 'framer-motion';

export type AppMode = 'CITY' | 'CAMPUS' | 'APARTMENT';

export interface Hub {
  id: string;
  name: string;
  type: 'CAMPUS' | 'APARTMENT';
  lat: number;
  lng: number;
  radius: number; // in meters
}

const MOCK_HUBS: Hub[] = [
  { id: 'hub-1', name: 'IIT Bombay', type: 'CAMPUS', lat: 19.1334, lng: 72.9133, radius: 300 },
  { id: 'hub-2', name: 'IIT Tirupati', type: 'CAMPUS', lat: 13.6288, lng: 79.4192, radius: 300 },
  { id: 'hub-3', name: 'BITS Pilani', type: 'CAMPUS', lat: 28.3639, lng: 75.5868, radius: 300 },
  { id: 'hub-4', name: 'Hiranandani Estate', type: 'APARTMENT', lat: 19.2312, lng: 72.9813, radius: 200 },
  { id: 'hub-5', name: 'MyHome Bhooja', type: 'APARTMENT', lat: 17.4423, lng: 78.3758, radius: 200 },
  { id: 'hub-6', name: 'Prestige Shanti', type: 'APARTMENT', lat: 12.9863, lng: 77.7335, radius: 200 }
];

export default function Feed() {
  const { orbitUser } = useAuth();
  const navigate = useNavigate();

  // MOCK: Replace with real browser geolocation
  const [userLocation, setUserLocation] = useState({ lat: 19.0760, lng: 72.8777 }); // Default Mumbai
  const [spoofHubId, setSpoofHubId] = useState<string | null>(null);

  // Modes State
  const [appMode, setAppMode] = useState<AppMode>('CITY');
  const [activeHub, setActiveHub] = useState<Hub | null>(null);
  const [showHubSelector, setShowHubSelector] = useState<{ show: boolean, type: 'CAMPUS' | 'APARTMENT' }>({ show: false, type: 'CAMPUS' });
  const [hubError, setHubError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Interactive radius state (default 9km)
  const [radius, setRadius] = useState(9000);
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
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts', 'nearby', userLocation.lat, userLocation.lng, radius],
    queryFn: async () => {
      const res = await apiClient.get('/posts/nearby', {
        params: { lat: userLocation.lat, lng: userLocation.lng, radius, page: 0, size: 30 }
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

  useEffect(() => {
    if (spoofHubId) {
      const hub = MOCK_HUBS.find(h => h.id === spoofHubId);
      if (hub) {
        setUserLocation({ lat: hub.lat, lng: hub.lng });
      }
    } else {
      setUserLocation({ lat: 19.0760, lng: 72.8777 }); // Default Mumbai center
    }
  }, [spoofHubId]);

  const getCityName = () => {
    if (spoofHubId === 'hub-2') return 'Tirupati';
    if (spoofHubId === 'hub-3') return 'Pilani';
    if (spoofHubId === 'hub-5') return 'Hyderabad';
    if (spoofHubId === 'hub-6') return 'Bangalore';
    return 'Mumbai';
  };

  const currentCategories = appMode === 'CAMPUS' ? ['EXAMS', 'NOTES', 'PLACEMENTS', 'GOSSIP', 'CLUBS', 'SPORTS', 'EVENTS', 'HOUSING', 'LOST', 'CANTEEN', 'ALUMNI', 'CONFESSIONS'] :
    appMode === 'APARTMENT' ? ['MAINTENANCE', 'EVENTS', 'SELL', 'PARKING', 'SECURITY', 'MAID'] :
      ['LOCAL', 'FOOD', 'TECH', 'SOCIAL', 'HEALTH', 'GAMES', 'HELP', 'LIFE UPDATE', 'OTHERS', 'DATE', 'PARTY', 'TRAFFIC', 'LOST', 'TRAVEL', 'JOBS'];

  const premiumCategories = appMode === 'CAMPUS' ? ['PLACEMENTS', 'ALUMNI', 'CONFESSIONS'] :
    appMode === 'APARTMENT' ? ['SELL', 'MAID'] :
      ['DATE', 'PARTY', 'TRAFFIC', 'LOST', 'TRAVEL', 'JOBS'];

  const getEmoji = (c: string) => {
    const map: Record<string, string> = {
      'EXAMS': '📝', 'NOTES': '📚', 'PLACEMENTS': '💼', 'GOSSIP': '🤫', 'CLUBS': '🎭', 'SPORTS': '⚽', 'EVENTS': '🎉', 'HOUSING': '🏠', 'LOST': '🔍', 'CANTEEN': '🍕', 'ALUMNI': '🎓', 'CONFESSIONS': '🤐',
      'LOCAL': '📍', 'FOOD': '🍔', 'TECH': '💻', 'SOCIAL': '🤝', 'HEALTH': '🏥', 'GAMES': '🎯', 'HELP': '🆘', 'LIFE UPDATE': '💭', 'OTHERS': '✨', 'DATE': '❤️', 'PARTY': '🍻', 'TRAFFIC': '🚗', 'TRAVEL': '✈️', 'JOBS': '🏢',
      'MAINTENANCE': '🔧', 'SELL': '🏷️', 'PARKING': '🅿️', 'SECURITY': '🛡️', 'MAID': '🧹'
    };
    return map[c] || '📌';
  };

  // Simulate Live Updates
  useEffect(() => {
    if (!isLiveUpdatesOn) return;

    const LIVE_PHRASES = appMode === 'CAMPUS' ? [
      "Prof. Sharma is taking attendance today, run!",
      "Anyone have the CS101 notes from yesterday?",
      "Free pizza at the CS club meeting in room 302.",
      "Are the library study rooms open 24/7 during finals?",
      "Need a plus one for Mood Indigo!",
    ] : appMode === 'APARTMENT' ? [
      "Water is out in B wing again!",
      "Anyone want to buy a slightly used treadmill?",
      "Can someone tell the neighbors on the 4th floor to turn down the bass?",
      "Society meeting this Sunday at the clubhouse.",
      "Has the maid arrived for anyone in A wing yet?"
    ] : [
      "Huge traffic jam on Main St, avoid if possible.",
      "Best street food near the station?",
      "Lost dog spotted near Central Park.",
      "Any good clubs open tonight?",
      "Looking for a tennis partner this weekend."
    ];

    const interval = setInterval(() => {
      const categories = appMode === 'CAMPUS' ? ['EXAMS', 'GOSSIP', 'CANTEEN', 'NOTES', 'PLACEMENTS'] :
        appMode === 'APARTMENT' ? ['MAINTENANCE', 'SECURITY', 'SELL', 'EVENTS', 'MAID'] :
          ['TRAFFIC', 'FOOD', 'LOST', 'PARTY', 'SPORTS', 'LIFE UPDATE'];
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
  }, [isLiveUpdatesOn, radius, appMode]);

  // Seed dummy posts for visual testing
  useEffect(() => {
    const seedPosts: any[] = [];
    currentCategories.forEach(cat => {
      for (let i = 0; i < 10; i++) {
        const dist = Math.random() * radius;
        seedPosts.push({
          id: `seed-${cat}-${i}-${Date.now()}`,
          content: getRandomPost(cat),
          userAlias: `Astronaut_${Math.floor(Math.random() * 9999)}`,
          categoryName: cat,
          upvotes: Math.floor(Math.random() * 100),
          downvotes: Math.floor(Math.random() * 10),
          commentsCount: Math.floor(Math.random() * 20),
          distance: dist,
          createdAt: new Date(Date.now() - Math.random() * 3600000 * 5).toISOString(), // Past 5 hours
          lifespanHours: 24,
          isPromoted: Math.random() > 0.9 // 10% chance to be boosted
        });
      }
    });
    setLivePosts(seedPosts); // Replace live posts on mode change
  }, [appMode, radius]); // Re-seed if mode or radius changes significantly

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
      const isPremiumPost = premiumCategories.includes(p.categoryName);
      if (isPremiumPost && !isPremiumUser) return false;

      const matchesCategory = !selectedCategory || p.categoryName === selectedCategory;
      const matchesSearch = !searchQuery || p.content.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch && p.distance <= radius;
    });
  }, [posts, livePosts, radius, selectedCategory, searchQuery, isPremiumUser, premiumCategories]);

  const getCategoryAura = () => {
    if (!selectedCategory) return 'transparent';
    if (['MAINTENANCE', 'HELP', 'EXAMS'].includes(selectedCategory)) return 'rgba(239, 68, 68, 0.15)'; // Red
    if (['NOTES', 'ALUMNI', 'TECH', 'TRAVEL'].includes(selectedCategory)) return 'rgba(59, 130, 246, 0.15)'; // Blue
    if (['PLACEMENTS', 'HEALTH'].includes(selectedCategory)) return 'rgba(16, 185, 129, 0.15)'; // Emerald
    if (['GOSSIP', 'DATE'].includes(selectedCategory)) return 'rgba(236, 72, 153, 0.15)'; // Pink
    if (['CLUBS', 'PARTY'].includes(selectedCategory)) return 'rgba(168, 85, 247, 0.15)'; // Purple
    if (['SPORTS', 'GAMES'].includes(selectedCategory)) return 'rgba(6, 182, 212, 0.15)'; // Cyan
    if (['EVENTS', 'CANTEEN', 'SELL', 'FOOD'].includes(selectedCategory)) return 'rgba(251, 191, 36, 0.15)'; // Amber
    if (['HOUSING', 'TRAFFIC', 'LOCAL'].includes(selectedCategory)) return 'rgba(234, 88, 12, 0.15)'; // Orange
    if (['CONFESSIONS', 'SECURITY', 'MAID', 'PARKING'].includes(selectedCategory)) return 'rgba(156, 163, 175, 0.15)'; // Gray
    return 'rgba(255, 255, 255, 0.05)'; // Default White
  };
  const auraColor = getCategoryAura();

  return (
    <div
      className="relative w-full h-full bg-orbit-dark overflow-hidden font-sans flex"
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
              appMode={appMode}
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
        <div className="absolute inset-0 pointer-events-none z-[2000] flex flex-col justify-between p-4">

          {/* Top Section Container */}
          <div className="w-full flex items-start gap-3 pointer-events-none z-40 relative">

            {/* Hamburger Menu Button */}
            <div className="pointer-events-auto shrink-0">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="w-10 h-10 bg-[#18181b]/80 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors shadow-xl"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            {/* Search & Categories */}
            <div className="flex flex-col flex-1 pointer-events-auto gap-3 z-40">
              <div className="flex items-center justify-end gap-3 w-full">
                <div
                  className="relative w-full transition-all duration-500 group"
                  style={{ filter: `drop-shadow(0 0 20px ${auraColor})` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-md opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4 group-focus-within:text-blue-400 transition-colors z-10" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Orbit..."
                    className="peer relative z-0 w-full bg-[#18181b]/90 backdrop-blur-xl border border-white/10 text-white rounded-full py-3 pl-11 pr-4 outline-none focus:border-blue-500/50 transition-all placeholder:text-transparent focus:placeholder:text-white/30 shadow-[0_8px_30px_rgb(0,0,0,0.5)] text-sm font-medium focus:bg-black/80"
                  />
                  {/* Inline Location Pill */}
                  <div className={`absolute left-10 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none transition-opacity duration-200 peer-focus:opacity-0 z-10 ${searchQuery ? 'opacity-0' : 'opacity-100'}`}>
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
                    <span className="text-xs font-bold text-white/70 whitespace-nowrap">
                      {appMode === 'CITY' ? 'Live From' : appMode}
                      <span className="text-white ml-1">{activeHub ? activeHub.name : 'Mumbai'}</span>
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`w-11 h-11 rounded-full backdrop-blur-xl border flex items-center justify-center transition-all flex-shrink-0 shadow-[0_8px_30px_rgb(0,0,0,0.5)] ${showFilters ? 'bg-white text-black border-white hover:bg-white/90 scale-105' : 'bg-[#18181b]/90 text-white/60 border-white/10 hover:text-white hover:bg-white/10 hover:border-white/30'}`}
                >
                  <SlidersHorizontal className="w-5 h-5" />
                </button>
              </div>

              {/* Category Filters */}
              {showFilters && (
                <div className="flex items-center justify-end gap-2 w-full flex-wrap animate-fade-in max-h-40 overflow-y-auto custom-scrollbar">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all shadow-lg ${!selectedCategory ? 'bg-white text-black' : 'bg-[#18181b]/80 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white'}`}
                  >
                    All
                  </button>
                  {currentCategories.map(cat => {
                    const isPremium = premiumCategories.includes(cat);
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
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg ${selectedCategory === cat
                          ? (isPremium ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-transparent' : 'bg-white text-black')
                          : (isPremium ? 'bg-[#18181b]/80 text-amber-500/80 border border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-400' : 'bg-[#18181b]/80 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white')
                          }`}
                      >
                        <span>{getEmoji(cat)}</span>
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar Elements */}
          <div className="absolute bottom-6 left-0 right-0 pointer-events-none flex items-center justify-center z-40 px-2 sm:px-4">
            {/* Horizontal Container for All Bottom Elements */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 pointer-events-auto w-full max-w-full overflow-x-auto hide-scrollbar">
              {/* Location Pill Removed (moved to search bar) */}

              {/* Radius Pill */}
              <div className="flex items-center gap-2 sm:gap-3 bg-[#121214]/90 backdrop-blur-xl px-3 sm:px-4 py-2 sm:py-2.5 rounded-full border border-white/5 shadow-2xl shrink-0 flex-1 min-w-[150px] max-w-[280px]">
                <span className="text-[10px] sm:text-xs font-bold text-[#3b82f6] whitespace-nowrap w-[35px] sm:w-[45px] text-right shrink-0">
                  {radius >= 1000 ? `${(radius / 1000).toFixed(1)}km` : `${radius}m`}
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
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
                />
                <span className="text-[10px] sm:text-xs font-bold text-white/50 whitespace-nowrap flex items-center gap-1 w-[40px] sm:w-[50px] shrink-0">
                  50km
                  <Sparkles className="w-3 h-3 text-[#3b82f6]/80" />
                </span>
              </div>
            </div>
          </div>

          {/* Floating Action Button (FAB) */}
          <div className="absolute right-4 bottom-24 z-50 pointer-events-auto">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-black shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-6 h-6" strokeWidth={3} />
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar Overlay & Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[2010] pointer-events-auto"
            />

            {/* Sidebar Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 left-0 w-[280px] h-full bg-[#050505] border-r border-white/10 z-[2020] pointer-events-auto flex flex-col p-6 overflow-y-auto hide-scrollbar shadow-2xl"
            >
              <div className="flex items-center justify-end mb-8">
                <button onClick={() => setIsSidebarOpen(false)} className="text-white/50 hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Profile Section */}
              <div
                onClick={() => {
                  setIsSidebarOpen(false);
                  navigate('/profile');
                }}
                className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-3 mb-8 cursor-pointer hover:bg-white/10 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-inner">
                  {orbitUser?.alias?.charAt(0).toUpperCase() || <User className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white">{orbitUser?.alias || 'Guest'}</div>
                  <div className="text-[10px] text-[#3b82f6] font-bold tracking-widest uppercase">View Profile</div>
                </div>
                <ChevronRight className="w-4 h-4 text-white/30" />
              </div>

              {/* Mode Switcher */}
              <div className="mb-8">
                <div className="text-xs text-white/50 font-bold uppercase tracking-wider mb-3">Environment Mode</div>
                <div className="flex flex-col gap-2">
                  {(['CITY', 'CAMPUS', 'APARTMENT'] as AppMode[]).map(mode => (
                    <button
                      key={mode}
                      onClick={() => {
                        if (mode === 'CITY') {
                          setAppMode('CITY');
                          setActiveHub(null);
                        } else {
                          setShowHubSelector({ show: true, type: mode });
                        }
                      }}
                      className={`px-4 py-3 rounded-xl text-xs font-bold transition-all text-left ${appMode === mode ? 'bg-white text-black shadow-lg' : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white/70'}`}
                    >
                      {mode} MODE
                    </button>
                  ))}
                </div>
              </div>

              {/* Feed Settings */}
              <div className="mb-8">
                <div className="text-xs text-white/50 font-bold uppercase tracking-wider mb-3">Feed Settings</div>
                <div
                  onClick={() => setIsLiveUpdatesOn(!isLiveUpdatesOn)}
                  className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors"
                >
                  <div className="font-bold text-sm text-white">Live Updates</div>
                  <div className={`w-10 h-6 rounded-full relative transition-colors ${isLiveUpdatesOn ? 'bg-[#3b82f6]' : 'bg-[#27272a] border border-white/10'}`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${isLiveUpdatesOn ? 'bg-white left-5' : 'bg-white/40 left-1'}`} />
                  </div>
                </div>
              </div>

              {/* Dev Tools / Spoof Location */}
              <div className="mt-auto">
                <div className="bg-[#18181b] border border-red-500/30 p-4 rounded-2xl flex flex-col gap-3">
                  <div className="text-xs text-red-400 font-bold uppercase tracking-wider flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Dev Tools</span>
                    {spoofHubId !== null && (
                      <button onClick={() => {
                        setSpoofHubId(null);
                        setAppMode('CITY');
                        setActiveHub(null);
                      }} className="text-white/40 hover:text-white transition-colors bg-white/5 px-2 py-1 rounded-md text-[10px]">Reset</button>
                    )}
                  </div>

                  <div className="flex flex-col gap-4 mt-2">
                    {/* Campus Options */}
                    <div className="flex flex-col gap-2">
                      <div className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Campus</div>
                      <div className="flex flex-col gap-2">
                        {MOCK_HUBS.filter(h => h.type === 'CAMPUS').map(hub => (
                          <button
                            key={hub.id}
                            onClick={() => {
                              setSpoofHubId(hub.id);
                              setAppMode(hub.type);
                              setActiveHub(hub);
                            }}
                            className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left ${spoofHubId === hub.id ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'border border-red-500/20 text-red-400/80 hover:bg-red-500/10 hover:text-red-300'}`}
                          >
                            {hub.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Apartment Options */}
                    <div className="flex flex-col gap-2">
                      <div className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Apartment</div>
                      <div className="flex flex-col gap-2">
                        {MOCK_HUBS.filter(h => h.type === 'APARTMENT').map(hub => (
                          <button
                            key={hub.id}
                            onClick={() => {
                              setSpoofHubId(hub.id);
                              setAppMode(hub.type);
                              setActiveHub(hub);
                            }}
                            className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left ${spoofHubId === hub.id ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'border border-red-500/20 text-red-400/80 hover:bg-red-500/10 hover:text-red-300'}`}
                          >
                            {hub.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modals... */}
      {showPremiumModal && (
        <div className="absolute inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#18181b] border border-amber-500/30 rounded-3xl p-6 w-full shadow-[0_0_50px_rgba(245,158,11,0.15)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-600" />
            <button onClick={() => setShowPremiumModal(false)} className="absolute top-4 right-4 text-white/40 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="flex flex-col items-center text-center mt-2">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mb-4 border border-amber-500/20">
                <Sparkles className="w-6 h-6 text-amber-500" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Orbit <span className="text-amber-500">Premium</span></h2>
              <p className="text-white/60 mb-6 text-xs">Unlock global reach and exclusive categories.</p>
              <button
                onClick={() => { setIsPremiumUser(true); setShowPremiumModal(false); }}
                className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 shadow-lg shadow-amber-500/25"
              >
                Upgrade (Free for Dev)
              </button>
            </div>
          </div>
        </div>
      )}

      {showHubSelector.show && (
        <div className="absolute inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#18181b] border border-white/20 rounded-3xl p-6 w-full shadow-2xl relative">
            <button onClick={() => setShowHubSelector({ show: false, type: 'CAMPUS' })} className="absolute top-4 right-4 text-white/40 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-4">Select Hub</h2>
            {hubError && <div className="text-red-400 text-xs mb-4">{hubError}</div>}
            <div className="flex flex-col gap-2">
              {MOCK_HUBS.filter(h => h.type === showHubSelector.type).map(hub => {
                const dist = calculateDistance(userLocation.lat, userLocation.lng, hub.lat, hub.lng);
                return (
                  <button
                    key={hub.id}
                    onClick={() => {
                      if (dist <= hub.radius) {
                        setActiveHub(hub); setAppMode(hub.type); setShowHubSelector({ show: false, type: 'CAMPUS' }); setHubError('');
                      } else {
                        setHubError(`Move ${Math.round(dist - hub.radius)}m closer.`);
                      }
                    }}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 text-left hover:bg-white/10"
                  >
                    <div className="font-bold text-white text-sm">{hub.name}</div>
                    <div className="text-[10px] text-white/50">Distance: {dist < 1000 ? `${dist.toFixed(0)}m` : `${(dist / 1000).toFixed(1)}km`}</div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-orbit-dark/80 backdrop-blur-sm z-20">
          <Loader2 className="w-8 h-8 animate-spin text-white mb-4" />
        </div>
      )}

      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        isPremiumUser={isPremiumUser}
        onPremiumRequest={() => setShowPremiumModal(true)}
        categories={currentCategories}
        onLaunch={(data) => {
          const newPost = {
            id: `local-post-${Date.now()}`,
            content: data.content,
            userAlias: orbitUser?.alias || "You",
            categoryName: data.category || 'LOCAL',
            upvotes: 0,
            downvotes: 0,
            commentsCount: 0,
            distance: 0,
            createdAt: new Date().toISOString(),
            lifespanHours: data.expiryHours,
            isPromoted: data.isBoosted
          };
          setLivePosts(prev => [newPost, ...prev]);
          setIsCreateModalOpen(false);
        }}
      />
    </div>
  );
}
