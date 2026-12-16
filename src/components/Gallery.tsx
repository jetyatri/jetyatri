"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import clsx from "clsx";
import { SafeImage } from "@/components/SafeImage";

interface GalleryProps {
  images: string[];
  hotelName: string;
}

export function Gallery({ images, hotelName }: GalleryProps) {
  const safeImages =
    images.length > 0 ? images : ["/images/hero-udaipur.jpg"];
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((cur) =>
      cur === null ? null : (cur - 1 + safeImages.length) % safeImages.length
    );
  }, [safeImages.length]);
  const next = useCallback(() => {
    setActiveIndex((cur) =>
      cur === null ? null : (cur + 1) % safeImages.length
    );
  }, [safeImages.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, next, prev]);

  const sideImages = safeImages.slice(1, 5);

  return (
    <>
      <div className="relative grid grid-cols-1 gap-2.5 overflow-hidden rounded-3xl md:grid-cols-4 md:grid-rows-2 md:h-[440px]">
        <button
          type="button"
          onClick={() => setActiveIndex(0)}
          className={clsx(
            "group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden text-left md:aspect-auto md:h-full",
            sideImages.length > 0
              ? "md:col-span-2 md:row-span-2"
              : "md:col-span-4 md:row-span-2"
          )}
          aria-label={`Open photo 1 of ${hotelName}`}
        >
          <SafeImage
            src={safeImages[0]}
            alt={`${hotelName} — main view`}
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </button>

        {sideImages.map((img, idx) => (
          <button
            key={`${img}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx + 1)}
            className={clsx(
              "group relative hidden cursor-pointer overflow-hidden md:block md:h-full",
              sideImages.length === 2 && "md:col-span-2",
              sideImages.length === 3 && idx === 0 && "md:col-span-2"
            )}
            aria-label={`Open photo ${idx + 2} of ${hotelName}`}
          >
            <SafeImage
              src={img}
              alt={`${hotelName} — gallery photo ${idx + 2}`}
              sizes="25vw"
              className="transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </button>
        ))}

        <button
          type="button"
          onClick={() => setActiveIndex(0)}
          className="absolute bottom-4 right-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-warm bg-white/95 px-4 py-2 text-xs font-semibold text-ink shadow-md backdrop-blur-sm transition-colors hover:bg-white"
        >
          <Images className="h-4 w-4 text-forest" />
          View all {safeImages.length} photos
        </button>
      </div>

      {/* Full-screen Lightbox Modal */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${hotelName} photo gallery`}
          onClick={close}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-ink/95 p-4 text-white backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4"
          >
            <p className="truncate text-sm font-medium text-white/90">
              {hotelName}{" "}
              <span className="ml-2 text-white/60 tabular-nums">
                {activeIndex + 1} / {safeImages.length}
              </span>
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="Close gallery"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mx-auto my-4 flex w-full max-w-5xl flex-1 items-center justify-center">
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                aria-label="Previous photo"
                className="absolute left-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-black/80 sm:left-2"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative aspect-[16/10] max-h-[72vh] w-full overflow-hidden rounded-2xl"
            >
              <SafeImage
                src={safeImages[activeIndex]}
                alt={`${hotelName} — photo ${activeIndex + 1}`}
                sizes="90vw"
                priority
                className="object-contain bg-black/40"
              />
            </div>

            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                aria-label="Next photo"
                className="absolute right-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-black/80 sm:right-2"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex max-w-4xl items-center gap-2 overflow-x-auto pb-1"
          >
            {safeImages.map((img, idx) => (
              <button
                key={`thumb-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Jump to photo ${idx + 1}`}
                className={clsx(
                  "relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all",
                  idx === activeIndex
                    ? "border-gold-light opacity-100"
                    : "border-transparent opacity-55 hover:opacity-90"
                )}
              >
                <SafeImage
                  src={img}
                  alt={`Thumbnail ${idx + 1}`}
                  sizes="80px"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
