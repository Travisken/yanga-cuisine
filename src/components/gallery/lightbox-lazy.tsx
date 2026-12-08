"use client";

import dynamic from "next/dynamic";

/** The viewer is downloaded only the first time someone opens a photo. */
export const LightboxLazy = dynamic(() => import("./lightbox").then((m) => m.Lightbox), { ssr: false });
