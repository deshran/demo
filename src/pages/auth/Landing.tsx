import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import DeshranLogo from "@/components/assets/logo/Deshran_logo_32.png";

export const Landing = () => {
  const navigate = useNavigate();
  const { t, currentLanguage, setLanguage, availableLanguages } = useLanguage();
  const [currentFeature, setCurrentFeature] = useState(0);
  const [showButtons, setShowButtons] = useState(false);

  const features = t.landing.features;

  const handleNext = () => {
    if (currentFeature < features.length - 1) {
      setCurrentFeature(currentFeature + 1);
    } else {
      setShowButtons(true);
    }
  };

  const handlePrevious = () => {
    if (currentFeature > 0) {
      setCurrentFeature(currentFeature - 1);
      setShowButtons(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Language Selector */}
      <div className="px-6 py-4 flex justify-end">
        <Select value={currentLanguage} onValueChange={(value) => setLanguage(value as any)}>
          <SelectTrigger className="w-32 h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableLanguages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                <div className="flex items-center space-x-2">
                  <span>{lang.flag}</span>
                  <span>{lang.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {/* Header */}
      <div className="px-6 py-12 text-center space-y-6">
        <motion.div
          className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <img
            src={DeshranLogo}
            alt="Desh Ran Logo"
            className="w-24 h-24 object-contain"
          />
        </motion.div>
        <h1 className="text-5xl font-bold text-text-primary">{t.landing.title}</h1>
        <p className="text-lg text-text-muted max-w-md mx-auto">
          {t.landing.subtitle}
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-6 flex flex-col justify-center">
        <Card className="card-elevated p-6 space-y-6">
          {/* Features Slideshow */}
          <div className="space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentFeature}
                className="flex items-center justify-center space-x-3"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-lg">{features[currentFeature].icon}</span>
                </div>
                <div className="text-sm text-text-muted">{features[currentFeature].text}</div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentFeature === 0}
                className="h-10 text-sm font-medium btn-press"
              >
                {t.common.previous}
              </Button>
              <Button
                onClick={handleNext}
                className="h-10 text-sm font-medium btn-press"
              >
                {currentFeature === features.length - 1 ? t.common.finish : t.common.next}
              </Button>
            </div>
          </div>

          {/* Login/Signup Buttons */}
          <AnimatePresence>
            {showButtons && (
              <motion.div
                className="space-y-4"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.3 }}
              >
                <Button
                  onClick={() => navigate('/auth/register')}
                  className="w-full h-12 text-base font-medium btn-press"
                  size="lg"
                >
                  {t.landing.createAccount}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/auth/login')}
                  className="w-full h-12 text-base font-medium btn-press"
                  size="lg"
                >
                  {t.landing.signIn}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>

      {/* Footer */}
      <div className="p-6 text-center">
        <p className="text-xs text-text-muted">
          {t.landing.termsText}
        </p>
      </div>
    </div>
  );
};

export default Landing;