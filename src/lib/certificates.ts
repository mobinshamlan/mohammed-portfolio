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
  frame: "shemagh" | "chrome" | "black" | "wood" | "thin" | "green" | "brass" | "plum";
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
    picture: "tuwaiq-ai-bootcamp",
    name: "AI Bootcamp using Meta Tools",
    from: "Tuwaiq Academy, November 2026",
    // The ID and the codes that lead to it are removed from this copy; the original is not published.
    original: publicUrl("/images/certificates/tuwaiq-ai-bootcamp.jpg"),
    frame: "brass",
    wide: { left: 4, top: 2, width: 28 },
    phone: { left: 4, top: 123, width: 74 },
  },
  {
    picture: "kings-general-english",
    name: "General English",
    from: "Kings Brighton, November 2022",
    // The class level line is taken out of this copy; the original is not published.
    original: publicUrl("/images/certificates/kings-general-english.jpg"),
    frame: "plum",
    wide: { left: 82.5, top: 20.5, width: 13.5 },
    phone: { left: 57, top: 199, width: 39 },
  },
  {
    picture: "satr-ux-ui",
    name: "App interface design",
    from: "Satr, Tuwaiq Academy, February 2026",
    original: publicUrl("/certificates/satr-ux-ui.pdf"),
    frame: "chrome",
    wide: { left: 5.3, bottom: 14.2, width: 15.3 },
    phone: { left: 4, top: 204, width: 47 },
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
    wide: { left: 21.6, bottom: 14.2, width: 13.8 },
    phone: { left: 11, bottom: 19.6, width: 33 },
  },
  {
    picture: "qmul-information-literacy",
    name: "Finding reliable sources",
    from: "Queen Mary University of London",
    original: publicUrl("/certificates/qmul-information-literacy.pdf"),
    frame: "thin",
    wide: { left: 82.5, top: 1.5, width: 13.5 },
    phone: { left: 64, top: 287, width: 30 },
  },
  {
    picture: "london-saudi-club-45-eid",
    name: "Thank you for volunteering",
    from: "Eid al-Fitr 2026, London Saudi Club",
    original: publicUrl("/images/certificates/london-saudi-club-45-eid.jpg"),
    frame: "green",
    wide: { left: 63.5, top: 0.5, width: 17 },
    phone: { left: 4, top: 275, width: 54 },
  },
];

/** What stands under the certificates: the suitcases he moved with, his gown, cap and shemagh, and where he studied. Without a `phone` spot it stays off phones. */
export const furniture: { picture: PictureName; wide: Spot; phone?: Spot }[] = [
  { picture: "suitcases", wide: { left: 4, bottom: 0, width: 34 }, phone: { left: 4, bottom: 0, width: 47 } },
  { picture: "coat-stand", wide: { left: 59.2, bottom: 0, width: 11.7 } },
  { picture: "stool", wide: { left: 45, bottom: 0, width: 11 } },
];
