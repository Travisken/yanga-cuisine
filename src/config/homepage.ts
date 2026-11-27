import type { HomepageContent } from "@/types";

/** Used until the owner edits the homepage in the admin. Blank image fields fall back to the supplied brand photos. */
export const defaultHomepage: HomepageContent = {
  heroHeadline: "Your best\nfood plug.",
  heroDescription: "",
  heroPrimaryLabel: "Explore our menu",
  heroSecondaryLabel: "Order on WhatsApp",
  heroImageUrl: "",
  heroImageAlt: "A plate of spaghetti, glazed chicken, fried plantain, roasted yam cubes and salad",
  introHeading: "Good food, made in Yenagoa.",
  introBody:
    "Yanga Cuisine serves rice dishes, pasta, soups, yam, snacks, burgers and drinks in Yenagoa, Bayelsa State. Pick what you want and we sort the rest out with you on WhatsApp.",
  introImageUrl: "",
  promoActive: false,
  promoHeading: "",
  promoDescription: "",
  promoCtaLabel: "",
  promoCtaHref: "",
  promoImageUrl: "",
};
