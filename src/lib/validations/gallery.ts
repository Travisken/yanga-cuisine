import { z } from "zod";

const cloudAsset = /^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\/\S+$/;

export const galleryInputSchema = z
  .object({
    type: z.enum(["image", "video"]),
    url: z.string().trim().min(1, "Upload a file").regex(cloudAsset, "Use the uploader"),
    alt: z.string().trim().min(2, "Describe what is shown").max(140),
    caption: z.string().trim().max(140),
    shape: z.enum(["landscape", "portrait", "square"]),
    displayOrder: z.number({ error: "Enter a number" }).int().min(0).max(9999),
    isActive: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.url && cloudAsset.test(v.url) && !v.url.includes(`/${v.type}/upload/`)) {
      ctx.addIssue({ code: "custom", path: ["url"], message: `This file is not a ${v.type}. Upload a ${v.type} or change the type.` });
    }
  });
export type GalleryInput = z.infer<typeof galleryInputSchema>;
