"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { pictureSet, pictureSize, pictureUrl, type PictureName } from "@/lib/pictures";

/** One picture in the smallest copy that is sharp enough for its place. */
export function Picture({
  name,
  sizes,
  alt = "",
  className,
  style,
  priority = false,
  lazy = false,
  onReady,
}: {
  name: PictureName;
  sizes: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
  lazy?: boolean;
  /** Called once the picture can be shown without a flash. */
  onReady?: () => void;
}) {
  const { width, height, widths } = pictureSize(name);
  const img = useRef<HTMLImageElement>(null);
  const done = useRef(onReady);

  useEffect(() => {
    done.current = onReady;
  });

  // decode() waits for the download too, so this also covers a picture that loaded before the page woke up.
  useEffect(() => {
    if (!done.current) return;
    let gone = false;
    img.current?.decode().then(
      () => !gone && done.current?.(),
      () => undefined,
    );
    return () => {
      gone = true;
    };
  }, []);

  return (
    <picture className="ms-picture">
      <source type="image/avif" srcSet={pictureSet(name, "avif")} sizes={sizes} />
      <img
        ref={img}
        src={pictureUrl(name, widths[0], "webp")}
        srcSet={pictureSet(name, "webp")}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        className={className}
        style={style}
        loading={lazy ? "lazy" : undefined}
        // A picture that is swapped in must change in the same frame as its words.
        decoding={lazy ? undefined : "sync"}
        fetchPriority={priority ? "high" : undefined}
      />
    </picture>
  );
}
