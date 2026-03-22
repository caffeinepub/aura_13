import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { OutfitSuggestion, UserProfile, WardrobeItem } from "../backend";
import { useActor } from "./useActor";

export function useGetMyProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getMyProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useCreateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.createProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.updateProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

export function useGetMyWardrobe() {
  const { actor, isFetching: actorFetching } = useActor();
  return useQuery<[string, WardrobeItem][]>({
    queryKey: ["myWardrobe"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyWardrobe();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddWardrobeItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item: WardrobeItem) => {
      if (!actor) throw new Error("No actor");
      return actor.addWardrobeItem(item);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myWardrobe"] });
    },
  });
}

export function useUpdateWardrobeItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      itemId,
      item,
    }: { itemId: string; item: WardrobeItem }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateWardrobeItem(itemId, item);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myWardrobe"] });
    },
  });
}

export function useDeleteWardrobeItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteWardrobeItem(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myWardrobe"] });
    },
  });
}

export function useGenerateOutfits() {
  const { actor } = useActor();
  return useMutation<OutfitSuggestion[], Error, string>({
    mutationFn: async (intent: string) => {
      if (!actor) throw new Error("No actor");
      return actor.generateOutfitSuggestions(intent);
    },
  });
}

export function useSaveOutfit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      intent,
      itemIds,
    }: {
      title: string;
      description: string;
      intent: string;
      itemIds: string[];
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.saveOutfit(title, description, intent, itemIds);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myLookbook"] });
    },
  });
}

export function useGetMyLookbook() {
  const { actor, isFetching: actorFetching } = useActor();
  return useQuery({
    queryKey: ["myLookbook"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyLookbook();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useDeleteLookbookEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (outfitId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteLookbookEntry(outfitId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myLookbook"] });
    },
  });
}
