import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Edit3, Settings, LogOut, Mail, Phone, MapPin } from "lucide-react";
import { getCurrentUser, mockApi, logout } from "@/lib/mockApi";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

interface ProfileFormData {
  height_cm: number | null;
  weight_kg: number | null;
  sport_id: number | null;
  sport_type_id: number | null;
  position_id: number | null;
  hand_id: number | null;
  level_id: number | null;
  date_of_birth?: Date;
  pincode?: string;
}

export const Profile = () => {
  const [user, setUser] = useState<any>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [masterData, setMasterData] = useState<any>({
    sport: [],
    sport_type: [],
    playing_position: [],
    dominant_hand: [],
    training_level: [],
  });
  const [profileData, setProfileData] = useState<ProfileFormData>({
    height_cm: null,
    weight_kg: null,
    sport_id: null,
    sport_type_id: null,
    position_id: null,
    hand_id: null,
    level_id: null,
  });
  const [pincodeResults, setPincodeResults] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    // Initialize profileData with user data if available
    if (currentUser) {
      setProfileData({
        height_cm: currentUser.height_cm || null,
        weight_kg: currentUser.weight_kg || null,
        sport_id: currentUser.sport_id || null,
        sport_type_id: currentUser.sport_type_id || null,
        position_id: currentUser.position_id || null,
        hand_id: currentUser.hand_id || null,
        level_id: currentUser.level_id || null,
        pincode: currentUser.pincode || undefined,
      });
      if (currentUser.pincode && currentUser.selected_location) {
        setSelectedLocation({ Name: currentUser.selected_location });
      }
    }
    loadMasterData();
  }, []);

  const loadMasterData = async () => {
    try {
      const [sport, sportType, position, hand, level] = await Promise.all([
        mockApi.getMasterData("sport"),
        mockApi.getMasterData("sport_type"),
        mockApi.getMasterData("playing_position"),
        mockApi.getMasterData("dominant_hand"),
        mockApi.getMasterData("training_level"),
      ]);
      setMasterData({
        sport: sport.data,
        sport_type: sportType.data,
        playing_position: position.data,
        dominant_hand: hand.data,
        training_level: level.data,
      });
    } catch (error) {
      console.error("Error loading master data:", error);
    }
  };

  const handleProfileUpdate = async () => {
    // Validate required fields
    const requiredFields = ["height_cm", "weight_kg", "sport_id", "sport_type_id", "position_id", "hand_id", "level_id"];
    const missingFields = requiredFields.filter(
      (field) => profileData[field as keyof ProfileFormData] === null || profileData[field as keyof ProfileFormData] === undefined
    );
    
    if (missingFields.length > 0) {
      toast({
        variant: "destructive",
        title: t.messages.missingFields,
        description: `${t.messages.fillAllFields}: ${missingFields.join(", ")}`,
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await mockApi.completeProfile({
        user_id: user.user_id,
        ...profileData,
      });
      toast({
        title: t.messages.profileUpdated,
        description: t.profile.getRecommendations,
      });
      const updatedUser = { ...user, is_profile_completed: true, ...profileData };
      setUser(updatedUser);
      setIsEditingProfile(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: t.messages.profileUpdateFailed,
        description: t.messages.tryAgain,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePincodeSearch = async (pincode: string) => {
    if (pincode.length === 6) {
      try {
        const response = await mockApi.fetchPincode(pincode);
        setPincodeResults(response.locations || []);
      } catch (error) {
        setPincodeResults([]);
        toast({
          variant: "destructive",
          title: t.messages.invalidPincode,
          description: t.messages.invalidPincode,
        });
      }
    } else {
      setPincodeResults([]);
    }
  };

  const handleLocationSave = async () => {
    if (!selectedLocation || !profileData.pincode) {
      toast({
        variant: "destructive",
        title: t.messages.locationRequired,
        description: t.messages.locationRequired,
      });
      return;
    }
    setIsLoading(true);
    try {
      await mockApi.saveLocation({
        user_id: user.user_id,
        pincode: profileData.pincode,
        selected_location: selectedLocation.Name,
      });
      toast({
        title: t.messages.locationSaved,
        description: t.profile.personalInfo,
      });
      setUser((prev: any) => ({
        ...prev,
        pincode: profileData.pincode,
        selected_location: selectedLocation.Name,
      }));
      setIsEditingAddress(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: t.messages.saveFailed,
        description: t.messages.tryAgain,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/auth/login");
  };

  const profileCompletionPercentage = user?.is_profile_completed ? 100 : 45;

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-text-muted">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="mobile-container py-6 space-y-6">
        {/* Profile Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                {user.full_name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-h1 font-semibold text-text-primary">{user.full_name}</h1>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="secondary" className="text-[10px]">
                  {t.profile.rank} #47
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  {t.profile.level} 2
                </Badge>
                {user.is_verified && (
                  <Badge className="bg-success/10 text-success text-[10px]">✓ {t.profile.verified}</Badge>
                )}
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="p-2">
            <Settings className="w-5 h-5" />
          </Button>
        </div>

        {/* Profile completion prompt */}
        {!user.is_profile_completed && (
          <Card className="bg-gradient-to-r from-primary/10 to-accent-yellow/10 border-primary/20 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative w-8 h-8">
                  <div className="absolute inset-0 rounded-full border-2 border-border"></div>
                  <div
                    className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent"
                    style={{
                      transform: `rotate(${(profileCompletionPercentage / 100) * 360}deg)`,
                      transition: "transform 0.3s ease",
                    }}
                  ></div>
                  <div className="absolute inset-0.5 bg-background rounded-full flex items-center justify-center">
                    <span className="text-[10px] font-medium text-text-primary">
                      {profileCompletionPercentage}%
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-small font-medium text-text-primary">{t.profile.completeProfile}</p>
                  <p className="text-[10px] text-text-muted">{t.profile.getRecommendations}</p>
                </div>
              </div>
              <Button size="sm" onClick={() => setIsEditingProfile(true)} className="btn-press">
                {t.common.complete}
              </Button>
            </div>
          </Card>
        )}

        {/* Athlete Stats (if profile completed) */}
        {user.is_profile_completed && (
          <Card className="card-soft p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-h2 font-semibold text-text-primary">{t.profile.athleteStats}</h2>
              <Button variant="ghost" size="sm" onClick={() => setIsEditingProfile(true)} className="text-primary">
                <Edit3 className="w-4 h-4" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-small text-text-muted">Height</p>
                <p className="text-body font-medium text-text-primary">
                  {user.height_cm ? `${user.height_cm} cm` : "Not set"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-small text-text-muted">Weight</p>
                <p className="text-body font-medium text-text-primary">
                  {user.weight_kg ? `${user.weight_kg} kg` : "Not set"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-small text-text-muted">Sport</p>
                <p className="text-body font-medium text-text-primary">
                  {masterData.sport.find((s: any) => s.id === user.sport_id)?.name || "Not set"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-small text-text-muted">Sport Type</p>
                <p className="text-body font-medium text-text-primary">
                  {masterData.sport_type.find((st: any) => st.id === user.sport_type_id)?.name || "Not set"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-small text-text-muted">Position</p>
                <p className="text-body font-medium text-text-primary">
                  {masterData.playing_position.find((p: any) => p.id === user.position_id)?.name || "Not set"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-small text-text-muted">Dominant Hand</p>
                <p className="text-body font-medium text-text-primary">
                  {masterData.dominant_hand.find((h: any) => h.id === user.hand_id)?.name || "Not set"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-small text-text-muted">Training Level</p>
                <p className="text-body font-medium text-text-primary">
                  {masterData.training_level.find((l: any) => l.id === user.level_id)?.name || "Not set"}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Personal Info */}
        <Card className="card-soft p-4 space-y-3">
          <h2 className="text-h2 font-semibold text-text-primary">{t.profile.personalInfo}</h2>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Mail className="w-4 h-4 text-text-muted" />
              <span className="text-small text-text-primary">{user.email}</span>
            </div>
            <div className="flex items-center space-x-3">
              <Phone className="w-4 h-4 text-text-muted" />
              <span className="text-small text-text-primary">{user.phone_number}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <MapPin className="w-4 h-4 text-text-muted" />
                <span className="text-small text-text-primary">{selectedLocation?.Name || "Location not set"}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setIsEditingAddress(true)} className="text-primary">
                Edit
              </Button>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full justify-start h-12 btn-press"
            onClick={() => setIsEditingProfile(true)}
          >
            <Edit3 className="w-4 h-4 mr-3" /> Edit Profile
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start h-12 btn-press text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-3" /> Logout
          </Button>
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={isEditingProfile} onOpenChange={setIsEditingProfile}>
        <DialogContent className="mobile-container max-w-sm">
          <DialogHeader>
            <DialogTitle>Complete Athlete Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-small">Height (cm)</Label>
                <Input
                  type="number"
                  placeholder="175"
                  value={profileData.height_cm ?? ""}
                  onChange={(e) =>
                    setProfileData((prev) => ({
                      ...prev,
                      height_cm: e.target.value ? parseFloat(e.target.value) : null,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label className="text-small">Weight (kg)</Label>
                <Input
                  type="number"
                  placeholder="70"
                  value={profileData.weight_kg ?? ""}
                  onChange={(e) =>
                    setProfileData((prev) => ({
                      ...prev,
                      weight_kg: e.target.value ? parseFloat(e.target.value) : null,
                    }))
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-small">Sport</Label>
              <Select
                value={profileData.sport_id?.toString() ?? ""}
                onValueChange={(value) => setProfileData((prev) => ({ ...prev, sport_id: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select sport" />
                </SelectTrigger>
                <SelectContent>
                  {masterData.sport.map((sport: any) => (
                    <SelectItem key={sport.id} value={sport.id.toString()}>
                      {sport.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-small">Sport Type</Label>
              <Select
                value={profileData.sport_type_id?.toString() ?? ""}
                onValueChange={(value) => setProfileData((prev) => ({ ...prev, sport_type_id: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select sport type" />
                </SelectTrigger>
                <SelectContent>
                  {masterData.sport_type.map((type: any) => (
                    <SelectItem key={type.id} value={type.id.toString()}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-small">Position</Label>
                <Select
                  value={profileData.position_id?.toString() ?? ""}
                  onValueChange={(value) => setProfileData((prev) => ({ ...prev, position_id: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Position" />
                  </SelectTrigger>
                  <SelectContent>
                    {masterData.playing_position.map((pos: any) => (
                      <SelectItem key={pos.id} value={pos.id.toString()}>
                        {pos.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-small">Dominant Hand</Label>
                <Select
                  value={profileData.hand_id?.toString() ?? ""}
                  onValueChange={(value) => setProfileData((prev) => ({ ...prev, hand_id: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Hand" />
                  </SelectTrigger>
                  <SelectContent>
                    {masterData.dominant_hand.map((hand: any) => (
                      <SelectItem key={hand.id} value={hand.id.toString()}>
                        {hand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-small">Training Level</Label>
              <Select
                value={profileData.level_id?.toString() ?? ""}
                onValueChange={(value) => setProfileData((prev) => ({ ...prev, level_id: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  {masterData.training_level.map((level: any) => (
                    <SelectItem key={level.id} value={level.id.toString()}>
                      {level.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => setIsEditingProfile(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleProfileUpdate} disabled={isLoading} className="flex-1">
              {isLoading ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Address Dialog */}
      <Dialog open={isEditingAddress} onOpenChange={setIsEditingAddress}>
        <DialogContent className="mobile-container max-w-sm">
          <DialogHeader>
            <DialogTitle>Update Address</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-small">Pincode</Label>
              <Input
                type="text"
                placeholder="Enter 6-digit pincode"
                maxLength={6}
                value={profileData.pincode ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setProfileData((prev) => ({ ...prev, pincode: value }));
                  handlePincodeSearch(value);
                }}
              />
            </div>
            {pincodeResults.length > 0 && (
              <div className="space-y-2">
                <Label className="text-small">Select Location</Label>
                <Select onValueChange={(value) => setSelectedLocation({ Name: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose location" />
                  </SelectTrigger>
                  <SelectContent>
                    {pincodeResults.map((location, index) => (
                      <SelectItem key={index} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => setIsEditingAddress(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleLocationSave} disabled={isLoading || !selectedLocation} className="flex-1">
              {isLoading ? "Saving..." : "Save Location"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};