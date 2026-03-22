import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";

import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // COMPOSER
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // TYPES
  public type UserProfile = {
    gender : Text;
    displayName : Text;
    selfieImageId : Text;
    fullBodyImageId : Text;
  };

  public type WardrobeItem = {
    id : Text;
    name : Text;
    category : Text;
    color : Text;
    material : Text;
    gender : Text;
    occasionTags : [Text];
    imageId : Text;
    notes : Text;
  };

  public type Outfit = {
    id : Text;
    title : Text;
    description : Text;
    intent : Text;
    itemIds : [Text];
  };

  public type OutfitSuggestion = {
    items : [Text];
  };

  // STATE
  let userProfiles = Map.empty<Principal, UserProfile>();
  let wardrobeItems = Map.empty<Text, WardrobeItem>();
  let wardrobeOwnership = Map.empty<Text, Principal>();
  let outfits = Map.empty<Text, Outfit>();
  let outfitOwnership = Map.empty<Text, Principal>();
  var itemIdCounter : Nat = 0;
  var outfitIdCounter : Nat = 0;

  // Helper function to generate unique IDs
  func generateItemId() : Text {
    itemIdCounter += 1;
    "item_" # itemIdCounter.toText();
  };

  func generateOutfitId() : Text {
    outfitIdCounter += 1;
    "outfit_" # outfitIdCounter.toText();
  };

  // USER PROFILES - Required by frontend
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Legacy functions for compatibility
  public shared ({ caller }) func createProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func updateProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getMyProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  // WARDROBE ITEMS
  public shared ({ caller }) func addWardrobeItem(item : WardrobeItem) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add wardrobe items");
    };
    let itemId = generateItemId();
    wardrobeItems.add(itemId, item);
    wardrobeOwnership.add(itemId, caller);
    itemId;
  };

  public shared ({ caller }) func updateWardrobeItem(itemId : Text, item : WardrobeItem) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update wardrobe items");
    };
    switch (wardrobeOwnership.get(itemId)) {
      case null {
        Runtime.trap("Item not found");
      };
      case (?owner) {
        if (owner != caller) {
          Runtime.trap("Unauthorized: Can only update your own items");
        };
        wardrobeItems.add(itemId, item);
      };
    };
  };

  public shared ({ caller }) func deleteWardrobeItem(itemId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete wardrobe items");
    };
    switch (wardrobeOwnership.get(itemId)) {
      case null {
        Runtime.trap("Item not found");
      };
      case (?owner) {
        if (owner != caller) {
          Runtime.trap("Unauthorized: Can only delete your own items");
        };
        wardrobeItems.remove(itemId);
        wardrobeOwnership.remove(itemId);
      };
    };
  };

  public query ({ caller }) func getMyWardrobe() : async [(Text, WardrobeItem)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view wardrobe");
    };
    let result = List.empty<(Text, WardrobeItem)>();
    for ((itemId, owner) in wardrobeOwnership.entries()) {
      if (owner == caller) {
        switch (wardrobeItems.get(itemId)) {
          case (?item) {
            result.add((itemId, item));
          };
          case null {};
        };
      };
    };
    result.toArray();
  };

  public query ({ caller }) func getItemsByCategory(category : Text) : async [(Text, WardrobeItem)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view wardrobe items");
    };
    let result = List.empty<(Text, WardrobeItem)>();
    for ((itemId, owner) in wardrobeOwnership.entries()) {
      if (owner == caller) {
        switch (wardrobeItems.get(itemId)) {
          case (?item) {
            if (Text.equal(item.category, category)) {
              result.add((itemId, item));
            };
          };
          case null {};
        };
      };
    };
    result.toArray();
  };

  public query ({ caller }) func getItemsByOccasion(tag : Text) : async [(Text, WardrobeItem)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view wardrobe items");
    };
    let result = List.empty<(Text, WardrobeItem)>();
    for ((itemId, owner) in wardrobeOwnership.entries()) {
      if (owner == caller) {
        switch (wardrobeItems.get(itemId)) {
          case (?item) {
            let hasTag = item.occasionTags.find(func(t) { Text.equal(t, tag) });
            switch (hasTag) {
              case (?_) {
                result.add((itemId, item));
              };
              case null {};
            };
          };
          case null {};
        };
      };
    };
    result.toArray();
  };

  // LOOKBOOK / SAVED OUTFITS
  public shared ({ caller }) func saveOutfit(title : Text, description : Text, intent : Text, itemIds : [Text]) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save outfits");
    };
    // Verify all items belong to the caller
    for (itemId in itemIds.values()) {
      switch (wardrobeOwnership.get(itemId)) {
        case null {
          Runtime.trap("Item not found: " # itemId);
        };
        case (?owner) {
          if (owner != caller) {
            Runtime.trap("Unauthorized: Can only use your own items in outfits");
          };
        };
      };
    };
    let outfitId = generateOutfitId();
    let outfit : Outfit = {
      id = outfitId;
      title = title;
      description = description;
      intent = intent;
      itemIds = itemIds;
    };
    outfits.add(outfitId, outfit);
    outfitOwnership.add(outfitId, caller);
    outfitId;
  };

  public query ({ caller }) func getMyLookbook() : async [(Text, Outfit)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view lookbook");
    };
    let result = List.empty<(Text, Outfit)>();
    for ((outfitId, owner) in outfitOwnership.entries()) {
      if (owner == caller) {
        switch (outfits.get(outfitId)) {
          case (?outfit) {
            result.add((outfitId, outfit));
          };
          case null {};
        };
      };
    };
    result.toArray();
  };

  public shared ({ caller }) func deleteLookbookEntry(outfitId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete lookbook entries");
    };
    switch (outfitOwnership.get(outfitId)) {
      case null {
        Runtime.trap("Outfit not found");
      };
      case (?owner) {
        if (owner != caller) {
          Runtime.trap("Unauthorized: Can only delete your own outfits");
        };
        outfits.remove(outfitId);
        outfitOwnership.remove(outfitId);
      };
    };
  };

  // OUTFIT SUGGESTION
  public query ({ caller }) func generateOutfitSuggestions(intent : Text) : async [OutfitSuggestion] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can generate outfit suggestions");
    };

    // Find items matching the intent
    let matchingItems = List.empty<(Text, WardrobeItem)>();
    for ((itemId, owner) in wardrobeOwnership.entries()) {
      if (owner == caller) {
        switch (wardrobeItems.get(itemId)) {
          case (?item) {
            // Check if any occasion tag is contained in the intent
            let matches = item.occasionTags.find(
              func(tag) { intent.contains(#text tag) or tag.contains(#text intent) }
            );
            switch (matches) {
              case (?_) {
                matchingItems.add((itemId, item));
              };
              case null {};
            };
          };
          case null {};
        };
      };
    };

    // Generate up to 3 outfit suggestions
    let suggestions = List.empty<OutfitSuggestion>();
    let matchingItemsToArray = matchingItems.toArray();

    var count = 0;
    label suggestionLoop while (count < 3) {
      let outfitItems = List.empty<Text>();
      let categoriesUsed = Set.empty<Text>();

      for ((itemId, item) in matchingItemsToArray.values()) {
        if (not categoriesUsed.contains(item.category)) {
          categoriesUsed.add(item.category);
          outfitItems.add(itemId);
        };
      };

      if (outfitItems.size() > 0) {
        suggestions.add({ items = outfitItems.toArray() });
        count += 1;
      } else {
        break suggestionLoop;
      };
    };

    suggestions.toArray();
  };
};
