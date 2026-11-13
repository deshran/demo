import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface OnboardingScreen {
  title: string;
  copy: string;
  illustration: string; // We'll add illustrations later
}

const onboardingScreens: OnboardingScreen[] = [
  {
    title: "Improve your sport skills",
    copy: "Upload videos. Get precise feedback and training modules to improve.",
    illustration: "🏃‍♂️" // Placeholder emoji
  },
  {
    title: "Works Offline", 
    copy: "Record and review even without internet — we sync when you go online.",
    illustration: "📱"
  },
  {
    title: "Totally Free",
    copy: "Free resources and coaching for grassroots athletes.",
    illustration: "🎯"
  }
];

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding = ({ onComplete }: OnboardingProps) => {
  const [currentScreen, setCurrentScreen] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentScreen < onboardingScreens.length - 1) {
      setCurrentScreen(currentScreen + 1);
    } else {
      onComplete();
      navigate('/');
    }
  };

  const handleSkip = () => {
    onComplete();
    navigate('/');
  };

  const current = onboardingScreens[currentScreen];
  const isLastScreen = currentScreen === onboardingScreens.length - 1;

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Skip button */}
      <div className="flex justify-end p-4">
        <Button 
          variant="ghost" 
          onClick={handleSkip}
          className="text-text-muted hover:text-text-primary"
        >
          Skip
        </Button>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
        {/* Illustration */}
        <div className="w-32 h-32 bg-bg-soft rounded-full flex items-center justify-center mb-8 text-6xl">
          {current.illustration}
        </div>

        {/* Content */}
        <div className="text-center space-y-6 max-w-sm">
          <h1 className="text-h1 text-text-primary font-semibold">
            {current.title}
          </h1>
          <p className="text-body text-text-muted leading-relaxed">
            {current.copy}
          </p>
        </div>

        {/* Progress indicators */}
        <div className="flex space-x-2 mt-12">
          {onboardingScreens.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                index === currentScreen 
                  ? "bg-primary" 
                  : "bg-border"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-6 pb-8">
        <Button 
          onClick={handleNext} 
          className="w-full h-12 text-base font-medium btn-press"
          size="lg"
        >
          {isLastScreen ? (
            <>
              Get Started
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          ) : (
            <>
              Next
              <ChevronRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
};