import sizes from "./pictures.json";
import { publicUrl } from "@/lib/site";

/** Every picture in public/pictures/, made by scripts/make-pictures.mjs. */
export type PictureName = keyof typeof sizes;

/** The part of a picture to show: [left, top, width, height], in parts of the whole. */
export type Crop = readonly [number, number, number, number];

export function pictureSize(name: PictureName) {
  return sizes[name];
}

export function pictureUrl(name: PictureName, width: number, type: "avif" | "webp") {
  return publicUrl(`/pictures/${name}-${width}.${type}`);
}

export function pictureSet(name: PictureName, type: "avif" | "webp") {
  return sizes[name].widths.map((w) => `${pictureUrl(name, w, type)} ${w}w`).join(", ");
}

/** Width over height of a picture once it is cut. */
export function cropRatio(name: PictureName, [, , w, h]: Crop) {
  const { width, height } = sizes[name];
  return (w * width) / height / h;
}

/** A cut picture is a box with the whole picture moved around inside it. */
export function cropStyle([x, y, w, h]: Crop) {
  return {
    width: `${100 / w}%`,
    height: `${100 / h}%`,
    left: `${(-x / w) * 100}%`,
    top: `${(-y / h) * 100}%`,
  };
}

/**
 * How each picture may be cut: only the interesting part, never empty space.
 * One is picked at random each time the picture is shown.
 */
const crops: Partial<Record<PictureName, readonly Crop[]>> = {
  night: [[0, 0.28, 0.75, 0.7], [0, 0.3, 1, 0.36], [0.18, 0.4, 0.54, 0.5]],
  canal: [[0, 0.3, 1, 0.42], [0.2, 0.4, 0.6, 0.5], [0.1, 0.3, 0.9, 0.68]],
  bridge: [[0.3, 0.34, 0.62, 0.5], [0.15, 0.02, 0.8, 0.7], [0.3, 0.34, 0.65, 0.31]],
  lights: [[0.25, 0.2, 0.55, 0.6], [0.1, 0.16, 0.8, 0.4], [0.22, 0.04, 0.62, 0.8]],
  graduation: [[0.18, 0.12, 0.64, 0.5], [0.12, 0.1, 0.76, 0.86], [0.1, 0.14, 0.8, 0.4]],
  childhood: [[0, 0, 1, 1], [0.12, 0, 0.76, 0.74], [0.02, 0, 0.96, 0.7]],
  "close-naqah": [[0.05, 0.1, 0.9, 0.6], [0, 0, 1, 1]],
  "close-kashta": [[0, 0, 1, 1], [0, 0.2, 1, 0.5]],
  "close-gthrz": [[0, 0, 1, 0.9], [0, 0.06, 1, 0.82]],
  "close-nasser": [[0, 0, 1, 1], [0, 0.1, 1, 0.55]],
  pizza: [[0.05, 0.04, 0.88, 0.7], [0.18, 0.44, 0.72, 0.26]],
  coffee: [[0.18, 0.16, 0.6, 0.5], [0.14, 0.14, 0.72, 0.8]],
  cake: [[0.17, 0.22, 0.66, 0.48], [0.14, 0.2, 0.72, 0.76]],
  phonebox: [[0.2, 0.07, 0.58, 0.88], [0.22, 0.07, 0.56, 0.44]],
  shemagh: [[0.1, 0.1, 0.6, 0.8], [0, 0.2, 1, 0.6]],
  "look-naqah": [[0.06, 0.24, 0.9, 0.62], [0.4, 0.24, 0.56, 0.42]],
  "look-amanah": [[0.22, 0.12, 0.58, 0.78], [0.28, 0.14, 0.5, 0.36]],
  "look-gthrz": [[0.2, 0.14, 0.62, 0.46], [0.15, 0.12, 0.7, 0.84]],
  "look-kashta": [[0, 0.46, 1, 0.5], [0, 0.06, 1, 0.88]],
  "look-tammeni": [[0.1, 0.13, 0.84, 0.74], [0.12, 0.46, 0.66, 0.4]],
  "look-nasser": [[0, 0.2, 1, 0.56], [0.3, 0.2, 0.6, 0.56]],
};

const whole: readonly Crop[] = [[0, 0, 1, 1]];

export function cropsOf(name: PictureName) {
  return crops[name] ?? whole;
}
