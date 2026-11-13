import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Video as VideoIcon,
  Camera,
  Upload,
  Play,
  Award,
  Clock,
  Target,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Wifi,
  WifiOff,
  Filter
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { uploadVideo } from "@/lib/mockApi";

interface Exercise {
  id: number;
  name: string;
  description: string;
  best_score: string | null;
  last_tested: string | null;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

interface VideoAnalysisResult {
  coaching_tips: string[];
}

const mockExercises: Exercise[] = [
  {
    id: 1,
    name: "Long Jump",
    description: "Measure your maximum Horizontal leap height",
    best_score: "72 cm",
    last_tested: "2025-07-01",
    category: "Mobility",
    difficulty: "Intermediate"
  },
  {
    id: 2,
    name: "Shot Put",
    description: "Shot put thrown measurement",
    best_score: "2.8 m",
    last_tested: "2025-07-28",
    category: "Power",
    difficulty: "Intermediate"
  },
  {
    id: 3,
    name: "Vertical Jump",
    description: "Measure your maximum vertical leap height",
    best_score: "34 cm",
    last_tested: "2025-08-01",
    category: "Power",
    difficulty: "Beginner"
  },
  {
    id: 4,
    name: "Balance Test",
    description: "Single-leg stability assessment",
    best_score: "45 sec",
    last_tested: "2025-07-25",
    category: "Stability",
    difficulty: "Beginner"
  },
  {
    id: 5,
    name: "Flexibility Test",
    description: "Range of motion evaluation",
    best_score: null,
    last_tested: null,
    category: "Mobility",
    difficulty: "Beginner"
  },
  {
    id: 6,
    name: "Reaction Time",
    description: "Response speed to visual cues",
    best_score: "0.18 sec",
    last_tested: "2025-07-30",
    category: "Reflexes",
    difficulty: "Intermediate"
  }
];

export const Video = () => {
  const [searchParams] = useSearchParams();
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<string[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const mode = searchParams.get('mode') || 'training';

  const filteredExercises = difficultyFilter === 'All'
    ? mockExercises
    : mockExercises.filter(exercise => exercise.difficulty === difficultyFilter);

  const handleExerciseSelect = (exercise: Exercise) => {
    setSelectedExercise(exercise);
  };

  const handleRecordVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: true
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setIsRecording(true);

      let time = 0;
      const timer = setInterval(() => {
        time += 1;
        setRecordingTime(time);

        if (time >= 90) {
          handleStopRecording();
          clearInterval(timer);
        }
      }, 1000);

    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    setRecordingTime(0);

    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }

    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);

      if (!isOnline) {
        setUploadQueue(prev => [...prev, `${selectedExercise?.name} - ${new Date().toLocaleString()}`]);
      }
    }, 3000);
  };

  const handleUploadFile = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    console.log('Upload button clicked'); // Debug log
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
      console.log('File input click triggered'); // Debug log
    } else {
      console.error('File input ref is not attached');
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File select triggered'); // Debug log
    const files = event.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      console.log('File selected:', file.name); // Debug log
      setSelectedFile(file);

      setIsProcessing(true);

      try {
        const response = await uploadVideo(file);

        if (response.success && response.data) {
          console.log('API response received:', response.data); // Debug log
          setAnalysisResult({ coaching_tips: response.data.coaching_tips });

          if (!isOnline) {
            setUploadQueue(prev => [...prev, file.name]);
          }
        } else {
          console.error('Upload failed:', response.error);
          alert('Failed to upload video: ' + (response.error || 'Unknown error'));
        }
      } catch (error) {
        console.error('Error processing file:', error);
        alert('Error processing file: ' + (error instanceof Error ? error.message : 'Unknown error'));
      } finally {
        setIsProcessing(false);
      }
    } else {
      console.log('No file selected'); // Debug log
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-success/10 text-success border-success/20';
      case 'Intermediate': return 'bg-accent-yellow/10 text-accent-yellow border-accent-yellow/20';
      case 'Advanced': return 'bg-accent-saffron/10 text-accent-saffron border-accent-saffron/20';
      default: return 'bg-muted/10 text-text-muted border-border';
    }
  };

  // Analysis Results View
  if (analysisResult && selectedExercise) {
    return (
      <div className="min-h-screen bg-background flex flex-col pb-20">
        <div className="mobile-container py-6 space-y-6">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => {
                setAnalysisResult(null);
                setSelectedFile(null);
              }}
              className="p-2"
            >
              ← Back
            </Button>
            <Badge className={getDifficultyColor(selectedExercise.difficulty)}>
              {selectedExercise.difficulty}
            </Badge>
          </div>

          <Card className="glass-card p-6 space-y-4">
            <div className="text-center space-y-3">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-h1 font-semibold text-text-primary">
                {selectedExercise.name} Results
              </h1>
              <p className="text-body text-text-muted">
                Coaching Tips
              </p>
            </div>

            <div className="space-y-3">
              {analysisResult.coaching_tips.map((tip, index) => (
                <div
                  key={index}
                  className="glass-card bg-bg-soft/50 rounded-lg p-4 flex items-start space-x-3"
                >
                  <CheckCircle className="w-4 h-4 text-success mt-1" />
                  <p className="text-small text-text-primary">{tip}</p>
                </div>
              ))}
            </div>

            <Button
              className="w-full h-12 btn-press gradient-primary"
              onClick={() => {
                setAnalysisResult(null);
                setSelectedFile(null);
                setSelectedExercise(null);
              }}
            >
              Back to Exercises
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  // Recording/Processing View
  if (selectedExercise && (isRecording || isProcessing)) {
    return (
      <div className="min-h-screen bg-background flex flex-col pb-20">
        <div className="mobile-container py-6 flex-1">
          <div className="text-center space-y-6">
            <h1 className="text-h1 font-semibold text-text-primary">
              {selectedExercise.name}
            </h1>

            {isRecording && (
              <>
                <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                  />

                  <div className="absolute top-4 left-4 flex items-center space-x-2 bg-red-500 text-white px-3 py-1 rounded-full">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span className="text-small font-medium">REC {formatTime(recordingTime)}</span>
                  </div>

                  {mode === 'test' && (
                    <div className="absolute bottom-4 left-4 right-4 bg-black/50 text-white p-3 rounded-lg">
                      <p className="text-small">
                        Stand 2m from camera. Show your whole body. Get ready to jump!
                      </p>
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleStopRecording}
                  className="w-full h-12 bg-red-500 hover:bg-red-600 text-white btn-press"
                  size="lg"
                >
                  Stop Recording
                </Button>
              </>
            )}

            {isProcessing && (
              <>
                <div className="aspect-video bg-bg-soft rounded-lg flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-body font-medium text-text-primary">
                      Analyzing your video...
                    </p>
                    <p className="text-small text-text-muted">
                      This may take a minute
                    </p>
                  </div>
                </div>

                <Progress value={75} className="w-full" />

                {!isOnline && (
                  <div className="bg-accent-yellow/10 border border-accent-yellow/20 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <WifiOff className="w-4 h-4 text-accent-yellow" />
                      <p className="text-small text-accent-yellow">
                        Video saved offline - will upload when online
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Exercise Selection View
  if (selectedExercise) {
    return (
      <div className="min-h-screen bg-background flex flex-col pb-20">
        <div className="mobile-container py-6 space-y-6">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setSelectedExercise(null)}
              className="p-2"
            >
              ← Back
            </Button>
            <Badge className={getDifficultyColor(selectedExercise.difficulty)}>
              {selectedExercise.difficulty}
            </Badge>
          </div>

          <Card className="glass-card p-6 space-y-4">
            <div className="text-center space-y-3">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-h1 font-semibold text-text-primary">
                {selectedExercise.name}
              </h1>
              <p className="text-body text-text-muted">
                {selectedExercise.description}
              </p>
            </div>

            {selectedExercise.best_score && (
              <div className="glass-card bg-bg-soft/50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-small text-text-muted">Best Score</p>
                    <p className="text-h2 font-semibold text-text-primary">
                      {selectedExercise.best_score}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-small text-text-muted">Last Tested</p>
                    <p className="text-small text-text-primary">
                      {selectedExercise.last_tested ? new Date(selectedExercise.last_tested).toLocaleDateString() : 'Never'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Button
                className="h-16 btn-press flex-col space-y-2 gradient-primary"
                onClick={() => {
                  // Set mode and continue
                }}
              >
                <Play className="w-6 h-6" />
                <span className="text-small font-medium">Training</span>
              </Button>

              <Button
                variant="outline"
                className="h-16 btn-press flex-col space-y-2 glass-card border-accent-saffron/20 text-accent-saffron hover:bg-accent-saffron hover:text-white"
                onClick={() => {
                  // Set mode and continue
                }}
              >
                <Award className="w-6 h-6" />
                <span className="text-small font-medium">Test</span>
              </Button>
            </div>

            <div className="space-y-3">
              <p className="text-small font-medium text-text-primary text-center">Choose source:</p>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={handleRecordVideo}
                  className="h-12 btn-press glass-card border-none"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Record
                </Button>

                <Button
                  variant="outline"
                  onClick={handleUploadFile}
                  className="h-12 btn-press glass-card border-none"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleFileSelect}
          className="hidden"
          id="video-upload-input"
        />
      </div>
    );
  }

  // Main Video Page - Exercise Grid
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="mobile-container py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-h1 font-semibold text-text-primary">
              {mode === 'test' ? 'Performance Tests' : 'Training Videos'}
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            {isOnline ? (
              <Wifi className="w-5 h-5 text-success" />
            ) : (
              <WifiOff className="w-5 h-5 text-accent-yellow" />
            )}
          </div>
        </div>

        {uploadQueue.length > 0 && (
          <Card className="glass-card p-4 bg-accent-yellow/10 border-accent-yellow/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-small font-medium text-accent-yellow">
                  {uploadQueue.length} videos queued for upload
                </p>
                <p className="text-[10px] text-text-muted">
                  Will sync when you go online
                </p>
              </div>
              <Button size="sm" variant="outline" className="text-accent-yellow border-accent-yellow">
                View Queue
              </Button>
            </div>
          </Card>
        )}

        <div className="flex items-center justify-between">
          <h2 className="text-h2 font-semibold text-text-primary">
            {mode === 'test' ? 'Performance Tests' : 'Training Exercises'}
          </h2>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-text-muted" />
            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="w-32 h-8 text-xs glass-card border-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Levels</SelectItem>
                <SelectItem value="Beginner">Beginner</SelectItem>
                <SelectItem value="Intermediate">Intermediate</SelectItem>
                <SelectItem value="Advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {filteredExercises.map((exercise) => (
            <Card
              key={exercise.id}
              className="glass-card p-4 cursor-pointer btn-press hover:shadow-lg transition-all"
              onClick={() => handleExerciseSelect(exercise)}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <Badge className={getDifficultyColor(exercise.difficulty)} variant="outline">
                    {exercise.difficulty}
                  </Badge>
                  {exercise.best_score && (
                    <CheckCircle className="w-4 h-4 text-success" />
                  )}
                </div>

                <div>
                  <h3 className="text-small font-semibold text-text-primary leading-tight">
                    {exercise.name}
                  </h3>
                  <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                    {exercise.description}
                  </p>
                </div>

                <div className="space-y-1">
                  {exercise.best_score ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-text-muted">Best:</span>
                        <span className="text-small font-medium text-primary">
                          {exercise.best_score}
                        </span>
                      </div>
                      {exercise.last_tested && (
                        <p className="text-[10px] text-text-muted">
                          Last: {new Date(exercise.last_tested).toLocaleDateString()}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-[10px] text-text-muted italic">
                      Not tested yet
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredExercises.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-body text-text-muted mb-2">No exercises found</p>
            <p className="text-small text-text-muted">Try changing the difficulty filter</p>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-small text-text-muted">
              Tap an exercise to get started
            </p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleFileSelect}
        className="hidden"
        id="video-upload-input"
      />
    </div>
  );
};