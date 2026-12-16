"use client";

import { useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { safeImageSrc } from "@/lib/format";

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  fallbackSrc?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export function SafeImage({
  src,
  alt,
  fallbackSrc = "/images/hero-udaipur.jpg",
  fill = true,
  width,
  height,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
  className,
  wrapperClassName,
}: SafeImageProps) {
  const initialSrc = safeImageSrc(src, fallbackSrc);
  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const [prevPropSrc, setPrevPropSrc] = useState(initialSrc);
  const [loaded, setLoaded] = useState(priority);

  if (initialSrc !== prevPropSrc) {
    setPrevPropSrc(initialSrc);
    setCurrentSrc(initialSrc);
    setLoaded(false);
  }

  return (
    <div
      className={clsx(
        "relative overflow-hidden bg-canvas-muted",
        fill && "h-full w-full",
        wrapperClassName
      )}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="jy-shimmer pointer-events-none absolute inset-0 z-[1]"
        />
      )}
      <Image
        src={currentSrc}
        alt={alt}
        fill={fill}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={sizes}
        priority={priority}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
          } else {
            setLoaded(true);
          }
        }}
        className={clsx(
          "object-cover transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
          className
        )}
      />
    </div>
  );
}
