"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

type Img = { src: string; alt: string; placeholder?: boolean };

/** Swipeable photo carousel (scroll-snap) with arrows and dots. */
export function HostelCarousel({ images, label, firstPriority }: { images: Img[]; label: string; firstPriority?: boolean }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const next = (index + dir + count) % count;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-mint" role="group" aria-roledescription="carousel" aria-label={`${label} photos`}>
      <ul ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
        {images.map((img, i) => (
          <li key={img.src} className="relative aspect-[4/3] w-full shrink-0 snap-center" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`}>
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
              priority={firstPriority && i === 0}
              unoptimized={img.src.endsWith(".svg")}
            />
          </li>
        ))}
      </ul>

      <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink-g/60 px-3.5 py-2 text-xs font-bold text-white backdrop-blur">
        <MapPin className="size-3.5" aria-hidden /> Ernakulam
      </span>

      {count > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-md transition-transform hover:scale-105">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-md transition-transform hover:scale-105">
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </>
      )}

      {images[index]?.placeholder && (
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-ink-g/60 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur">
          Photos coming soon · illustrations shown
        </span>
      )}

      {count > 1 &&
        (count <= 6 ? (
          <div className="pointer-events-none absolute bottom-4 right-4 flex gap-1.5" aria-hidden>
            {images.map((_, i) => (
              <span key={i} className={cn("h-1.5 rounded-full bg-white transition-all", i === index ? "w-6" : "w-1.5 opacity-60")} />
            ))}
          </div>
        ) : (
          <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink-g/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur" aria-live="polite">
            {index + 1} / {count}
          </span>
        ))}
    </div>
  );
}
