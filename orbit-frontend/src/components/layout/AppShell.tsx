import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, Compass, Plus, User } from 'lucide-react';

export default function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { id: 'feed', path: '/', icon: Home, label: 'Feed' },
    { id: 'discover', path: '/trending', icon: Compass, label: 'Discover' },
    { id: 'create', path: '/create', icon: Plus, label: 'Create', isSpecial: true },
    { id: 'profile', path: '/profile', icon: User, label: 'Profile' }
  ];

  return (
    <div className="bg-black min-h-[100dvh] flex justify-center">
      <div className="w-full max-w-sm h-[100dvh] bg-[#050505] relative flex flex-col overflow-hidden border-x border-white/5">
        
        {/* Top Header */}
        <header className="h-16 flex items-center justify-center px-4 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md z-20 absolute top-0 w-full pointer-events-none">
          <div className="text-xl font-bold tracking-widest text-white pointer-events-auto">ORBIT</div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto hide-scrollbar pt-16">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
