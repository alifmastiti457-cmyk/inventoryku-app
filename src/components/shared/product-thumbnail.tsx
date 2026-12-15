import { Package } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../utils/cn";

interface ProductThumbnailProps {
  alt: string;
  className?: string;
  src?: string;
}

const resolveAssetUrl = (src?: string): string | undefined => {
  if (!src) {
    return undefined;
  }
  const base = import.meta.env.BASE_URL;
  if (src.startsWith("/") && base && base !== "/" && base !== "./") {
    return `${base}${src.slice(1)}`;
  }
  return src;
};

export const ProductThumbnail = ({
  src,
  alt,
  className,
}: ProductThumbnailProps) => {
  const resolvedSrc = resolveAssetUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const imgEl = imgRef.current;
    if (!(resolvedSrc && imgEl)) {
      return;
    }

    const handleError = () => {
      setFailedSrc(resolvedSrc);
    };

    imgEl.addEventListener("error", handleError);
    return () => {
      imgEl.removeEventListener("error", handleError);
    };
  }, [resolvedSrc]);

  if (!resolvedSrc || failedSrc === resolvedSrc) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5DDD3] bg-[#F8F5F0] text-[#9A8F89]",
          className
        )}
      >
        <Package className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5DDD3] bg-white p-0.5 shadow-2xs",
        className
      )}
    >
      <img
        alt={alt}
        className="h-full w-full rounded-[9px] object-contain"
        decoding="async"
        height={36}
        ref={imgRef}
        src={resolvedSrc}
        width={36}
      />
    </div>
  );
};
