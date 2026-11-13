import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Progress } from "@/components/ui/progress";
import {
  Eye,
  EyeOff,
  Mail,
  User,
  Phone,
  Lock,
  CalendarIcon,
  Check,
  X,
  ChevronLeft
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { sendOtp, verifyOtp, mockApi } from "@/lib/mockApi";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface FormData {
  email: string;
  otp: string;
  full_name: string;
  phone_number: string;
  date_of_birth: Date | undefined;
  gender_id: number | undefined;
  password: string;
}

interface PasswordStrength {
  score: number;
  feedback: string[];
}

export const Register = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Create Account
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [genderOptions, setGenderOptions] = useState<any[]>([]);

  const [formData, setFormData] = useState<FormData>({
    email: "",
    otp: "",
    full_name: "",
    phone_number: "",
    date_of_birth: undefined,
    gender_id: undefined,
    password: ""
  });

  const navigate = useNavigate();
  const { toast } = useToast();

  // Load gender options on mount
  useState(() => {
    mockApi.getMasterData('gender').then(response => {
      setGenderOptions(response.data);
    });
  });

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone: string) => {
    return /^\d{10}$/.test(phone);
  };

  const getPasswordStrength = (password: string): PasswordStrength => {
    let score = 0;
    const feedback: string[] = [];

    if (password.length >= 8) score += 25;
    else feedback.push("At least 8 characters");

    if (/\d/.test(password)) score += 25;
    else feedback.push("Include numbers");

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 25;
    else feedback.push("Include symbols");

    if (/[A-Z]/.test(password)) score += 25;
    else feedback.push("Include uppercase letters");

    return { score, feedback };
  };

  // Step 1: Send OTP
  const handleSendOTP = async () => {
    if (!validateEmail(formData.email)) {
      toast({
        variant: "destructive",
        title: "Invalid email",
        description: "Please enter a valid email address"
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
      setCountdown(300);
      setStep(2);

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
        description: `Check your email for verification code. Expires at ${response.data.expiresAt}`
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

  // Step 2: Verify OTP
  const handleVerifyOTP = async () => {
    if (!formData.otp || formData.otp.length !== 6) {
      toast({
        variant: "destructive",
        title: "Invalid OTP",
        description: "Please enter the 6-digit code"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await verifyOtp(formData.email, formData.otp);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Invalid OTP");
      }

      if (!response.data.is_verified) {
        throw new Error(response.data.message || "OTP verification failed");
      }

      setStep(3);

      toast({
        title: response.data.message, // "valid OTP"
        description: "Continue to create your account"
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Invalid OTP",
        description: error instanceof Error ? error.message : "Please check the code and try again"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Create Account
  const handleCreateAccount = async () => {
    // Validation
    if (!formData.full_name.trim()) {
      toast({
        variant: "destructive",
        title: "Name required",
        description: "Please enter your full name"
      });
      return;
    }

    if (!validatePhone(formData.phone_number)) {
      toast({
        variant: "destructive",
        title: "Invalid phone number",
        description: "Please enter a valid 10-digit phone number"
      });
      return;
    }

    if (!formData.date_of_birth) {
      toast({
        variant: "destructive",
        title: "Date of birth required",
        description: "Please select your date of birth"
      });
      return;
    }

    if (!formData.gender_id) {
      toast({
        variant: "destructive",
        title: "Gender required",
        description: "Please select your gender"
      });
      return;
    }

    const passwordStrength = getPasswordStrength(formData.password);
    if (passwordStrength.score < 75) {
      toast({
        variant: "destructive",
        title: "Weak password",
        description: "Please create a stronger password"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await mockApi.auth.register({
        full_name: formData.full_name,
        phone_number: formData.phone_number,
        email: formData.email,
        date_of_birth: format(formData.date_of_birth, 'yyyy-MM-dd'),
        gender_id: formData.gender_id,
        password: formData.password
      });

      toast({
        title: "Account created successfully",
        description: "Welcome to Desh Ran!"
      });

      navigate('/onboarding');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: "Please try again"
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

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          {step > 1 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep(step - 1)}
              className="p-2"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
          )}
          <div className="flex-1" />
        </div>

        <div className="text-center space-y-2">
          <h1 className="text-h1 font-semibold text-text-primary">
            {step === 1 && "Create your account"}
            {step === 2 && "Verify your email"}
            {step === 3 && "Complete your profile"}
          </h1>
          <p className="text-body text-text-muted">
            {step === 1 && "Enter your email to get started"}
            {step === 2 && "Enter the 6-digit code sent to your email"}
            {step === 3 && "Tell us a bit more about yourself"}
          </p>
        </div>

        {/* Progress indicators */}
        <div className="flex justify-center space-x-2 mt-6">
          {[1, 2, 3].map((stepNum) => (
            <div
              key={stepNum}
              className={`w-2 h-2 rounded-full transition-colors duration-300 ${stepNum === step
                  ? "bg-primary"
                  : stepNum < step
                    ? "bg-accent-yellow"
                    : "bg-border"
                }`}
            />
          ))}
        </div>
      </div>

      {/* Form content */}
      <div className="flex-1 px-6">
        <Card className="card-elevated p-6">
          {/* Step 1: Email */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-small font-medium">Email Address</Label>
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

              <Button
                onClick={handleSendOTP}
                disabled={isLoading}
                className="w-full h-12 btn-press"
              >
                {isLoading ? "Sending..." : "Send Verification Code"}
              </Button>
            </div>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="otp" className="text-small font-medium">Enter 6-digit code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="123456"
                  value={formData.otp}
                  onChange={(e) => handleInputChange("otp", e.target.value)}
                  className="text-center text-lg tracking-widest"
                  maxLength={6}
                />
                {countdown > 0 && (
                  <p className="text-small text-text-muted">
                    Expires in {formatCountdown(countdown)}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleVerifyOTP}
                  disabled={isLoading || formData.otp.length !== 6}
                  className="w-full h-12 btn-press"
                >
                  {isLoading ? "Verifying..." : "Verify Code"}
                </Button>

                {countdown === 0 && (
                  <Button
                    variant="outline"
                    onClick={handleSendOTP}
                    className="w-full btn-press"
                  >
                    Resend Code
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Create Account */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-small font-medium">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-text-muted" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.full_name}
                    onChange={(e) => handleInputChange("full_name", e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-small font-medium">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-text-muted" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={formData.phone_number}
                    onChange={(e) => handleInputChange("phone_number", e.target.value)}
                    className="pl-10"
                    maxLength={10}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-small font-medium">Date of Birth</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.date_of_birth && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.date_of_birth ? (
                          format(formData.date_of_birth, "MMM dd, yyyy")
                        ) : (
                          <span>Pick date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.date_of_birth}
                        onSelect={(date) => handleInputChange("date_of_birth", date)}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label className="text-small font-medium">Gender</Label>
                  <Select
                    value={formData.gender_id?.toString()}
                    onValueChange={(value) => handleInputChange("gender_id", parseInt(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {genderOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id.toString()}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-small font-medium">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-text-muted" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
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

                {formData.password && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-small text-text-muted">Password strength</span>
                      <span className="text-small font-medium text-text-primary">{passwordStrength.score}%</span>
                    </div>
                    <Progress value={passwordStrength.score} className="h-1.5" />
                    {passwordStrength.feedback.length > 0 && (
                      <ul className="text-[10px] text-text-muted space-y-1">
                        {passwordStrength.feedback.map((item, index) => (
                          <li key={index} className="flex items-center space-x-1">
                            <X className="w-3 h-3 text-destructive" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <Button
                onClick={handleCreateAccount}
                disabled={isLoading}
                className="w-full h-12 btn-press"
              >
                {isLoading ? "Creating Account..." : "Create Account"}
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Bottom link */}
      <div className="p-6 text-center">
        <p className="text-small text-text-muted">
          Already have an account?{" "}
          <Link to="/auth/login" className="text-primary font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};