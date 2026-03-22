import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Calendar, Loader2, Tag, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useStorage } from "../contexts/StorageContext";
import {
  useDeleteLookbookEntry,
  useGetMyLookbook,
  useGetMyWardrobe,
} from "../hooks/useQueries";

export default function LookbookPage() {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: lookbookData = [], isLoading } = useGetMyLookbook();
  const { data: wardrobeData = [] } = useGetMyWardrobe();
  const deleteEntry = useDeleteLookbookEntry();
  const { getImageUrl } = useStorage();

  const wardrobeMap = new Map(wardrobeData);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteEntry.mutateAsync(deleteId);
      toast.success("Outfit removed from lookbook");
    } catch {
      toast.error("Failed to delete outfit");
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="w-5 h-5 text-gold" />
          <span className="text-xs tracking-widest uppercase text-gold font-medium">
            Your Collection
          </span>
        </div>
        <h1 className="font-display text-4xl font-bold text-foreground">
          Lookbook
        </h1>
        <p className="text-muted-foreground mt-1">
          Your saved outfit combinations, curated by Aura.
        </p>
      </motion.div>

      {/* Loading */}
      {isLoading && (
        <div
          data-ocid="lookbook.loading_state"
          className="flex items-center justify-center py-24"
        >
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && lookbookData.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="lookbook.empty_state"
          className="flex flex-col items-center gap-4 py-24 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-gold/5 border border-gold/20 flex items-center justify-center">
            <BookOpen className="w-10 h-10 text-gold/40" />
          </div>
          <div>
            <p className="font-display text-xl text-foreground mb-1">
              Your lookbook is empty
            </p>
            <p className="text-sm text-muted-foreground max-w-sm">
              Use the Stylist to generate outfit suggestions, then save your
              favorites here.
            </p>
          </div>
        </motion.div>
      )}

      {/* Lookbook Grid */}
      {!isLoading && lookbookData.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {lookbookData.map(([id, outfit], index) => {
              const items = outfit.itemIds
                .map((itemId) => wardrobeMap.get(itemId))
                .filter(Boolean)
                .slice(0, 4);

              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  data-ocid={`lookbook.item.${index + 1}`}
                  className="bg-card border border-border rounded-xl overflow-hidden shadow-card hover:border-gold/30 transition-all group"
                >
                  {/* Outfit items thumbnail grid */}
                  <div className="aspect-video bg-muted relative overflow-hidden">
                    {items.length > 0 ? (
                      <div className="grid grid-cols-2 h-full">
                        {items.map((item) => {
                          if (!item) return null;
                          const imgUrl = getImageUrl(item.imageId);
                          const thumbKey = `${id}-${item.imageId || item.name}`;
                          return (
                            <div
                              key={thumbKey}
                              className="bg-muted border border-border"
                            >
                              {imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-xl">
                                  👕
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {[0, 1, 2, 3].slice(items.length, 4).map((slot) => (
                          <div
                            key={`${id}-slot-${slot}`}
                            className="bg-muted border border-border"
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-12 h-12 text-muted-foreground/30" />
                      </div>
                    )}

                    {/* Delete button */}
                    <button
                      type="button"
                      data-ocid={`lookbook.delete_button.${index + 1}`}
                      onClick={() => setDeleteId(id)}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-background/80 border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:border-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </button>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-display text-lg font-bold text-foreground">
                      {outfit.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {outfit.description}
                    </p>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <div className="flex items-center gap-1">
                        <Tag className="w-3 h-3 text-gold" />
                        <Badge
                          variant="outline"
                          className="text-[10px] border-gold/30 text-gold"
                        >
                          {outfit.intent}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground ml-auto">
                        <Calendar className="w-3 h-3" />
                        {outfit.itemIds.length} pieces
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
      >
        <AlertDialogContent
          data-ocid="lookbook.delete.dialog"
          className="bg-card border-border"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Remove from Lookbook
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Remove this outfit from your lookbook? This won't affect your
              wardrobe items.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="lookbook.delete.cancel_button"
              className="border-border hover:bg-secondary text-foreground"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="lookbook.delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
