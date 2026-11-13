import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CircularProgress } from '@/components/ui/circular-progress';
import { ArrowLeft } from 'lucide-react';

// Badge images
import firstJumpImg from '@/components/assets/badges/first_jump.png';
import goalCrusherImg from '@/components/assets/badges/goal_crusher.png';
import techniqueNinjaImg from '@/components/assets/badges/technique_ninja.png';
import consistencyImg from '@/components/assets/badges/Consistency.png';
import improvementStreakImg from '@/components/assets/badges/Improvement_Streak.png';
import risingStarImg from '@/components/assets/badges/Rising_Star.png';

interface BadgeData {
  id: string;
  name: string;
  image: string;
  progress: number;
  total: number;
  description: string;
}

const Badges: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const badges: BadgeData[] = [
    {
      id: 'first_jump',
      name: t.home.badges.firstJump,
      image: firstJumpImg,
      progress: 100,
      total: 1,
      description: "Complete your first vertical jump test"
    },
    {
      id: 'goal_crusher',
      name: t.home.badges.goalCrusher,
      image: goalCrusherImg,
      progress: 75,
      total: 10,
      description: "Achieve 10 training goals"
    },
    {
      id: 'technique_ninja',
      name: t.home.badges.techniqueNinja,
      image: techniqueNinjaImg,
      progress: 60,
      total: 5,
      description: "Perfect your technique in 5 different exercises"
    },
    {
      id: 'consistency',
      name: t.home.badges.consistency,
      image: consistencyImg,
      progress: 40,
      total: 30,
      description: "Train for 30 consecutive days"
    },
    {
      id: 'improvement_streak',
      name: t.home.badges.improvementStreak,
      image: improvementStreakImg,
      progress: 85,
      total: 7,
      description: "Improve your performance 7 days in a row"
    },
    {
      id: 'rising_star',
      name: t.home.badges.risingStar,
      image: risingStarImg,
      progress: 30,
      total: 100,
      description: "Reach the top 100 on the leaderboard"
    }
  ];

  return (
    <div className="min-h-screen bg-background p-4 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="p-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-h1 font-bold text-text-primary">{t.stats.achievements}</h1>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 gap-4">
        {badges.map((badge) => (
          <Card 
            key={badge.id} 
            className="glass-card p-4 cursor-pointer hover:scale-105 transition-transform duration-200"
          >
            <div className="text-center space-y-4">
              {/* Badge image with circular progress around it */}
              <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
                <CircularProgress 
                  value={badge.progress} 
                  size={80}
                  strokeWidth={4}
                  showText={false}
                  animate={true}
                  className="absolute"
                />
                <img 
                  src={badge.image} 
                  alt={badge.name} 
                  className="w-12 h-12 relative z-10 object-contain"
                />
              </div>
              
              {/* Badge info */}
              <div className="space-y-2">
                <p className="text-base font-semibold text-text-primary">{badge.name}</p>
                <p className="text-small text-text-muted">{badge.description}</p>
                
                {/* Progress info */}
                <div className="flex items-center justify-between text-small">
                  <span className="text-text-muted">Progress</span>
                  <span className="text-text-primary font-medium">
                    {Math.round((badge.progress / 100) * badge.total)}/{badge.total}
                  </span>
                </div>
                
                {/* Status badge */}
                {badge.progress === 100 ? (
                  <Badge variant="default" className="text-[10px] px-2 py-0.5 bg-accent-green/10 text-accent-green">
                    Completed
                  </Badge>
                ) : badge.progress > 70 ? (
                  <Badge variant="secondary" className="text-[10px] px-2 py-0.5 bg-accent-yellow/10 text-accent-yellow">
                    Almost there!
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                    In Progress
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Badges;