interface UploadVideoResponse {
  success: boolean;
  data?: {
    evaluation_results: string[];
    detailed_analysis: Record<string, any>;
    coaching_tips: string[];
    video_info: {
      original_video: string;
      processed: boolean;
    };
  };
  error?: string;
}

interface SendOtpResponse {
  success: boolean;
  data?: {
    message: string;
    expiresAt: string;
  };
  error?: string;
}

interface VerifyOtpResponse {
  success: boolean;
  data?: {
    message: string;
    is_verified: boolean;
  };
  error?: string;
}

// Common base URL
const BASE_URL = "https://deshran-services-60c78197302b.herokuapp.com";

// Existing video upload API
export const uploadVideo = async (file: File): Promise<UploadVideoResponse> => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      "https://deshran-eval-model-production.up.railway.app/analyze/file-upload",
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log(result);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("Error uploading video:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};

// New send OTP API
export const sendOtp = async (email: string): Promise<SendOtpResponse> => {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/register/send-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log(result);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("Error sending OTP:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};

// New verify OTP API
export const verifyOtp = async (
  email: string,
  otp_code: string
): Promise<VerifyOtpResponse> => {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/register/verify-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, otp_code }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log(result);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};