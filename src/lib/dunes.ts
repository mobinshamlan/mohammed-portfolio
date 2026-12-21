import type { ProjectId } from "@/lib/projects";

/**
 * The six dune ridges of the opening and the closing, drawn on a 1440 × 420
 * field and listed nearest first: one ridge per product, in the order the
 * products appear on the page. `body` is the whole ridge, `lee` the shaded
 * slip face under its crest, `crest` the crest as a share of the drawing, and
 * `tint` the product's own colour, quietened for the night.
 */
export type Ridge = {
  id: ProjectId;
  body: string;
  lee: string;
  crest: { x: number; y: number };
  /** Which side of the crest the caption sits on, so it never leaves the screen. */
  side: "left" | "right";
  tint: string;
};

export const DUNE_BOX = { width: 1440, height: 420 } as const;

export const ridges: Ridge[] = [
  {
    id: "naqah",
    body: "M-20,341 L0,340 C120,334 300,308 430,290 C470,326 520,346 600,352 C900,368 1200,350 1440,332 L1460,331 V480 H-20Z",
    lee: "M430,290 C470,326 520,346 600,352 L630,480 L250,480 Q390,380 430,290Z",
    crest: { x: 29.86, y: 69.05 },
    side: "right",
    tint: "#6a4a37",
  },
  {
    id: "gthrz",
    body: "M-20,301 L0,300 C300,296 700,268 980,236 C1015,270 1050,288 1110,294 C1250,304 1370,290 1440,282 L1460,281 V480 H-20Z",
    lee: "M980,236 C1015,270 1050,288 1110,294 L1140,480 L800,480 Q940,326 980,236Z",
    crest: { x: 68.06, y: 56.19 },
    side: "right",
    tint: "#5546a6",
  },
  {
    id: "amanah",
    body: "M-20,253 L0,252 C200,244 430,218 620,196 C660,228 700,244 770,250 C1000,262 1250,244 1440,228 L1460,227 V480 H-20Z",
    lee: "M620,196 C660,228 700,244 770,250 L800,480 L440,480 Q580,286 620,196Z",
    crest: { x: 43.06, y: 46.67 },
    side: "right",
    tint: "#7b6a3c",
  },
  {
    id: "kashta",
    body: "M-20,197 L0,196 C400,190 850,160 1180,128 C1210,158 1240,172 1290,176 C1350,180 1400,172 1440,168 L1460,167 V480 H-20Z",
    lee: "M1180,128 C1210,158 1240,172 1290,176 L1320,480 L1000,480 Q1140,218 1180,128Z",
    crest: { x: 81.94, y: 30.48 },
    side: "left",
    tint: "#96573f",
  },
  {
    id: "tammeni",
    body: "M-20,151 L0,150 C250,140 560,112 800,92 C835,120 870,134 930,138 C1100,146 1300,120 1440,112 L1460,111 V480 H-20Z",
    lee: "M800,92 C835,120 870,134 930,138 L960,480 L620,480 Q760,182 800,92Z",
    crest: { x: 55.56, y: 21.9 },
    side: "right",
    tint: "#1d5a4b",
  },
  {
    id: "nasser",
    body: "M-20,97 L0,96 C300,92 700,70 1000,52 C1030,74 1060,86 1110,90 C1250,96 1350,84 1440,78 L1460,77 V480 H-20Z",
    lee: "M1000,52 C1030,74 1060,86 1110,90 L1140,480 L820,480 Q960,142 1000,52Z",
    crest: { x: 69.44, y: 12.38 },
    side: "right",
    tint: "#62657f",
  },
];
