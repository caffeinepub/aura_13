import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface OutfitSuggestion {
    items: Array<string>;
}
export interface Outfit {
    id: string;
    title: string;
    description: string;
    intent: string;
    itemIds: Array<string>;
}
export interface WardrobeItem {
    id: string;
    name: string;
    color: string;
    occasionTags: Array<string>;
    gender: string;
    notes: string;
    category: string;
    imageId: string;
    material: string;
}
export interface UserProfile {
    fullBodyImageId: string;
    displayName: string;
    gender: string;
    selfieImageId: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addWardrobeItem(item: WardrobeItem): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProfile(profile: UserProfile): Promise<void>;
    deleteLookbookEntry(outfitId: string): Promise<void>;
    deleteWardrobeItem(itemId: string): Promise<void>;
    generateOutfitSuggestions(intent: string): Promise<Array<OutfitSuggestion>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getItemsByCategory(category: string): Promise<Array<[string, WardrobeItem]>>;
    getItemsByOccasion(tag: string): Promise<Array<[string, WardrobeItem]>>;
    getMyLookbook(): Promise<Array<[string, Outfit]>>;
    getMyProfile(): Promise<UserProfile | null>;
    getMyWardrobe(): Promise<Array<[string, WardrobeItem]>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveOutfit(title: string, description: string, intent: string, itemIds: Array<string>): Promise<string>;
    updateProfile(profile: UserProfile): Promise<void>;
    updateWardrobeItem(itemId: string, item: WardrobeItem): Promise<void>;
}
