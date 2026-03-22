# Aura - Personal Stylist Engine

## Current State
New project, no existing application.

## Requested Changes (Diff)

### Add
- **Onboarding flow**: Gender selection (Male/Female) stored in user profile; selfie + full-body photo upload for Virtual Try-On profile
- **Wardrobe upload**: Batch image upload for clothing items; each item gets manual metadata: category, color, material, gender filter
- **Virtual Drawers**: Sidebar navigation filtering wardrobe by category (Tops, Bottoms, Outerwear, Formal, Denim, Footwear, Accessories), color, and gender
- **Clothing item detail**: View/edit metadata for each item (category, color, material, occasion tags)
- **Daily Intent Engine**: Text input where user describes their occasion/intent; rule-based engine cross-references wardrobe inventory to generate 2-3 outfit suggestions
- **Lookbook**: Visual display of suggested outfits as cards showing item combinations with descriptions
- **Profile page**: Gender preference, body photos, style preferences
- **Authorization**: Login/signup with role-based access (each user sees only their own wardrobe)

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: User profiles with gender, wardrobe items with metadata (category, color, material, tags, imageUrl, gender), outfit suggestions stored per user, lookbook entries
2. Backend: CRUD for wardrobe items, profile management, outfit suggestion generation logic (rule-based matching by occasion keywords)
3. Frontend: Onboarding multi-step flow (gender select -> photo uploads)
4. Frontend: Main wardrobe dashboard with virtual drawers sidebar + item grid
5. Frontend: Batch upload interface with metadata tagging
6. Frontend: Daily intent input + lookbook results view
7. Frontend: Profile page
8. Auth: Protect all routes, associate wardrobe with logged-in user
