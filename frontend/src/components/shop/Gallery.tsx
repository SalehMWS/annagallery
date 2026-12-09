"use client";

import { useState } from "react";
import clsx from "clsx";
import { SmartImage } from "@/components/ui/SmartImage";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const src = images[active];

  return (
    <div className="flex flex-col-reverse gap-4 lg:sticky lg:top-28 lg:flex-row lg:self-start">
      {images.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto lg:flex-col">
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
          preload
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover transition-transform duration-300"
          style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
      </div>
    </div>
  );
}
