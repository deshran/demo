// Mock API service for Desh Ran
// Base URL: https://mock-api.desh-ran.local (replace with production base)

const MOCK_BASE_URL = "https://mock-api.desh-ran.local";

// Mock data storage
const mockStorage = {
  users: new Map<string, any>(),
  sessions: new Map<string, string>(),
  otps: new Map<string, { code: string; expires: number }>(),
  profiles: new Map<string, any>(),
  locations: new Map<string, any>(),
};

// Sample mock data
const mockMasterData = {
  gender: [
    { id: 1, name: "Male" },
    { id: 2, name: "Female" },
    { id: 3, name: "Other" }
  ],
  sport: [
    { id: 1, name: "Athletics" },
    { id: 2, name: "Basketball" },
    { id: 3, name: "Football" },
    { id: 4, name: "Kabaddi" }
  ],
  sport_type: [
    { id: 1, name: "Track & Field" },
    { id: 2, name: "Team Sports" },
    { id: 3, name: "Individual Sports" }
  ],
  playing_position: [
    { id: 1, name: "Forward" },
    { id: 2, name: "Midfielder" },
    { id: 3, name: "Defender" },
    { id: 4, name: "Goalkeeper" },
    { id: 5, name: "Center" }
  ],
  dominant_hand: [
    { id: 1, name: "Right" },
    { id: 2, name: "Left" },
    { id: 3, name: "Ambidextrous" }
  ],
  training_level: [
    { id: 1, name: "Beginner" },
    { id: 2, name: "Intermediate" },
    { id: 3, name: "Advanced" },
    { id: 4, name: "Professional" }
  ]
};

// Sample PostOffice data for pincode lookup
const mockPincodeData: { [key: string]: any } = {
  "600124": {
    pincode: "600124",
    locations: [
      "Kuttambakkam",
      "Nemam",
      "Puduchatram",
      "Thirumushi",
      "Udayarkoil",
      "Vellavedu"
    ]
  }
};

const mockPostOfficeDetails: { [key: string]: any } = {
  "Kuttambakkam": {
    Name: "Kuttambakkam",
    BranchType: "Branch Post Office",
    DeliveryStatus: "Delivery",
    Circle: "Tamilnadu",
    District: "Tiruvallur",
    Division: "Tambaram",
    Region: "Chennai Region",
    Block: "Poonamallee",
    State: "Tamil Nadu",
    Country: "India",
    Pincode: "600124"
  }
};

// Utility functions
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const generateSessionToken = () => `mock-session-token-${Math.random().toString(36).substr(2, 9)}`;

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Mock API functions
export const mockApi = {
  // Auth endpoints
  auth: {
    async sendOTP(email: string) {
      await delay(500);
      const otp = generateOTP();
      mockStorage.otps.set(email, {
        code: otp,
        expires: Date.now() + 300000 // 5 minutes
      });

      console.log(`Mock OTP for ${email}: ${otp}`); // For testing

      return {
        message: "OTP sent successfully",
        expires_in: 300
      };
    },

    async verifyOTP(email: string, otpCode: string) {
      await delay(300);
      const stored = mockStorage.otps.get(email);

      if (!stored || stored.expires < Date.now()) {
        throw new Error("OTP expired or invalid");
      }

      if (stored.code !== otpCode) {
        throw new Error("Invalid OTP code");
      }

      mockStorage.otps.delete(email);

      return {
        message: "OTP verified successfully",
        is_verified: true
      };
    },

    async register(userData: any) {
      await delay(800);
      const userId = Date.now();
      const sessionToken = generateSessionToken();

      const user = {
        user_id: userId,
        full_name: userData.full_name,
        email: userData.email,
        phone_number: userData.phone_number,
        date_of_birth: userData.date_of_birth,
        gender_id: userData.gender_id,
        is_profile_completed: false,
        created_at: new Date().toISOString()
      };

      mockStorage.users.set(userData.email, user);
      mockStorage.sessions.set(sessionToken, userData.email);

      // Store in localStorage for session persistence
      localStorage.setItem('session_token', sessionToken);
      localStorage.setItem('current_user', JSON.stringify(user));

      return {
        message: "User registered successfully",
        user_id: userId,
        is_profile_completed: false,
        session_token: sessionToken
      };
    },

    async login(email: string, password: string) {
      await delay(600);
      const user = mockStorage.users.get(email);

      if (!user) {
        // Create a mock user for demonstration
        const mockUser = {
          user_id: 101,
          full_name: "Siddharth Kumar",
          email: email,
          phone_number: "9876543210",
          is_profile_completed: false,
          height_cm: null,
          weight_kg: null,
          sport_id: null
        };
        mockStorage.users.set(email, mockUser);
      }

      const sessionToken = generateSessionToken();
      mockStorage.sessions.set(sessionToken, email);

      const userData = mockStorage.users.get(email);

      // Store in localStorage
      localStorage.setItem('session_token', sessionToken);
      localStorage.setItem('current_user', JSON.stringify(userData));

      return {
        message: "Login successful",
        user_id: userData.user_id,
        is_profile_completed: userData.is_profile_completed || false,
        session_token: sessionToken
      };
    }
  },

  // Master data endpoints
  async getMasterData(tableName: string) {
    await delay(200);
    const data = (mockMasterData as any)[tableName];

    if (!data) {
      throw new Error(`Master data for ${tableName} not found`);
    }

    return { data };
  },

  // Location endpoints
  async fetchPincode(pincode: string) {
    await delay(400);
    const data = mockPincodeData[pincode];

    if (!data) {
      throw new Error("Pincode not found");
    }

    return data;
  },

  async saveLocation(userData: any) {
    await delay(300);
    mockStorage.locations.set(userData.user_id, userData);

    const currentUserStr = localStorage.getItem('current_user');
    if (currentUserStr) {
      const currentUser = JSON.parse(currentUserStr);
      localStorage.setItem('current_user', JSON.stringify({
        ...currentUser,
        pincode: userData.pincode,
        selected_location: userData.selected_location,
      }));
    }

    return {
      message: "Location saved successfully"
    };
  },

  // Profile endpoints
  async completeProfile(profileData: any) {
    await delay(500);

    // Update user profile completion status
    const sessionToken = localStorage.getItem('session_token');
    if (sessionToken) {
      const email = mockStorage.sessions.get(sessionToken);
      if (email) {
        const user = mockStorage.users.get(email);
        if (user) {
          Object.assign(user, profileData, { is_profile_completed: true });
          mockStorage.users.set(email, user);
          localStorage.setItem('current_user', JSON.stringify(user));
        }
      }
    } else {
      const currentUserStr = localStorage.getItem('current_user');
      if (currentUserStr) {
        const currentUser = JSON.parse(currentUserStr);
        localStorage.setItem('current_user', JSON.stringify({
          ...currentUser,
          ...profileData,
          is_profile_completed: true,
        }));
      }
    }

    mockStorage.profiles.set(profileData.user_id, profileData);

    return {
      message: "Profile completed successfully",
      is_profile_completed: true
    };
  }
};

// Default mock user for when no one has logged in
const defaultMockUser = {
  user_id: 101,
  full_name: "Siddharth Kumar",
  email: "siddharth@example.com",
  phone_number: "9876543210",
  date_of_birth: "2000-05-15",
  gender_id: 1,
  is_profile_completed: false,
  is_verified: true,
  height_cm: 175,
  weight_kg: 70,
  sport_id: 1,
  sport_type_id: 1,
  position_id: 1,
  hand_id: 1,
  level_id: 2,
  pincode: "600124",
  selected_location: "Kuttambakkam",
  created_at: new Date().toISOString(),
};

// Helper function to get current user
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('current_user');
  if (userStr) {
    return JSON.parse(userStr);
  }
  // Return default mock user when no one has logged in
  localStorage.setItem('current_user', JSON.stringify(defaultMockUser));
  return { ...defaultMockUser };
};

// Helper function to check if user is authenticated
export const isAuthenticated = () => {
  return true;
};

// Helper function to logout
export const logout = () => {
  localStorage.removeItem('session_token');
  localStorage.removeItem('current_user');
};

// Standalone mock API functions (matching api.ts response shapes)
export const sendOtp = async (email: string) => {
  try {
    const result = await mockApi.auth.sendOTP(email);
    return {
      success: true,
      data: {
        message: result.message,
        expiresAt: new Date(Date.now() + result.expires_in * 1000).toISOString(),
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};

export const verifyOtp = async (email: string, otp_code: string) => {
  try {
    const result = await mockApi.auth.verifyOTP(email, otp_code);
    return {
      success: true,
      data: {
        message: result.message,
        is_verified: result.is_verified,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};

export const uploadVideo = async (_file: File): Promise<{
  success: boolean;
  data?: {
    evaluation_results: string[];
    detailed_analysis: Record<string, any>;
    coaching_tips: string[];
    video_info: { original_video: string; processed: boolean };
  };
  error?: string;
}> => {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return {
    success: true,
    data: {
      evaluation_results: ["Good form", "Consistent pace"],
      detailed_analysis: {
        overall_score: 82,
        technique: "Good",
        areas_of_improvement: ["Hip rotation", "Follow-through"],
      },
      coaching_tips: [
        "Focus on maintaining a consistent arm swing throughout the motion.",
        "Engage your core muscles for better stability during the exercise.",
        "Work on your follow-through to maximize power output.",
        "Keep your eyes focused on the target area for improved accuracy.",
        "Practice controlled breathing — exhale on effort, inhale on reset.",
      ],
      video_info: {
        original_video: "mock_video.mp4",
        processed: true,
      },
    },
  };
};