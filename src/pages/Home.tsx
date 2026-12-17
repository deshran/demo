import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { CircularProgress } from "@/components/ui/circular-progress";
import { useCountUp } from "@/hooks/useCountUp";
import { 
  TrendingUp, 
  Target, 
  Trophy, 
  Play, 
  TestTube,
  ChevronRight,
  Award,
  Calendar
} from "lucide-react";
import { getCurrentUser } from "@/lib/mockApi";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

// Import badge images
import Consistency from "@/components/assets/badges/Consistency.png";
import ImprovementStreak from "@/components/assets/badges/Improvement_Streak.png";
import RisingStar from "@/components/assets/badges/Rising_Star.png";
import FirstJump from "@/components/assets/badges/first_jump.png";
import GoalCrusher from "@/components/assets/badges/goal_crusher.png";
import TechniqueNinja from "@/components/assets/badges/technique_ninja.png";

// Separate component to avoid hooks in loops
const KPICard = ({ kpi, Icon, rawValue, onClick }: { kpi: any, Icon: any, rawValue: number, onClick?: () => void }) => {
  const countUpValue = useCountUp(rawValue, 1500, 0, true);
  
  return (
    <Card className="glass-card p-4 btn-press cursor-pointer" onClick={onClick}>
      <div className="space-y-3 text-center">
        <Icon className="w-6 h-6 text-primary mx-auto" />
        <div>
          <p className="text-h2 font-semibold text-text-primary">
            {kpi.title === "Ranking" ? `#${countUpValue}` : 
             kpi.title === "Daily Progress" ? `${countUpValue}%` :
             `+${countUpValue}%`}
          </p>
          {kpi.trend && (
            <span className="inline-block mt-1 text-xs font-medium text-accent-saffron bg-accent-saffron/10 px-2 py-1 rounded-full">
              {kpi.trend}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
};

interface KPICard {
  title: string;
  value: string;
  subtitle: string;
  icon: any;
  trend?: string;
}

interface BadgeData {
  id: number;
  name: string;
  image: string;
  progress: number;
  total_required: number;
  description: string;
}

export const Home = () => {
  const [user, setUser] = useState<any>(null);
  const [selectedBadge, setSelectedBadge] = useState<BadgeData | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
  }, []);

  // Mock KPI data
  const kpiData: KPICard[] = [
    {
      title: "Ranking",
      value: "#47",
      subtitle: "Among athletes in Basketball",
      icon: Trophy,
      trend: "+3"
    },
    {
      title: "Daily Progress", 
      value: "75%",
      subtitle: "Workouts completed today",
      icon: Target
    },
    {
      title: "Improvement Rate",
      value: "+12%",
      subtitle: "Last 30 days performance",
      icon: TrendingUp,
      trend: "+12%"
    }
  ];

  // Mock badges data with images and descriptions
  const badges: BadgeData[] = [
    { 
      id: 1, 
      name: "First Jump", 
      image: FirstJump, 
      progress: 60, 
      total_required: 100,
      description: "Complete your first jump of the day."
    },
    { 
      id: 2, 
      name: "Consistency", 
      image: Consistency, 
      progress: 85, 
      total_required: 100,
      description: "Jump consistently across multiple days."
    },
    { 
      id: 3, 
      name: "Improvement Streak", 
      image: ImprovementStreak, 
      progress: 40, 
      total_required: 100,
      description: "Show measurable improvement in distance over time."
    },
    { 
      id: 4, 
      name: "Goal Crusher", 
      image: GoalCrusher, 
      progress: 70, 
      total_required: 100,
      description: "Achieve a personal or app-set jump target."
    },
    { 
      id: 5, 
      name: "Technique Ninja", 
      image: TechniqueNinja, 
      progress: 65, 
      total_required: 100,
      description: "Maintain proper posture and form consistently."
    },
    { 
      id: 6, 
      name: "Rising Star", 
      image: RisingStar, 
      progress: 80, 
      total_required: 100,
      description: "Early-stage achievements or showing potential with fast improvement."
    },
  ];

  const profileCompletionPercentage = user?.is_profile_completed ? 100 : 45;

  if (!user) {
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
    <div className="min-h-screen bg-background pb-20">
      <div className="mobile-container py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                {user.full_name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-small text-text-muted">Welcome,</p>
              <p className="text-body font-medium text-text-primary">
                Siddharth 👋
              </p>
            </div>
          </div>

          {/* Profile completion chip */}
          {!user.is_profile_completed && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/profile')}
              className="relative btn-press glass-card border-none"
            >
              <div className="flex items-center space-x-2">
                <CircularProgress 
                  value={profileCompletionPercentage} 
                  size={22}
                  strokeWidth={2.5}
                  showText={false}
                  animate={true}
                />
                <span className="text-small font-medium">Complete Profile</span>
              </div>
            </Button>
          )}
        </div>

        {/* Division 1 - KPI Strip - Centered */}
        <div className="flex justify-center">
          <div className="grid grid-cols-3 gap-3 w-full max-w-md">
            {kpiData.map((kpi, index) => {
              const Icon = kpi.icon;
              const rawValue = parseInt(kpi.value.replace(/[^0-9]/g, '')) || 0;
              
              const handleKpiClick = () => {
                if (kpi.title === "Ranking") {
                  navigate('/stats?tab=leaderboard');
                } else if (kpi.title === "Daily Progress") {
                  navigate('/stats?tab=overview');
                } else if (kpi.title === "Improvement Rate") {
                  navigate('/stats?tab=progress');
                }
              };
              
              return (
                <KPICard 
                  key={index} 
                  kpi={kpi} 
                  Icon={Icon} 
                  rawValue={rawValue}
                  onClick={handleKpiClick}
                />
              );
            })}
          </div>
        </div>

        {/* Division 2 - Start Training / Start Test */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Button 
              className="h-16 btn-press flex-col space-y-2 glass-card border-none gradient-primary"
              onClick={() => navigate('/video?mode=training')}
            >
              <Play className="w-6 h-6" />
              <span className="text-small font-medium">Start Training</span>
            </Button>
            
            <Button 
              variant="outline"
              className="h-16 btn-press flex-col space-y-2 glass-card border-accent-saffron/20 text-accent-saffron hover:bg-accent-saffron hover:text-white"
              onClick={() => navigate('/video?mode=test')}
            >
              <TestTube className="w-6 h-6" />
              <span className="text-small font-medium">Start Test</span>
            </Button>
          </div>
        </div>

        {/* Division 3 - Badges Carousel */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-h2 font-semibold text-text-primary">Achievements</h2>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-text-muted"
              onClick={() => navigate('/badges')}
            >
              View All
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <div className="flex space-x-3 overflow-x-auto pb-2">
            {badges.map((badge) => (
              <Card 
                key={badge.id} 
                className="glass-card p-4 min-w-[140px] btn-press cursor-pointer"
                onClick={() => setSelectedBadge(badge)}
              >
                <div className="text-center space-y-4">
                  {/* Badge image with circular progress around it */}
                  <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
                    <CircularProgress 
                      value={badge.progress} 
                      size={64}
                      strokeWidth={3}
                      showText={false}
                      animate={true}
                      className="absolute"
                    />
                    <img 
                      src={badge.image} 
                      alt={badge.name} 
                      className="w-10 h-10 relative z-10 object-contain"
                    />
                  </div>
                  
                  {/* Badge name below */}
                  <div>
                    <p className="text-small font-semibold text-text-primary">{badge.name}</p>
                    {badge.progress > 70 && (
                      <Badge variant="secondary" className="text-[10px] px-2 py-0.5 mt-1 bg-accent-yellow/10 text-accent-yellow">
                        Almost there!
                      </Badge>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Badge Description Modal */}
        <Dialog open={!!selectedBadge} onOpenChange={() => setSelectedBadge(null)}>
          <DialogContent className="glass-card">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <img 
                  src={selectedBadge?.image} 
                  alt={selectedBadge?.name} 
                  className="w-8 h-8 object-contain"
                />
                {selectedBadge?.name}
              </DialogTitle>
              <DialogDescription>
                {selectedBadge?.description}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              <Progress value={selectedBadge?.progress} animate={true} className="h-2" />
              <p className="text-small text-text-muted mt-2">
                Progress: {selectedBadge?.progress}/{selectedBadge?.total_required}
              </p>
            </div>
          </DialogContent>
        </Dialog>

        {/* Division 4 - Goal Progress Tracker */}
        <Card className="glass-card p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-body font-medium text-text-primary">
                Improve vertical jump by 5 cm
              </p>
              <p className="text-small text-text-muted">30 days remaining</p>
            </div>
            <Button variant="ghost" size="sm" className="text-primary">
              Edit Goal
            </Button>
          </div>

          <div className="flex items-center space-x-4">
            <CircularProgress 
              value={60} 
              size={64}
              strokeWidth={4}
              animate={true}
            />
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-small text-text-muted">Current: 28 cm</span>
                <span className="text-small text-text-muted">Target: 33 cm</span>
              </div>
              <Progress value={60} animate={true} className="h-2" />
              <p className="text-small text-primary font-medium">3 cm improved so far!</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};