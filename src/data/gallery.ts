import type { GalleryItem } from "@/types";

/** Fallback used only when Firebase is not configured. Real galleries come from Firestore. */
export const galleryItems: GalleryItem[] = [
  {
    id: "plate",
    type: "image",
    src: "/brand/hero-plate.jpg",
    alt: "A plate of spaghetti, glazed chicken, fried plantain, roasted yam cubes and salad",
    shape: "square",
  },
  {
    id: "rice",
    type: "image",
    src: "/brand/rice-collage.jpg",
    alt: "Four Yanga Cuisine rice dishes side by side",
    shape: "landscape",
  },
];
