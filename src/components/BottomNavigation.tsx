import { useLanguage } from "@/contexts/LanguageContext";
import { Home, MessageCircle, Video, User, BarChart3 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export const BottomNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const navItems = [
    { 
      id: 'home', 
      label: t.navigation.home, 
      icon: Home, 
      path: '/' 
    },
    { 
      id: 'chatbot', 
      label: t.navigation.chatbot, 
      icon: MessageCircle, 
      path: '/chat' 
    },
    { 
      id: 'video', 
      label: t.navigation.video, 
      icon: Video, 
      path: '/video' 
    },
    { 
      id: 'profile', 
      label: t.navigation.profile, 
      icon: User, 
      path: '/profile' 
    },
    { 
      id: 'stats', 
      label: t.navigation.stats, 
      icon: BarChart3, 
      path: '/stats' 
    }
  ];

  return (
    <nav className="glass-nav fixed bottom-0 left-0 right-0 h-16 z-50 backdrop-blur-xl bg-white/10 border-t border-white/20">
      <div className="mobile-container h-full">
        <div className="flex items-center justify-around h-full">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={cn(
                  "relative flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-200",
                  "btn-press min-h-[44px] min-w-[44px]", // Touch target size
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-sm" 
                    : "text-text-muted hover:text-text-primary hover:bg-bg-soft"
                )}
              >
                <Icon className={cn(
                  "w-6 h-6 transition-transform duration-200",
                  isActive && "scale-110"
                )} />
                {isActive && (
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-accent-saffron rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};