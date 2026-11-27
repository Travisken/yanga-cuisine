# Yanga Cuisine Brand Guidelines (provisional)

Source: two Instagram menu slides (cover + "Rice Dishes"). Everything marked **Verified** is visible in those slides. Everything marked **Assumed** needs confirming with the owner.

## Colours
| Token | Hex | Status |
|---|---|---|
| brand-primary (oxblood) | `#6B0F0F` | Verified look, hex sampled by eye |
| brand-secondary (near-black red) | `#1E0404` | Verified look, hex sampled by eye |
| accent (signal red) | `#D93A3A` | Verified look, hex sampled by eye |
| frame | `#5C0D0D` | Verified look, hex sampled by eye |
| text-main (warm off-white) | `#EDE9E4` | Verified look, hex sampled by eye |
| surface-light (price tags, cards) | `#EDE9E4` | Verified look |
| accent-text (small red text on dark) | `#EE6A6A` | Assumed (derived: the signal red fails 4.5:1 contrast for small text) |
| text-muted | `#B9A9A3` | Assumed (derived for contrast) |
| success / warning / error | `#3F9D6B` / `#D9A13A` / `#EF5B5B` | Assumed (functional only) |

Backgrounds run from oxblood at the top to near-black at the bottom. All tokens live in `src/app/globals.css`; change them there only.

## Typography
- **Verified:** extra-heavy geometric sans for headings, clean geometric sans for item names, widely tracked capitals for small labels.
- **Assumed:** the real font is unknown. We use **Outfit** (Google Fonts, via `next/font`) for everything: weight 800 for display, 400-600 for body.
- Display headings: tight tracking (-0.03em), line-height about 0.92. The rotated "Rice Dishes" heading is a signature treatment; use it sparingly on category pages.

## Logo
- **Verified:** white custom wordmark "yanga" with accent marks over the y and g, and "CUISINE" in spaced capitals on a white swoosh. Used white on dark red.
- **Provisional:** no logo file was supplied, so `public/brand/logo.svg` is a vector trace made from the Instagram slide. Letter shapes, the swoosh and the accents are approximations, not the original artwork. It is white only and meant for dark backgrounds.
- When the owner supplies the original, overwrite `public/brand/logo.svg` (same filename) and nothing else needs to change. Use the `Logo` component in `src/components/layout/logo.tsx`.

## Signature device
Faint topographic contour lines in a lighter red, on every slide. Implemented as `public/brand/contour.svg` and the `.contour-bg` class. It is a generated stand-in; swap in the owner's original pattern if available.

## Photography
- Dark plates on dark backgrounds, tight close-ups, glossy saturated food, a hand holding the plate.
- Use only Yanga Cuisine's own photos. The cover plate image looks heavily edited, so request originals. Missing images show a branded placeholder, never another restaurant's food.

## Buttons and cards
- Primary button: accent red fill, off-white text. Secondary: off-white outline on dark.
- Product cards: off-white (`paper`) surface with dark red text, so food photos and prices read clearly on the dark page.
- Price tags: off-white box, dark red bold text (as on the Instagram menu).
- Radius scale: 0.5rem (inputs, tags), 1rem (cards, modals), 1.75rem (image frames).

## Spacing and layout
- Container max 80rem, horizontal padding `clamp(1rem, 4vw, 3rem)`, section spacing `clamp(4rem, 9vw, 8rem)`.
- Asymmetric, editorial compositions; thin divider lines (as in the menu list) rather than heavy boxes.

## Motion
- One orchestrated hero entrance, then motion only in response to actions (menu drawer, modal, lightbox, filters).
- Subtle image zoom on hover. Respect `prefers-reduced-motion`.

## Voice
Energetic and practical, in plain language ("Don't let hunger slow you down"). Tagline: **Your Best Food Plug.**

## Accessibility notes
- Contrast was measured against WCAG AA (4.5:1 for normal text). Body, muted and button text pass on the dark public pages. The signal red `#D93A3A` is used for fills and large text only; small red text uses `accent-text`.
- In the admin (light surface) the status colours are re-valued to pass: error `#C62828`, success `#1B7A4A`, warning `#8A5A00`.
- Interactive elements have visible focus rings, a skip-to-content link is provided, and animation respects `prefers-reduced-motion`.
