import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CheckCircle,
  ChevronRight,
  Sparkles,
  Upload,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend";
import { useStorage } from "../contexts/StorageContext";
import { useCreateProfile } from "../hooks/useQueries";

const STEP_LABELS = ["Welcome", "Your Style", "Your Name", "Style Profile"];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [gender, setGender] = useState<"Male" | "Female" | "">("");
  const [displayName, setDisplayName] = useState("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [fullBodyFile, setFullBodyFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState("");
  const [fullBodyPreview, setFullBodyPreview] = useState("");
  const [uploading, setUploading] = useState(false);

  const selfieRef = useRef<HTMLInputElement>(null);
  const fullBodyRef = useRef<HTMLInputElement>(null);

  const createProfile = useCreateProfile();
  const { uploadImage } = useStorage();

  const handleFileSelect = (file: File, type: "selfie" | "fullbody") => {
    const url = URL.createObjectURL(file);
    if (type === "selfie") {
      setSelfieFile(file);
      setSelfiePreview(url);
    } else {
      setFullBodyFile(file);
      setFullBodyPreview(url);
    }
  };

  const handleComplete = async () => {
    if (!displayName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    setUploading(true);
    try {
      let selfieImageId = "";
      let fullBodyImageId = "";

      if (selfieFile) {
        selfieImageId = await uploadImage(selfieFile);
      }
      if (fullBodyFile) {
        fullBodyImageId = await uploadImage(fullBodyFile);
      }

      const profile: UserProfile = {
        displayName: displayName.trim(),
        gender,
        selfieImageId,
        fullBodyImageId,
      };
      await createProfile.mutateAsync(profile);
      toast.success("Welcome to Aura!");
    } catch (e) {
      toast.error("Failed to create profile. Please try again.");
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  const handleNext = () => {
    if (step === 1 && !gender) {
      toast.error("Please select your gender identity");
      return;
    }
    if (step === 2 && !displayName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      handleComplete();
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      {/* Progress */}
      <div className="w-full max-w-md mb-10">
        <div className="flex items-center justify-between">
          {STEP_LABELS.map((_, i) => (
            <div key={STEP_LABELS[i]} className="flex items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i < step
                    ? "bg-gold text-primary-foreground"
                    : i === step
                      ? "bg-gold/20 border border-gold text-gold"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              {i < STEP_LABELS.length - 1 && (
                <div
                  className={`h-px w-16 sm:w-24 transition-all ${
                    i < step ? "bg-gold" : "bg-border"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="w-full max-w-md"
        >
          {/* Step 0: Welcome */}
          {step === 0 && (
            <div className="flex flex-col items-center text-center gap-8">
              <div className="w-20 h-20 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-gold" />
              </div>
              <div>
                <h1 className="font-display text-5xl font-bold text-foreground mb-4">
                  AURA
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  Your intelligent personal stylist. Let's build your digital
                  wardrobe and unlock your unique style.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 w-full text-left">
                {[
                  {
                    icon: "✦",
                    title: "Smart Wardrobe",
                    desc: "AI-sorted virtual drawers for every category",
                  },
                  {
                    icon: "✦",
                    title: "Daily Outfit AI",
                    desc: "Context-aware outfit suggestions for any occasion",
                  },
                  {
                    icon: "✦",
                    title: "Personal Lookbook",
                    desc: "Save and revisit your favorite outfit combinations",
                  },
                ].map((f) => (
                  <div
                    key={f.title}
                    className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border"
                  >
                    <span className="text-gold text-lg mt-0.5">{f.icon}</span>
                    <div>
                      <p className="font-semibold text-foreground text-sm">
                        {f.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 1: Gender */}
          {step === 1 && (
            <div className="flex flex-col items-center text-center gap-8">
              <div>
                <h2 className="font-display text-3xl font-bold text-foreground mb-2">
                  Your Style Persona
                </h2>
                <p className="text-muted-foreground">
                  Aura adapts its styling logic to match your gender identity.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 w-full">
                {(["Male", "Female"] as const).map((g) => (
                  <button
                    type="button"
                    key={g}
                    data-ocid={`onboarding.${g.toLowerCase()}.button`}
                    onClick={() => setGender(g)}
                    className={`p-8 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${
                      gender === g
                        ? "border-gold bg-gold/10 shadow-gold"
                        : "border-border bg-card hover:border-gold/40"
                    }`}
                  >
                    <span className="text-5xl">
                      {g === "Male" ? "👔" : "👗"}
                    </span>
                    <span
                      className={`font-display text-xl font-bold ${gender === g ? "text-gold" : "text-foreground"}`}
                    >
                      {g}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Display Name */}
          {step === 2 && (
            <div className="flex flex-col gap-8">
              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-foreground mb-2">
                  What's Your Name?
                </h2>
                <p className="text-muted-foreground">
                  How shall Aura address you?
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="displayName"
                  className="text-sm font-medium text-foreground"
                >
                  Display Name
                </Label>
                <Input
                  id="displayName"
                  data-ocid="onboarding.name.input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Alex, Jordan, Priya..."
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground h-12 text-base"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && displayName.trim()) setStep(3);
                  }}
                />
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-gold/5 border border-gold/20">
                <User className="w-5 h-5 text-gold flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Your name is only visible to you within your personal
                  wardrobe.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Photos */}
          {step === 3 && (
            <div className="flex flex-col gap-6">
              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-foreground mb-2">
                  Style Profile Photos
                </h2>
                <p className="text-muted-foreground text-sm">
                  Optional — upload photos for the Virtual Try-On module.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Selfie */}
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium text-foreground">Selfie</p>
                  <button
                    type="button"
                    data-ocid="onboarding.selfie.upload_button"
                    onClick={() => selfieRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-gold/50 transition-colors flex flex-col items-center justify-center gap-2 bg-card overflow-hidden"
                  >
                    {selfiePreview ? (
                      <img
                        src={selfiePreview}
                        alt="Selfie"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Upload photo
                        </span>
                      </>
                    )}
                  </button>
                  <input
                    ref={selfieRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileSelect(f, "selfie");
                    }}
                  />
                </div>

                {/* Full Body */}
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Full Body
                  </p>
                  <button
                    type="button"
                    data-ocid="onboarding.fullbody.upload_button"
                    onClick={() => fullBodyRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-gold/50 transition-colors flex flex-col items-center justify-center gap-2 bg-card overflow-hidden"
                  >
                    {fullBodyPreview ? (
                      <img
                        src={fullBodyPreview}
                        alt="Full body"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Upload photo
                        </span>
                      </>
                    )}
                  </button>
                  <input
                    ref={fullBodyRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileSelect(f, "fullbody");
                    }}
                  />
                </div>
              </div>

              <p className="text-xs text-center text-muted-foreground">
                You can skip this step and add photos later in your Profile.
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation Buttons */}
      <div className="w-full max-w-md mt-10 flex gap-3">
        {step > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            className="flex-1 border-border text-foreground hover:bg-secondary"
          >
            Back
          </Button>
        )}
        <Button
          type="button"
          data-ocid="onboarding.next.button"
          onClick={handleNext}
          disabled={uploading || createProfile.isPending}
          className="flex-1 bg-gold text-primary-foreground hover:bg-gold-light font-semibold h-12 shadow-gold"
        >
          {uploading || createProfile.isPending ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              {step === 3 ? "Creating Profile..." : "Loading..."}
            </span>
          ) : (
            <span className="flex items-center gap-2">
              {step < 3 ? "Next" : "Complete"}
              {step < 3 && <ChevronRight className="w-4 h-4" />}
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
