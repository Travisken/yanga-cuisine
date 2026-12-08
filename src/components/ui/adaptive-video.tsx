"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePrefersReducedMotion, useSlowConnection } from "@/lib/use-media-preferences";
import { cn } from "@/lib/utils";

const hydrated = () => () => {};

interface AdaptiveVideoProps {
  src: string;
  /** Shown instantly, and kept as the only picture when video is skipped. Strongly recommended. */
  poster?: string;
  /** Describes the video for screen readers. Omit for purely decorative footage. */
  label?: string;
  /** Plays only while true (for example, only the visible tab of a gallery). */
  active?: boolean;
  /** Mark the poster as the page's main image so it loads first. */
  priority?: boolean;
  sizes?: string;
  className?: string;
  mediaClassName?: string;
  /** CSS object-position, for example "80% 40%", to re-crop the footage without editing it. */
  objectPosition?: string;
}

/**
 * A looping muted video that is kind to slow connections:
 *  - the poster image paints first and the video is never part of the initial page load;
 *  - the video file is requested only when it is near the screen;
 *  - it is skipped entirely on Data Saver, 2G links and "reduce motion";
 *  - it pauses when scrolled out of view, saving battery and data.
 */
export function AdaptiveVideo({ src, poster, label, active = true, priority, sizes = "100vw", className, mediaClassName, objectPosition }: AdaptiveVideoProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const reduce = usePrefersReducedMotion();
  const slow = useSlowConnection();
  const isClient = useSyncExternalStore(hydrated, () => true, () => false);
  const allowed = isClient && !reduce && !slow && !failed && active;
  const mediaStyle = objectPosition ? { objectPosition } : undefined;

  useEffect(() => {
    const el = wrapper.current;
    if (!el || !allowed) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [allowed]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (visible) v.play().catch(() => {});
    else v.pause();
  }, [visible, near]);

  return (
    <div ref={wrapper} className={cn("relative size-full overflow-hidden", className)}>
      {poster && (
        <Image
          src={poster}
          alt=""
          fill
          priority={priority}
          sizes={sizes}
          style={mediaStyle}
          className={cn("object-cover", mediaClassName)}
        />
      )}
      {allowed && near && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          aria-label={label}
          aria-hidden={label ? undefined : true}
          tabIndex={-1}
          style={mediaStyle}
          onCanPlay={() => setReady(true)}
          onError={() => setFailed(true)}
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-500", ready ? "opacity-100" : "opacity-0", mediaClassName)}
        />
      )}
      {label && !allowed && <span className="sr-only">{label}</span>}
    </div>
  );
}
