import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bookmark, ChevronRight, Loader2, Sparkles, Wand2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { OutfitSuggestion } from "../backend";
import { useStorage } from "../contexts/StorageContext";
import {
  useGenerateOutfits,
  useGetMyWardrobe,
  useSaveOutfit,
} from "../hooks/useQueries";

const EXAMPLE_INTENTS = [
  "Rainy day business meeting",
  "Casual weekend brunch",
  "Evening cocktail party",
  "First date dinner",
  "Summer outdoor festival",
  "Job interview",
  "Gym and errands",
  "Winter formal gala",
];

const OUTFIT_TITLES = [
  "The Power Look",
  "Understated Elegance",
  "Smart Casual",
  "Bold Statement",
  "Refined Classic",
];

export default function StylistPage() {
  const [intent, setIntent] = useState("");
  const [suggestions, setSuggestions] = useState<OutfitSuggestion[]>([]);
  const [savedIndices, setSavedIndices] = useState<Set<number>>(new Set());

  const generateOutfits = useGenerateOutfits();
  const saveOutfit = useSaveOutfit();
  const { data: wardrobeData = [] } = useGetMyWardrobe();
  const { getImageUrl } = useStorage();

  const wardrobeMap = new Map(wardrobeData);

  const handleGenerate = async () => {
    if (!intent.trim()) {
      toast.error("Please describe your day or occasion");
      return;
    }
    setSuggestions([]);
    setSavedIndices(new Set());
    try {
      const results = await generateOutfits.mutateAsync(intent.trim());
      setSuggestions(results);
      if (results.length === 0) {
        toast.info(
          "No outfit suggestions generated. Try adding more items to your wardrobe!",
        );
      }
    } catch {
      toast.error("Failed to generate outfits. Please try again.");
    }
  };

  const handleSave = async (suggestion: OutfitSuggestion, index: number) => {
    const title = OUTFIT_TITLES[index % OUTFIT_TITLES.length];
    try {
      await saveOutfit.mutateAsync({
        title,
        description: `Curated for: ${intent}`,
        intent,
        itemIds: suggestion.items,
      });
      setSavedIndices((prev) => new Set([...prev, index]));
      toast.success("Outfit saved to Lookbook!");
    } catch {
      toast.error("Failed to save outfit");
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] max-w-3xl mx-auto px-4 py-8 gap-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="flex items-center justify-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-gold" />
          <span className="text-xs tracking-widest uppercase text-gold font-medium">
            AI Stylist
          </span>
          <Sparkles className="w-5 h-5 text-gold" />
        </div>
        <h1 className="font-display text-4xl font-bold text-foreground mb-2">
          Daily Intent
        </h1>
        <p className="text-muted-foreground">
          Describe your day and Aura will curate the perfect outfit from your
          wardrobe.
        </p>
      </motion.div>

      {/* Intent Input */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col gap-4"
      >
        <Textarea
          data-ocid="stylist.intent.textarea"
          value={intent}
          onChange={(e) => setIntent(e.target.value)}
          placeholder="e.g. I have a rainy-day business meeting followed by dinner with friends..."
          className="bg-card border-border text-foreground placeholder:text-muted-foreground text-base resize-none min-h-28"
          rows={4}
        />

        {/* Example chips */}
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_INTENTS.map((ex) => (
            <button
              type="button"
              key={ex}
              data-ocid="stylist.example.button"
              onClick={() => setIntent(ex)}
              className="flex items-center gap-1 px-3 py-1 rounded-full border border-border bg-muted text-xs text-muted-foreground hover:border-gold/40 hover:text-foreground transition-colors"
            >
              <ChevronRight className="w-3 h-3" />
              {ex}
            </button>
          ))}
        </div>

        <Button
          type="button"
          data-ocid="stylist.generate.primary_button"
          onClick={handleGenerate}
          disabled={generateOutfits.isPending}
          className="bg-gold text-primary-foreground hover:bg-gold-light font-semibold h-12 text-base shadow-gold"
        >
          {generateOutfits.isPending ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Curating your outfits...
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5 mr-2" />
              Generate Outfits
            </>
          )}
        </Button>
      </motion.div>

      {/* Loading State */}
      {generateOutfits.isPending && (
        <div
          data-ocid="stylist.loading_state"
          className="flex flex-col items-center gap-4 py-12"
        >
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-2 border-gold/20" />
            <div className="absolute inset-0 rounded-full border-2 border-t-gold animate-spin" />
            <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-gold" />
          </div>
          <p className="text-muted-foreground text-sm">
            Aura is analyzing your wardrobe...
          </p>
        </div>
      )}

      {/* Results */}
      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col gap-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs uppercase tracking-widest text-gold font-medium">
                {suggestions.length} Outfit{suggestions.length > 1 ? "s" : ""}{" "}
                Curated
              </span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {suggestions.map((suggestion, index) => {
              const title = OUTFIT_TITLES[index % OUTFIT_TITLES.length];
              const items = suggestion.items
                .map((id) => wardrobeMap.get(id))
                .filter(Boolean);
              const isSaved = savedIndices.has(index);
              const cardKey = `outfit-${title}-${suggestion.items.join("-")}`;

              return (
                <motion.div
                  key={cardKey}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  data-ocid={`stylist.outfit_card.${index + 1}`}
                  className="bg-card border border-border rounded-xl overflow-hidden shadow-card"
                >
                  {/* Card header */}
                  <div className="p-4 border-b border-border flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-bold text-foreground">
                        {title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        For: {intent}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-gold/40 text-gold"
                    >
                      {suggestion.items.length} pieces
                    </Badge>
                  </div>

                  {/* Items grid */}
                  <div className="p-4">
                    {items.length > 0 ? (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
                        {items.map((item, i) => {
                          if (!item) return null;
                          const imgUrl = getImageUrl(item.imageId);
                          const itemKey = `${item.name}-${i}`;
                          return (
                            <div key={itemKey} className="flex flex-col gap-1">
                              <div className="aspect-square rounded-lg bg-muted border border-border overflow-hidden">
                                {imgUrl ? (
                                  <img
                                    src={imgUrl}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-2xl">
                                    👕
                                  </div>
                                )}
                              </div>
                              <p className="text-[10px] text-muted-foreground truncate">
                                {item.name}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-sm text-muted-foreground">
                        Add items to your wardrobe to see them here
                      </div>
                    )}

                    <Button
                      type="button"
                      data-ocid={`stylist.save_outfit.button.${index + 1}`}
                      onClick={() => handleSave(suggestion, index)}
                      disabled={isSaved || saveOutfit.isPending}
                      variant="outline"
                      className={`w-full transition-colors ${
                        isSaved
                          ? "border-gold/40 bg-gold/10 text-gold"
                          : "border-border hover:border-gold/40 hover:text-gold"
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 mr-2 ${isSaved ? "fill-gold" : ""}`}
                      />
                      {isSaved ? "Saved to Lookbook" : "Save to Lookbook"}
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty wardrobe warning */}
      {wardrobeData.length === 0 && !generateOutfits.isPending && (
        <div
          data-ocid="stylist.empty_state"
          className="flex flex-col items-center gap-3 py-8 text-center border border-dashed border-border rounded-xl"
        >
          <Wand2 className="w-8 h-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Add items to your wardrobe first to get AI outfit suggestions.
          </p>
        </div>
      )}
    </div>
  );
}
