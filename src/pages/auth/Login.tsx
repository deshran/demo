import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, Mail, Lock, Smartphone } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { sendOtp, mockApi } from "@/lib/mockApi";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

export const Login = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp: ""
  });

  const navigate = useNavigate();
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePasswordLogin = async () => {
    if (!formData.email || !formData.password) {
      toast({
        variant: "destructive",
        title: "Missing fields",
        description: "Please enter both email and password"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await mockApi.auth.login(formData.email, formData.password);

      toast({
        title: "Login successful",
        description: "Welcome back!"
      });

      navigate('/');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Login failed",
        description: "Invalid credentials"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOTP = async () => {
    if (!formData.email) {
      toast({
        variant: "destructive",
        title: "Email required",
        description: "Please enter your email address"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await sendOtp(formData.email);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to send OTP");
      }

      setOtpSent(true);
      setCountdown(300); // 5 minutes

      // Start countdown
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      toast({
        title: response.data.message, // "OTP sent successfully"
        description: `Check your email for the verification code. Expires at ${response.data.expiresAt}`
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to send OTP",
        description: error instanceof Error ? error.message : "Please try again"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!formData.otp) {
      toast({
        variant: "destructive",
        title: "OTP required",
        description: "Please enter the verification code"
      });
      return;
    }

    setIsLoading(true);
    try {
      // Simulate successful OTP verification (accept any OTP)
      toast({
        title: "Login successful",
        description: "Welcome to Desh Ran!"
      });

      navigate('/');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="px-6 py-8">
        <div className="text-center space-y-2">
          <h1 className="text-h1 font-semibold text-text-primary">{t.auth.welcomeBack}</h1>
          <p className="text-body text-text-muted">{t.auth.signInSubtitle}</p>
        </div>
      </div>

      {/* Login form */}
      <div className="flex-1 px-6">
        <Card className="card-elevated p-6 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="password" className="text-small">Password</TabsTrigger>
              <TabsTrigger value="otp" className="text-small">OTP</TabsTrigger>
            </TabsList>

            {/* Password Login */}
            <TabsContent value="password" className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-small font-medium">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-text-muted" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-small font-medium">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-text-muted" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => handleInputChange("password", e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-text-muted"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <Button
                onClick={handlePasswordLogin}
                disabled={isLoading}
                className="w-full h-12 btn-press"
              >
                {isLoading ? "Signing in..." : "Continue"}
              </Button>
            </TabsContent>

            {/* OTP Login */}
            <TabsContent value="otp" className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-otp" className="text-small font-medium">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-text-muted" />
                    <Input
                      id="email-otp"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="pl-10"
                      disabled={otpSent}
                    />
                  </div>
                </div>

                {otpSent && (
                  <div className="space-y-2">
                    <Label htmlFor="otp" className="text-small font-medium">Verification Code</Label>
                    <div className="relative">
                      <Smartphone className="absolute left-3 top-3 w-4 h-4 text-text-muted" />
                      <Input
                        id="otp"
                        type="text"
                        placeholder="Enter 6-digit code"
                        value={formData.otp}
                        onChange={(e) => handleInputChange("otp", e.target.value)}
                        className="pl-10"
                        maxLength={6}
                      />
                    </div>
                    {countdown > 0 && (
                      <p className="text-small text-text-muted">
                        Expires in {formatCountdown(countdown)}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {!otpSent ? (
                <Button
                  onClick={handleSendOTP}
                  disabled={isLoading}
                  className="w-full h-12 btn-press"
                >
                  {isLoading ? "Sending..." : "Send OTP"}
                </Button>
              ) : (
                <div className="space-y-3">
                  <Button
                    onClick={handleVerifyOTP}
                    disabled={isLoading || !formData.otp}
                    className="w-full h-12 btn-press"
                  >
                    {isLoading ? "Verifying..." : "Verify & Login"}
                  </Button>

                  {countdown === 0 && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setOtpSent(false);
                        setFormData(prev => ({ ...prev, otp: "" }));
                        handleSendOTP(); // Trigger resend
                      }}
                      className="w-full btn-press"
                    >
                      Resend OTP
                    </Button>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* OAuth Options */}
          <div className="space-y-4">
            <div className="relative">
              <Separator />
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom CTA */}
      <div className="p-6 text-center">
        <p className="text-small text-text-muted">
          Don't have an account?{" "}
          <Link to="/auth/register" className="text-primary font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};