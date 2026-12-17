import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CircularProgress } from "@/components/ui/circular-progress";
import { Trophy, Medal, Target, TrendingUp } from "lucide-react";
import { useCountUp } from "@/hooks/useCountUp";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Stats = () => {
  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get('tab') || 'progress';
  const [activeTab, setActiveTab] = useState(urlTab);

  useEffect(() => {
    if (urlTab) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  // Mock data for progress graph (unchanged)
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

  const [selectedPeriod, setSelectedPeriod] = useState('7');
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(false);
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, [selectedPeriod, activeTab]);

  const barMaxWidth = selectedPeriod === '21' ? 'max-w-[12px] sm:max-w-[16px]' : 'max-w-[16px] sm:max-w-[24px]';

  // Updated leaderboard data with user at rank 47
  const leaderboard = [
    { rank: 1, name: "Arjun", score: 2847, badge: "" },
    { rank: 2, name: "Deepika", score: 2634, badge: "" },
    { rank: 3, name: "Senthil", score: 2451, badge: "" },
    { rank: 4, name: "Madhavan", score: 2298, badge: "" },
    { rank: 47, name: "You", score: 2156, badge: "", isCurrentUser: true },
    { rank: 48, name: "Sugan", score: 2089, badge: "" },
    { rank: 49, name: "Abirami", score: 1967, badge: "" }
  ];

  // Count up animations, updated currentRank to 47
  const workoutsCompleted = useCountUp(47, 2000);
  const currentRank = useCountUp(47, 1500);
  const dailyProgress = useCountUp(12, 1800); // Updated to 12% as per input
  const weeklyGoal = useCountUp(85, 2200);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-xl border-b border-border z-10">
        <div className="px-6 py-4">
          <h1 className="text-h1 font-semibold text-text-primary">Stats</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="overview">Overview</TabsTrigger>
          </TabsList>

          {/* Progress Tab (unchanged) */}
          <TabsContent value="progress" className="space-y-4">
            <div className="flex justify-end mb-4">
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

            <Card className="card-elevated p-4">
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

            {/* Today's Goals */}
            <Card className="card-elevated p-6 space-y-4">
              <h3 className="text-lg font-semibold text-text-primary flex items-center">
                <Target className="w-5 h-5 mr-2 text-primary" />
                Today's Goals
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Sprint Training</span>
                    <span className="text-text-primary font-medium">8/10 reps</span>
                  </div>
                  <Progress value={80} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Endurance Run</span>
                    <span className="text-text-primary font-medium">25/30 min</span>
                  </div>
                  <Progress value={83} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Strength Training</span>
                    <span className="text-text-primary font-medium">3/4 sets</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-4">
            <div className="space-y-3">
              {leaderboard.map((user) => (
                <Card 
                  key={user.rank} 
                  className={`card-elevated p-4 ${user.isCurrentUser ? 'border-primary bg-primary/5' : ''}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        user.rank === 1 ? 'bg-yellow-500 text-white' :
                        user.rank === 2 ? 'bg-gray-400 text-white' :
                        user.rank === 3 ? 'bg-orange-600 text-white' :
                        'bg-bg-soft text-text-muted'
                      }`}>
                        {user.rank <= 3 ? user.badge : user.rank}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className={`font-medium ${user.isCurrentUser ? 'text-primary' : 'text-text-primary'}`}>
                            {user.name}
                          </span>
                          {user.isCurrentUser && <Badge variant="outline">You</Badge>}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-lg font-bold text-text-primary">
                        {user.score.toLocaleString()}
                      </div>
                      <div className="text-small text-text-muted">points</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="card-elevated p-4 text-center space-y-2">
                <div className="relative mx-auto w-16 h-16">
                  <CircularProgress 
                    value={dailyProgress} 
                    size={64}
                    strokeWidth={4}
                    showText={false}
                    className="text-primary"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Target className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-text-primary">
                  {dailyProgress}%
                </div>
                <div className="text-small text-text-muted">Daily Progress</div>
              </Card>

              <Card className="card-elevated p-4 text-center space-y-2">
                <div className="relative mx-auto w-16 h-16">
                  <CircularProgress 
                    value={weeklyGoal} 
                    size={64}
                    strokeWidth={4}
                    showText={false}
                    className="text-success"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-success" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-text-primary">
                  {weeklyGoal}%
                </div>
                <div className="text-small text-text-muted">Weekly Goal</div>
              </Card>

              <Card className="card-elevated p-4 text-center space-y-2">
                <div className="relative mx-auto w-16 h-16 bg-bg-soft rounded-full flex items-center justify-center">
                  <Trophy className="w-8 h-8 text-accent-saffron" />
                </div>
                <div className="text-2xl font-bold text-text-primary">
                  #{currentRank}
                </div>
                <div className="text-small text-text-muted">Current Rank</div>
              </Card>

              <Card className="card-elevated p-4 text-center space-y-2">
                <div className="relative mx-auto w-16 h-16 bg-bg-soft rounded-full flex items-center justify-center">
                  <Medal className="w-8 h-8 text-primary" />
                </div>
                <div className="text-2xl font-bold text-text-primary">
                  {workoutsCompleted}
                </div>
                <div className="text-small text-text-muted">Workouts Done</div>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card className="card-elevated p-6 space-y-4">
              <h3 className="text-lg font-semibold text-text-primary flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-success" />
                Recent Activity
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-bg-soft rounded-full flex items-center justify-center">
                    </div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">Morning Sprint</div>
                      <div className="text-xs text-text-muted">2 hours ago</div>
                    </div>
                  </div>
                  <Badge variant="outline">+120 pts</Badge>
                </div>
                
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-bg-soft rounded-full flex items-center justify-center">
                    </div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">Strength Session</div>
                      <div className="text-xs text-text-muted">Yesterday</div>
                    </div>
                  </div>
                  <Badge variant="outline">+95 pts</Badge>
                </div>
                
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-bg-soft rounded-full flex items-center justify-center">
                    </div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">Endurance Run</div>
                      <div className="text-xs text-text-muted">2 days ago</div>
                    </div>
                  </div>
                  <Badge variant="outline">+150 pts</Badge>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
