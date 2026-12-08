/**
 * Banner on the Contact page. It plays a short muted loop behind the title.
 *
 * The supplied files are an ABSTRACT STAND-IN (slow red liquid in the brand colours), not footage of
 * the business. Replace them with real kitchen or food video when available:
 *   - Local file:  put it in public/brand/ and use "/brand/your-video.mp4"
 *   - Cloudinary:  "https://res.cloudinary.com/<cloud>/video/upload/….mp4"  (poster: same URL ending in .jpg)
 * Keep it short (under 15 seconds), muted and under about 2 MB so it loads quickly on mobile data.
 * The poster is shown while the video loads and to visitors who prefer reduced motion.
 */
export const contactHero = {
  title: "Contact",
  video: {
    src: "/brand/contact-hero.mp4",
    poster: "/brand/contact-hero.jpg",
  },
} as const;