import { useState, useEffect } from 'react';

export const useCountUp = (
  endValue: number,
  duration: number = 1000,
  startValue: number = 0,
  enabled: boolean = true
) => {
  const [currentValue, setCurrentValue] = useState(startValue);

  useEffect(() => {
    if (!enabled) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const value = startValue + (endValue - startValue) * easeOut;
      
      setCurrentValue(Math.round(value));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [endValue, duration, startValue, enabled]);

  return currentValue;
};