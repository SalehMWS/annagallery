"use client";

import { useState } from "react";
import clsx from "clsx";
import { SmartImage } from "@/components/ui/SmartImage";
import { faNum } from "@/lib/format";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  return (
    <>
      <SwipeGallery images={images} name={name} />
      <DesktopGallery images={images} name={name} />
    </>
  );
}

/** Phones & tablets: full-width swipeable photos with page dots. */
function SwipeGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="relative -mx-4 sm:mx-0 lg:hidden">
      <div
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto sm:rounded-4xl"
        onScroll={(e) => {
          const el = e.currentTarget;
          setActive(Math.round(Math.abs(el.scrollLeft) / el.clientWidth)); // RTL scrollLeft is negative
        }}
      >
        {images.map((img, i) => (
          <div key={img + i} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-bone-200">
            <SmartImage src={img} alt={i === 0 ? name : ""} fill preload={i === 0} sizes="(min-width: 640px) 90vw, 100vw" className="object-cover" />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
            {images.map((img, i) => (
              <span key={img + i} className={clsx("h-1.5 rounded-full bg-white shadow transition-all", i === active ? "w-6" : "w-1.5 opacity-60")} />
            ))}
          </div>
          <span className="absolute top-4 left-4 rounded-full bg-ink/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            {faNum(active + 1)} / {faNum(images.length)}
          </span>
        </>
      )}
    </div>
  );
}

function DesktopGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const src = images[active];

  return (
    <div className="sticky top-28 hidden gap-4 self-start lg:flex">
      {images.length > 1 && (
        <div className="no-scrollbar flex flex-col gap-3 overflow-y-auto">
          {images.map((img, i) => (
            <button
              key={img + i}
              onClick={() => setActive(i)}
              className={clsx(
                "relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-2xl ring-2 transition",
                i === active ? "ring-turq-500" : "ring-transparent opacity-70 hover:opacity-100",
              )}
              aria-label={`تصویر ${i + 1}`}
            >
              <SmartImage src={img} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div
        className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-4xl bg-bone-200"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <SmartImage
          src={src}
          alt={name}
          fill
          loading="eager"
          sizes="45vw"
          className="object-cover transition-transform duration-300"
          style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
      </div>
    </div>
  );
}
