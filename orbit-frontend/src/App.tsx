import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

import Login from '@/pages/Login';
import AppShell from '@/components/layout/AppShell';
import Feed from '@/pages/Feed';

import PostDetail from '@/pages/PostDetail';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { orbitUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-screen bg-orbit-dark flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (!orbitUser) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected App Routes */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Feed />} />
          <Route path="post/:id" element={<PostDetail />} />
          <Route path="trending" element={<div className="p-6">Trending (Coming Soon)</div>} />
          <Route path="notifications" element={<div className="p-6">Notifications (Coming Soon)</div>} />
          <Route path="profile" element={<div className="p-6">Profile (Coming Soon)</div>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
