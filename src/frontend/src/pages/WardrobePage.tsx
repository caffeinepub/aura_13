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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Edit3,
  Filter,
  Loader2,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { WardrobeItem } from "../backend";
import AddItemModal from "../components/AddItemModal";
import { useStorage } from "../contexts/StorageContext";
import { useDeleteWardrobeItem, useGetMyWardrobe } from "../hooks/useQueries";

const DRAWER_CATEGORIES = [
  "All Items",
  "Tops",
  "Bottoms",
  "Outerwear",
  "Formal",
  "Denim",
  "Footwear",
  "Accessories",
  "Bags",
  "Jewelry",
  "Watches",
  "Eyewear",
  "Belts",
];

const CATEGORY_ICONS: Record<string, string> = {
  "All Items": "✦",
  Tops: "👔",
  Bottoms: "👖",
  Outerwear: "🧥",
  Formal: "🎩",
  Denim: "👗",
  Footwear: "👟",
  Accessories: "📿",
  Bags: "👜",
  Jewelry: "💍",
  Watches: "⌚",
  Eyewear: "🕶️",
  Belts: "👛",
};

interface WardrobePageProps {
  userGender: string;
}

export default function WardrobePage({ userGender }: WardrobePageProps) {
  const [selectedCategory, setSelectedCategory] = useState("All Items");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllGenders, setShowAllGenders] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<[string, WardrobeItem] | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: wardrobeData = [], isLoading } = useGetMyWardrobe();
  const deleteItem = useDeleteWardrobeItem();
  const { getImageUrl } = useStorage();

  const filteredItems = wardrobeData.filter(([_, item]) => {
    const matchesGender =
      showAllGenders || item.gender === userGender || item.gender === "Unisex";
    const matchesCategory =
      selectedCategory === "All Items" || item.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.color.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGender && matchesCategory && matchesSearch;
  });

  const categoryCounts = DRAWER_CATEGORIES.reduce(
    (acc, cat) => {
      if (cat === "All Items") {
        acc[cat] = wardrobeData.length;
      } else {
        acc[cat] = wardrobeData.filter(([_, i]) => i.category === cat).length;
      }
      return acc;
    },
    {} as Record<string, number>,
  );

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteItem.mutateAsync(deleteId);
      toast.success("Item removed from wardrobe");
    } catch {
      toast.error("Failed to delete item");
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Sidebar - Virtual Drawers */}
      <aside className="hidden md:flex flex-col w-56 flex-shrink-0 border-r border-border bg-sidebar overflow-y-auto">
        <div className="p-4 border-b border-border">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Virtual Drawers
          </h2>
        </div>
        <nav className="p-2 flex flex-col gap-0.5">
          {DRAWER_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              data-ocid={`wardrobe.drawer_${cat.toLowerCase().replace(/ /g, "_")}.button`}
              onClick={() => setSelectedCategory(cat)}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                selectedCategory === cat
                  ? "bg-gold/10 text-gold font-medium"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-2">
                <span>{CATEGORY_ICONS[cat]}</span>
                {cat}
              </span>
              {categoryCounts[cat] > 0 && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    selectedCategory === cat
                      ? "bg-gold/20 text-gold"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {categoryCounts[cat]}
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="p-4 border-b border-border flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-ocid="wardrobe.search.input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search wardrobe..."
              className="pl-9 bg-input border-border h-9"
            />
          </div>

          {/* Gender filter */}
          <button
            type="button"
            data-ocid="wardrobe.gender_filter.toggle"
            onClick={() => setShowAllGenders((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
              showAllGenders
                ? "border-gold bg-gold/10 text-gold"
                : "border-border text-muted-foreground hover:border-gold/30"
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            {showAllGenders ? "All Genders" : `${userGender} + Unisex`}
          </button>

          <Button
            type="button"
            data-ocid="wardrobe.add_item.primary_button"
            onClick={() => setAddOpen(true)}
            className="bg-gold text-primary-foreground hover:bg-gold-light font-semibold h-9 gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </Button>
        </div>

        {/* Category Header (mobile) */}
        <div className="md:hidden flex overflow-x-auto gap-2 px-4 py-3 border-b border-border">
          {DRAWER_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-gold text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-secondary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div
              data-ocid="wardrobe.loading_state"
              className="flex items-center justify-center h-full"
            >
              <Loader2 className="w-8 h-8 animate-spin text-gold" />
            </div>
          ) : filteredItems.length === 0 ? (
            <div
              data-ocid="wardrobe.empty_state"
              className="flex flex-col items-center justify-center h-full gap-4 text-center"
            >
              <div className="w-20 h-20 rounded-full bg-gold/5 border border-gold/20 flex items-center justify-center">
                <ShoppingBag className="w-10 h-10 text-gold/40" />
              </div>
              <div>
                <p className="font-display text-xl text-foreground mb-1">
                  Your wardrobe is empty
                </p>
                <p className="text-sm text-muted-foreground">
                  {wardrobeData.length === 0
                    ? "Start building your digital wardrobe by adding your first item."
                    : "No items match the current filter."}
                </p>
              </div>
              {wardrobeData.length === 0 && (
                <Button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="bg-gold text-primary-foreground hover:bg-gold-light"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Item
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              <AnimatePresence>
                {filteredItems.map(([id, item], index) => {
                  const imgUrl = getImageUrl(item.imageId);
                  return (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.04 }}
                      data-ocid={`wardrobe.item.${index + 1}`}
                      className="group relative bg-card border border-border rounded-xl overflow-hidden hover:border-gold/30 transition-all shadow-card"
                    >
                      {/* Image */}
                      <div className="aspect-square bg-muted relative overflow-hidden">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-5xl">
                              {CATEGORY_ICONS[item.category] || "👕"}
                            </span>
                          </div>
                        )}
                        {/* Hover actions */}
                        <div className="absolute inset-0 bg-background/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button
                            type="button"
                            data-ocid={`wardrobe.edit_button.${index + 1}`}
                            onClick={() => setEditItem([id, item])}
                            className="w-9 h-9 rounded-full bg-card border border-border flex items-center justify-center hover:border-gold transition-colors"
                          >
                            <Edit3 className="w-4 h-4 text-foreground" />
                          </button>
                          <button
                            type="button"
                            data-ocid={`wardrobe.delete_button.${index + 1}`}
                            onClick={() => setDeleteId(id)}
                            className="w-9 h-9 rounded-full bg-card border border-border flex items-center justify-center hover:border-destructive transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </button>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="p-2.5">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.name}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 border-gold/30 text-gold"
                          >
                            {item.category}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">
                            {item.color}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* Add/Edit Modal */}
      <AddItemModal
        open={addOpen || !!editItem}
        onClose={() => {
          setAddOpen(false);
          setEditItem(null);
        }}
        editItem={editItem}
        userGender={userGender}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
      >
        <AlertDialogContent
          data-ocid="wardrobe.delete.dialog"
          className="bg-card border-border"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Remove Item
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to remove this item from your wardrobe? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="wardrobe.delete.cancel_button"
              className="border-border hover:bg-secondary text-foreground"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="wardrobe.delete.confirm_button"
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
