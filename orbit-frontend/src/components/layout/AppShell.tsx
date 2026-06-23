import React from 'react';
import { Outlet } from 'react-router-dom';

export default function AppShell() {
  return (
    <div className="flex h-screen bg-orbit-dark text-white overflow-hidden">
      {/* Main Content Area */}
      <main className="flex-1 relative h-full flex flex-col min-w-0 z-10">
        <div className="flex-1 overflow-y-auto hide-scrollbar relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
