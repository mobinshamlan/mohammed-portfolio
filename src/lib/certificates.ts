import type { Crop, PictureName } from "@/lib/pictures";
import { publicUrl } from "@/lib/site";

/** Where something hangs on the wall, in vw. `standing` things are measured from the floor. */
export type Spot = { left: number; width: number; top?: number; bottom?: number };

/**
 * The frames, one for each certificate, and where the paper goes in each:
 * [left, top, width, height], in parts of the frame's own picture.
 */
export const frames = {
  /** The degree: a padded roll of shemagh. */
  "frame-shemagh": [0.1414, 0.1093, 0.7173, 0.7814],
  /** Tuwaiq is in Riyadh: gold, stepped like a Najdi roof. */
  "frame-najdi": [0.1303, 0.1658, 0.7394, 0.6684],
  /** Brighton: four sticks of seaside rock. */
  "frame-rock": [0.1473, 0.1129, 0.7055, 0.7743],
  /** App design is all shine: chrome foil, blown up like a balloon. */
  "frame-foil": [0.1512, 0.19, 0.6975, 0.62],
  /** Mirror tiles, with some of the paper's own purple. */
  "frame-mirror": [0.1061, 0.1378, 0.7878, 0.7245],
  /** Moreton Bay: a wave all the way round. */
  "frame-wave": [0.1274, 0.1622, 0.7452, 0.6757],
  /** Finding reliable sources: four books, each asking one question. */
  "frame-books": [0.1491, 0.1871, 0.7017, 0.6259],
  /** Eid: a string of prayer beads. */
  "frame-beads": [0.1208, 0.157, 0.7585, 0.6859],
} satisfies Partial<Record<PictureName, Crop>>;

export type FrameName = keyof typeof frames;

export type Certificate = {
  picture: PictureName;
  name: string;
  from: string;
  original: string;
  frame: FrameName;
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
    frame: "frame-shemagh",
    wide: { left: 36.2, top: 0, width: 25.6 },
    phone: { left: 14, top: 0, width: 72 },
  },
  {
    picture: "tuwaiq-ai-bootcamp",
    name: "AI Bootcamp using Meta Tools",
    from: "Tuwaiq Academy, November 2026",
    // The ID and the codes that lead to it are removed from this copy; the original is not published.
    original: publicUrl("/images/certificates/tuwaiq-ai-bootcamp.jpg"),
    frame: "frame-najdi",
    wide: { left: 4, top: 1.6, width: 29 },
    phone: { left: 4, top: 123, width: 74 },
  },
  {
    picture: "kings-general-english",
    name: "General English",
    from: "Kings Brighton, November 2022",
    // The class level line is taken out of this copy; the original is not published.
    original: publicUrl("/images/certificates/kings-general-english.jpg"),
    frame: "frame-rock",
    wide: { left: 82.5, top: 20.5, width: 13.5 },
    phone: { left: 57, top: 199, width: 39 },
  },
  {
    picture: "satr-ux-ui",
    name: "App interface design",
    from: "Satr, Tuwaiq Academy, February 2026",
    original: publicUrl("/certificates/satr-ux-ui.pdf"),
    frame: "frame-foil",
    wide: { left: 4.6, bottom: 14.2, width: 15.6 },
    phone: { left: 4, top: 204, width: 47 },
  },
  {
    picture: "accenture-developer-technology",
    name: "Software development",
    from: "Accenture job simulation on Forage, April 2025",
    original: publicUrl("/certificates/accenture-developer-technology.pdf"),
    frame: "frame-mirror",
    wide: { left: 72, bottom: 0, width: 24 },
    phone: { left: 53, bottom: 0, width: 43 },
  },
  {
    picture: "moreton-bay-web-development",
    name: "Building a website",
    from: "Moreton Bay job simulation on Forage, April 2024",
    original: publicUrl("/certificates/moreton-bay-web-development.pdf"),
    frame: "frame-wave",
    wide: { left: 20.9, bottom: 14.2, width: 13.7 },
    phone: { left: 11, bottom: 19.6, width: 33 },
  },
  {
    picture: "qmul-information-literacy",
    name: "Finding reliable sources",
    from: "Queen Mary University of London",
    original: publicUrl("/certificates/qmul-information-literacy.pdf"),
    frame: "frame-books",
    wide: { left: 82.5, top: 1.5, width: 13.5 },
    phone: { left: 64, top: 287, width: 30 },
  },
  {
    picture: "london-saudi-club-45-eid",
    name: "Thank you for volunteering",
    from: "Eid al-Fitr 2026, London Saudi Club",
    original: publicUrl("/images/certificates/london-saudi-club-45-eid.jpg"),
    frame: "frame-beads",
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
