import { Toaster } from "@/components/ui/sonner";
import { Loader2, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import LoginPage from "./components/LoginPage";
import Navbar, { type Page } from "./components/Navbar";
import { StorageProvider } from "./contexts/StorageContext";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetMyProfile } from "./hooks/useQueries";
import LookbookPage from "./pages/LookbookPage";
import OnboardingPage from "./pages/OnboardingPage";
import ProfilePage from "./pages/ProfilePage";
import StylistPage from "./pages/StylistPage";
import WardrobePage from "./pages/WardrobePage";

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const {
    data: profile,
    isLoading: profileLoading,
    isFetched,
  } = useGetMyProfile();
  const showOnboarding =
    isAuthenticated && !profileLoading && isFetched && profile === null;

  const [currentPage, setCurrentPage] = useState<Page>("wardrobe");

  // Show loading spinner while initializing
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Sparkles className="w-8 h-8 text-gold animate-pulse" />
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  // Not logged in
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Loading profile
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Sparkles className="w-8 h-8 text-gold animate-pulse" />
          <p className="text-sm text-muted-foreground">
            Loading your wardrobe...
          </p>
        </div>
      </div>
    );
  }

  // Onboarding
  if (showOnboarding) {
    return <OnboardingPage />;
  }

  // Main App
  return (
    <div className="min-h-screen bg-background">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        profile={profile ?? null}
      />
      <AnimatePresence mode="wait">
        <motion.main
          key={currentPage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
        >
          {currentPage === "wardrobe" && (
            <WardrobePage userGender={profile?.gender || "Male"} />
          )}
          {currentPage === "stylist" && <StylistPage />}
          {currentPage === "lookbook" && <LookbookPage />}
          {currentPage === "profile" && <ProfilePage />}
        </motion.main>
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-border py-4 px-6 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            className="text-gold hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <StorageProvider>
      <AppContent />
      <Toaster richColors position="top-right" />
    </StorageProvider>
  );
}
