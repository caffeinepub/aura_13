import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { WardrobeItem } from "../backend";
import { useStorage } from "../contexts/StorageContext";
import { useAddWardrobeItem, useUpdateWardrobeItem } from "../hooks/useQueries";

const CATEGORIES = [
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

const OCCASION_TAGS = [
  "Casual",
  "Business",
  "Formal",
  "Sport",
  "Evening",
  "Rainy",
  "Summer",
  "Winter",
];

const MATERIALS = [
  "Cotton",
  "Linen",
  "Silk",
  "Wool",
  "Polyester",
  "Denim",
  "Leather",
  "Cashmere",
  "Synthetic",
  "Other",
];

const GENDER_OPTIONS = ["Male", "Female", "Unisex"];

interface AddItemModalProps {
  open: boolean;
  onClose: () => void;
  editItem?: [string, WardrobeItem] | null;
  userGender: string;
}

export default function AddItemModal({
  open,
  onClose,
  editItem,
  userGender,
}: AddItemModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [color, setColor] = useState("");
  const [material, setMaterial] = useState("");
  const [gender, setGender] = useState(userGender || "Unisex");
  const [occasionTags, setOccasionTags] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const addItem = useAddWardrobeItem();
  const updateItem = useUpdateWardrobeItem();
  const { uploadImage, getImageUrl } = useStorage();

  const resetForm = useCallback(() => {
    setName("");
    setCategory("");
    setColor("");
    setMaterial("");
    setGender(userGender || "Unisex");
    setOccasionTags([]);
    setNotes("");
    setImageFile(null);
    setImagePreview("");
    setUploadProgress(0);
  }, [userGender]);

  // Populate fields when editing
  useEffect(() => {
    if (editItem) {
      const [, item] = editItem;
      setName(item.name);
      setCategory(item.category);
      setColor(item.color);
      setMaterial(item.material);
      setGender(item.gender);
      setOccasionTags(item.occasionTags);
      setNotes(item.notes);
      if (item.imageId) {
        setImagePreview(getImageUrl(item.imageId));
      }
    } else {
      resetForm();
    }
  }, [editItem, getImageUrl, resetForm]);

  const toggleTag = (tag: string) => {
    setOccasionTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Please enter item name");
      return;
    }
    if (!category) {
      toast.error("Please select a category");
      return;
    }
    if (!color.trim()) {
      toast.error("Please enter a color");
      return;
    }

    setIsSaving(true);
    try {
      let imageId = editItem?.[1].imageId || "";

      if (imageFile) {
        imageId = await uploadImage(imageFile, setUploadProgress);
      }

      const item: WardrobeItem = {
        id: editItem?.[0] || "",
        name: name.trim(),
        category,
        color: color.trim(),
        material,
        gender,
        occasionTags,
        notes: notes.trim(),
        imageId,
      };

      if (editItem) {
        await updateItem.mutateAsync({ itemId: editItem[0], item });
        toast.success("Item updated");
      } else {
        await addItem.mutateAsync(item);
        toast.success("Item added to wardrobe");
      }
      onClose();
      resetForm();
    } catch (e) {
      toast.error("Failed to save item");
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="add_item.dialog"
        className="bg-card border-border text-foreground max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">
            {editItem ? "Edit Item" : "Add to Wardrobe"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 pt-2">
          {/* Image Upload */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Photo</Label>
            <button
              type="button"
              data-ocid="add_item.upload_button"
              onClick={() => fileRef.current?.click()}
              className="relative w-full aspect-video rounded-lg border-2 border-dashed border-border hover:border-gold/50 transition-colors bg-muted flex flex-col items-center justify-center gap-2 overflow-hidden"
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <>
                  <Upload className="w-8 h-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload photo
                  </span>
                </>
              )}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gold">
                      {uploadProgress}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Uploading...
                    </div>
                  </div>
                </div>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setImageFile(f);
                  setImagePreview(URL.createObjectURL(f));
                }
              }}
            />
          </div>

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="item-name">Name *</Label>
            <Input
              id="item-name"
              data-ocid="add_item.name.input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Navy Oxford Shirt"
              className="bg-input border-border"
            />
          </div>

          {/* Category + Color */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger
                  data-ocid="add_item.category.select"
                  className="bg-input border-border"
                >
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="item-color">Color *</Label>
              <Input
                id="item-color"
                data-ocid="add_item.color.input"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Navy Blue"
                className="bg-input border-border"
              />
            </div>
          </div>

          {/* Material + Gender */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Material</Label>
              <Select value={material} onValueChange={setMaterial}>
                <SelectTrigger
                  data-ocid="add_item.material.select"
                  className="bg-input border-border"
                >
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {MATERIALS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Gender</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger
                  data-ocid="add_item.gender.select"
                  className="bg-input border-border"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {GENDER_OPTIONS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Occasion Tags */}
          <div className="flex flex-col gap-2">
            <Label>Occasion Tags</Label>
            <div className="grid grid-cols-4 gap-2">
              {OCCASION_TAGS.map((tag) => {
                const checked = occasionTags.includes(tag);
                return (
                  <div
                    key={tag}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md border cursor-pointer text-xs transition-colors ${
                      checked
                        ? "border-gold bg-gold/10 text-gold"
                        : "border-border bg-muted text-muted-foreground hover:border-gold/30"
                    }`}
                    onClick={() => toggleTag(tag)}
                    onKeyDown={(e) => e.key === "Enter" && toggleTag(tag)}
                  >
                    <Checkbox
                      data-ocid={`add_item.tag_${tag.toLowerCase()}.checkbox`}
                      checked={checked}
                      onCheckedChange={() => toggleTag(tag)}
                      className="w-3 h-3 border-current pointer-events-none"
                    />
                    {tag}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="item-notes">Notes</Label>
            <Textarea
              id="item-notes"
              data-ocid="add_item.notes.textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Size, fit notes, when you wear it..."
              className="bg-input border-border resize-none"
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="add_item.cancel_button"
              className="flex-1 border-border hover:bg-secondary"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              data-ocid="add_item.save_button"
              className="flex-1 bg-gold text-primary-foreground hover:bg-gold-light font-semibold"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : editItem ? (
                "Update Item"
              ) : (
                "Add to Wardrobe"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
