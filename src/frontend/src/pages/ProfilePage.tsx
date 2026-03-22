import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Camera,
  Edit3,
  Grid3X3,
  Loader2,
  Save,
  ShoppingBag,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend";
import { useStorage } from "../contexts/StorageContext";
import {
  useGetMyProfile,
  useGetMyWardrobe,
  useUpdateProfile,
} from "../hooks/useQueries";

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [gender, setGender] = useState("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const selfieRef = useRef<HTMLInputElement>(null);
  const { data: profile } = useGetMyProfile();
  const updateProfile = useUpdateProfile();
  const { data: wardrobeData = [] } = useGetMyWardrobe();
  const { uploadImage, getImageUrl } = useStorage();

  const startEdit = () => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setGender(profile.gender);
    setSelfiePreview("");
    setSelfieFile(null);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setSelfieFile(null);
    setSelfiePreview("");
  };

  const handleSave = async () => {
    if (!profile || !displayName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    setIsSaving(true);
    try {
      let selfieImageId = profile.selfieImageId;
      if (selfieFile) {
        selfieImageId = await uploadImage(selfieFile);
      }
      const updated: UserProfile = {
        ...profile,
        displayName: displayName.trim(),
        gender,
        selfieImageId,
      };
      await updateProfile.mutateAsync(updated);
      toast.success("Profile updated");
      setIsEditing(false);
      setSelfieFile(null);
      setSelfiePreview("");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  // Wardrobe stats
  const totalItems = wardrobeData.length;
  const categories = new Set(wardrobeData.map(([_, i]) => i.category)).size;
  const colors = new Set(wardrobeData.map(([_, i]) => i.color)).size;

  const currentSelfieUrl = isEditing
    ? selfiePreview ||
      (profile?.selfieImageId ? getImageUrl(profile.selfieImageId) : "")
    : profile?.selfieImageId
      ? getImageUrl(profile.selfieImageId)
      : "";

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-8"
      >
        {/* Profile Card */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <Avatar className="w-24 h-24 border-2 border-gold/30">
                <AvatarImage
                  src={currentSelfieUrl}
                  alt={profile?.displayName}
                />
                <AvatarFallback className="bg-gold/10 text-gold font-display text-2xl">
                  {profile?.displayName?.[0]?.toUpperCase() || "A"}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <button
                  type="button"
                  data-ocid="profile.selfie.upload_button"
                  onClick={() => selfieRef.current?.click()}
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gold flex items-center justify-center shadow-gold"
                >
                  <Camera className="w-4 h-4 text-primary-foreground" />
                </button>
              )}
              <input
                ref={selfieRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setSelfieFile(f);
                    setSelfiePreview(URL.createObjectURL(f));
                  }
                }}
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              {isEditing ? (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="profile-name">Display Name</Label>
                    <Input
                      id="profile-name"
                      data-ocid="profile.name.input"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="bg-input border-border"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Gender</Label>
                    <Select value={gender} onValueChange={setGender}>
                      <SelectTrigger
                        data-ocid="profile.gender.select"
                        className="bg-input border-border"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    {profile?.displayName || "—"}
                  </h2>
                  <p className="text-muted-foreground mt-1">
                    {profile?.gender} · Aura Member
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            {isEditing ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={cancelEdit}
                  data-ocid="profile.cancel_button"
                  className="flex-1 border-border hover:bg-secondary"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  data-ocid="profile.save_button"
                  className="flex-1 bg-gold text-primary-foreground hover:bg-gold-light font-semibold"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                onClick={startEdit}
                data-ocid="profile.edit_button"
                variant="outline"
                className="border-gold/30 text-gold hover:bg-gold/10"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            )}
          </div>
        </div>

        {/* Style Stats */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">
            Wardrobe Stats
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              {
                icon: <ShoppingBag className="w-5 h-5" />,
                label: "Total Items",
                value: totalItems,
              },
              {
                icon: <Grid3X3 className="w-5 h-5" />,
                label: "Categories",
                value: categories,
              },
              {
                icon: <User className="w-5 h-5" />,
                label: "Colors",
                value: colors,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted border border-border text-center"
              >
                <div className="text-gold">{stat.icon}</div>
                <div className="font-display text-2xl font-bold text-foreground">
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* About Aura */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-display text-lg font-semibold text-foreground mb-3">
            About Aura
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Aura is your personal AI stylist — an intelligent wardrobe
            management system that understands your unique style. Upload your
            wardrobe, describe your day, and let Aura curate the perfect look
            for any occasion.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
