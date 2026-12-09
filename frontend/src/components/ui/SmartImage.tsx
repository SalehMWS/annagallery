import Image, { type ImageProps } from "next/image";

/** next/image that falls back gracefully when a product has no photo. */
export function SmartImage({ src, alt, ...rest }: Omit<ImageProps, "src"> & { src?: string | null }) {
  if (!src) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-bone-200 to-turq-50 text-turq-600/40">
        <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M12 4a2 2 0 0 0-2 2c0 1 .8 1.6 1.6 2L4 13.2c-.9.6-.5 1.8.5 1.8h15c1 0 1.4-1.2.5-1.8L12.4 8" />
        </svg>
      </div>
    );
  }
  return <Image src={src} alt={alt} {...rest} />;
}
