import type { PictureName } from "@/lib/pictures";
import { publicUrl } from "@/lib/site";

/** Where something hangs on the wall, in vw. `standing` things are measured from the floor. */
export type Spot = { left: number; width: number; top?: number; bottom?: number };

export type Certificate = {
  picture: PictureName;
  name: string;
  from: string;
  original: string;
  /** The frame it hangs in; see certificates.css. */
  frame: "shemagh" | "chrome" | "black" | "wood" | "thin" | "green";
  wide: Spot;
  phone: Spot;
};

export const certificates: Certificate[] = [
  {
    picture: "degree",
    name: "BSc Computer Science, with Honours",
    from: "Queen Mary University of London, 2026",
    // The classification line is covered in this copy; the original is not published.
    original: publicUrl("/images/education/degree-certificate.jpg"),
    frame: "shemagh",
    wide: { left: 36, top: 0, width: 25 },
    phone: { left: 14, top: 0, width: 72 },
  },
  {
    picture: "satr-ux-ui",
    name: "App interface design",
    from: "Satr, Tuwaiq Academy, February 2026",
    original: publicUrl("/certificates/satr-ux-ui.pdf"),
    frame: "chrome",
    wide: { left: 4, top: 3, width: 25 },
    phone: { left: 4, top: 119, width: 57 },
  },
  {
    picture: "accenture-developer-technology",
    name: "Software development",
    from: "Accenture job simulation on Forage, April 2025",
    original: publicUrl("/certificates/accenture-developer-technology.pdf"),
    frame: "black",
    wide: { left: 72, bottom: 0, width: 24 },
    phone: { left: 53, bottom: 0, width: 43 },
  },
  {
    picture: "moreton-bay-web-development",
    name: "Building a website",
    from: "Moreton Bay job simulation on Forage, April 2024",
    original: publicUrl("/certificates/moreton-bay-web-development.pdf"),
    frame: "wood",
    wide: { left: 15, bottom: 14.6, width: 15 },
    phone: { left: 9, bottom: 26.5, width: 33 },
  },
  {
    picture: "qmul-information-literacy",
    name: "Finding reliable sources",
    from: "Queen Mary University of London",
    original: publicUrl("/certificates/qmul-information-literacy.pdf"),
    frame: "thin",
    wide: { left: 83.5, top: 17.5, width: 12.5 },
    phone: { left: 67, top: 124, width: 29 },
  },
  {
    picture: "london-saudi-club-45-eid",
    name: "Thank you for volunteering",
    from: "Eid al-Fitr 2026, London Saudi Club",
    original: publicUrl("/images/certificates/london-saudi-club-45-eid.jpg"),
    frame: "green",
    wide: { left: 64.5, top: 0.5, width: 17 },
    phone: { left: 42, top: 176, width: 54 },
  },
];

/** The furniture under the certificates. Without a `phone` spot it stays off phones. */
export const furniture: { picture: PictureName; wide: Spot; phone?: Spot }[] = [
  { picture: "bench", wide: { left: 4, bottom: 0, width: 34 }, phone: { left: 4, bottom: 0, width: 62 } },
  { picture: "lamp", wide: { left: 62, bottom: 0, width: 10.5 } },
  { picture: "stool", wide: { left: 45, bottom: 0, width: 11 } },
];
