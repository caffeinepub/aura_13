import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  LogOut,
  ShoppingBag,
  Sparkles,
  User,
  Wand2,
} from "lucide-react";
import type { UserProfile } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export type Page = "wardrobe" | "stylist" | "lookbook" | "profile";

interface NavbarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  profile: UserProfile | null;
}

const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode }[] = [
  {
    id: "wardrobe",
    label: "Wardrobe",
    icon: <ShoppingBag className="w-4 h-4" />,
  },
  { id: "stylist", label: "Stylist", icon: <Wand2 className="w-4 h-4" /> },
  { id: "lookbook", label: "Lookbook", icon: <BookOpen className="w-4 h-4" /> },
  { id: "profile", label: "Profile", icon: <User className="w-4 h-4" /> },
];

export default function Navbar({
  currentPage,
  onNavigate,
  profile,
}: NavbarProps) {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          type="button"
          data-ocid="nav.wardrobe.link"
          onClick={() => onNavigate("wardrobe")}
          className="flex items-center gap-2 group"
        >
          <Sparkles className="w-4 h-4 text-gold" />
          <span className="font-display text-2xl font-bold tracking-widest text-foreground group-hover:text-gold transition-colors">
            AURA
          </span>
        </button>

        {/* Nav items */}
        <div className="hidden sm:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all relative ${
                currentPage === item.id
                  ? "text-gold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.icon}
              {item.label}
              {currentPage === item.id && (
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-gold rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Right: user + logout */}
        <div className="flex items-center gap-3">
          {profile && (
            <span className="hidden sm:block text-sm text-muted-foreground">
              {profile.displayName}
            </span>
          )}
          <button
            type="button"
            data-ocid="nav.logout.button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </nav>

      {/* Mobile nav */}
      <div className="sm:hidden flex border-t border-border">
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item.id}
            data-ocid={`nav.mobile.${item.id}.link`}
            onClick={() => onNavigate(item.id)}
            className={`flex-1 flex flex-col items-center gap-1 py-2 text-[10px] font-medium transition-colors ${
              currentPage === item.id ? "text-gold" : "text-muted-foreground"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
}
