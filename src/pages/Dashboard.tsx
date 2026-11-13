import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, Target, TrendingUp } from "lucide-react";
import { getCurrentUser } from "@/lib/mockApi";
import { useCountUp } from "@/hooks/useCountUp";
import { useLanguage } from "@/contexts/LanguageContext";

export const Dashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('7');
  const [animate, setAnimate] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser({
      ...currentUser,
      name: "Siddharth",
      sport: "Long Jump"
    });
  }, []);

  useEffect(() => {
    setAnimate(false);
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, [selectedPeriod]);

  // Mock data for progress graph (same as Stats page)
  const progressData = [
    { date: 'Aug 30', value: 30 },
    { date: 'Aug 31', value: 45 },
    { date: 'Sep 1', value: 50 },
    { date: 'Sep 2', value: 65 },
    { date: 'Sep 3', value: 70 },
    { date: 'Sep 4', value: 55 },
    { date: 'Sep 5', value: 80 },
    { date: 'Sep 6', value: 90 },
    { date: 'Sep 7', value: 75 },
    { date: 'Sep 8', value: 60 },
    { date: 'Sep 9', value: 85 },
    { date: 'Sep 10', value: 95 },
    { date: 'Sep 11', value: 100 },
    { date: 'Sep 12', value: 80 },
    { date: 'Sep 13', value: 70 },
    { date: 'Sep 14', value: 60 },
    { date: 'Sep 15', value: 50 },
    { date: 'Sep 16', value: 40 },
    { date: 'Sep 17', value: 30 },
    { date: 'Sep 18', value: 20 },
    { date: 'Sep 19', value: 10 },
  ];

  const barMaxWidth = selectedPeriod === '21' ? 'max-w-[12px] sm:max-w-[16px]' : 'max-w-[16px] sm:max-w-[24px]';

  // Count up animations for top 3 stats
  const ranking = useCountUp(47, 1500);
  const dailyProgress = useCountUp(75, 1800);
  const improvementRate = useCountUp(12, 2000);

  if (!user) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-h1 font-semibold text-text-primary">Dashboard</h1>
      </div>

      {/* User Info Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="card-elevated p-4 text-center">
          <h3 className="text-sm font-medium text-text-muted mb-2">Name</h3>
          <p className="text-lg font-semibold text-text-primary">{user.name}</p>
        </Card>
        
        <Card className="card-elevated p-4 text-center">
          <h3 className="text-sm font-medium text-text-muted mb-2">Height</h3>
          <p className="text-lg font-semibold text-text-primary">{user.height || "175 cm"}</p>
        </Card>
        
        <Card className="card-elevated p-4 text-center">
          <h3 className="text-sm font-medium text-text-muted mb-2">Weight</h3>
          <p className="text-lg font-semibold text-text-primary">{user.weight || "70 kg"}</p>
        </Card>
        
        <Card className="card-elevated p-4 text-center">
          <h3 className="text-sm font-medium text-text-muted mb-2">Sport</h3>
          <p className="text-lg font-semibold text-text-primary">{user.sport || "Basketball"}</p>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Graph (Left) */}
        <div className="lg:col-span-2">
          <Card className="card-elevated p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-text-primary">Progress Chart</h3>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="14">Last 14 days</SelectItem>
                  <SelectItem value="21">Last 21 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="h-48 flex items-end justify-between bg-bg-soft rounded-lg overflow-hidden">
                {progressData.slice(-Number(selectedPeriod)).map((day, index) => {
                  const maxValue = Math.max(...progressData.slice(-Number(selectedPeriod)).map(d => d.value));
                  const targetHeight = (day.value / maxValue) * 100;

                  return (
                    <div key={day.date} className="flex-1 h-full flex justify-center items-end">
                      <div
                        className={`bg-primary rounded-t-md w-full ${barMaxWidth}`}
                        style={{ 
                          height: animate ? `${targetHeight}%` : '0%', 
                          transition: 'height 2s ease-in-out' 
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              {selectedPeriod === '7' && (
                <div className="flex justify-between text-xs text-text-muted px-2">
                  {progressData.slice(-Number(selectedPeriod)).map((day) => (
                    <span key={day.date} className="flex-1 text-center truncate">
                      {day.date}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Top 3 Stats (Right) */}
        <div className="space-y-4">
          <Card className="card-elevated p-4 text-center">
            <div className="space-y-3">
              <Trophy className="w-6 h-6 text-accent-saffron mx-auto" />
              <div>
                <p className="text-h2 font-semibold text-text-primary">#{ranking}</p>
                <p className="text-sm text-text-muted">Ranking</p>
                <span className="inline-block mt-1 text-xs font-medium text-accent-saffron bg-accent-saffron/10 px-2 py-1 rounded-full">
                  +3
                </span>
              </div>
            </div>
          </Card>

          <Card className="card-elevated p-4 text-center">
            <div className="space-y-3">
              <Target className="w-6 h-6 text-primary mx-auto" />
              <div>
                <p className="text-h2 font-semibold text-text-primary">{dailyProgress}%</p>
                <p className="text-sm text-text-muted">Daily Progress</p>
              </div>
            </div>
          </Card>

          <Card className="card-elevated p-4 text-center">
            <div className="space-y-3">
              <TrendingUp className="w-6 h-6 text-accent-emerald mx-auto" />
              <div>
                <p className="text-h2 font-semibold text-text-primary">+{improvementRate}%</p>
                <p className="text-sm text-text-muted">Improvement Rate</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};