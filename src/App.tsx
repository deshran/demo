import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { isAuthenticated } from "@/lib/mockApi";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Onboarding } from "@/components/Onboarding";

// Pages
import { Home } from "@/pages/Home";
import { Chat } from "@/pages/Chat";
import { Video } from "@/pages/Video";
import { Profile } from "@/pages/Profile";
import { Login } from "@/pages/auth/Login";
import { Register } from "@/pages/auth/Register";
import { Landing } from "@/pages/auth/Landing";
import { Stats } from "@/pages/Stats";
import { Dashboard } from "@/pages/Dashboard";
import Badges from "./pages/Badges";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isAuthChecked, setIsAuthChecked] = useState(false);

  useEffect(() => {
    setIsAuthChecked(true);
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('has_seen_onboarding', 'true');
    setShowOnboarding(false);
  };

  if (!isAuthChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <HashRouter>
          <Routes>
            {/* Landing page for non-authenticated users */}
            <Route path="/landing" element={<Landing />} />
            
            {/* Auth routes */}
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<Register />} />
            
            {/* Onboarding route */}
            <Route path="/onboarding" element={<Onboarding onComplete={handleOnboardingComplete} />} />
            
            {/* Protected routes */}
            <Route path="/" element={
              isAuthenticated() ? (
                <div className="relative">
                  <Home />
                  <BottomNavigation />
                </div>
              ) : (
                <Navigate to="/landing" replace />
              )
            } />
            
            <Route path="/chat" element={
              isAuthenticated() ? (
                <div className="relative">
                  <Chat />
                  <BottomNavigation />
                </div>
              ) : (
                <Navigate to="/landing" replace />
              )
            } />
            
            <Route path="/video" element={
              isAuthenticated() ? (
                <div className="relative">
                  <Video />
                  <BottomNavigation />
                </div>
              ) : (
                <Navigate to="/landing" replace />
              )
            } />
            
            <Route path="/profile" element={
              isAuthenticated() ? (
                <div className="relative">
                  <Profile />
                  <BottomNavigation />
                </div>
              ) : (
                <Navigate to="/landing" replace />
              )
            } />
            
            <Route path="/stats" element={
              isAuthenticated() ? (
                <div className="relative">
                  <Stats />
                  <BottomNavigation />
                </div>
              ) : (
                <Navigate to="/landing" replace />
              )
            } />
            
            <Route path="/badges" element={
              isAuthenticated() ? (
                <div className="relative">
                  <Badges />
                  <BottomNavigation />
                </div>
              ) : (
                <Navigate to="/landing" replace />
              )
            } />
            
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </HashRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
