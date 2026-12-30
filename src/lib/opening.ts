import type { PictureName } from "@/lib/pictures";
import { projectById } from "@/lib/projects";
import { shuffle } from "@/lib/random";

/** The opening's pictures: who he is, mixed with the things he made. */
export type Frame = {
  picture: PictureName;
  words: [string, string];
  /** How wide the letters of each half of his name are cut: 0 is tall and narrow, 1 is short and wide. */
  first: number;
  last: number;
  /** One colour that is really in the picture. It fills the page when the picture stops. Light enough for black words. */
  colour: string;
};

/** Gthrz is for any gathering, so it has a few pictures. They take turns: one in each round. */
const gatherings: Frame[] = [
  { picture: "look-gthrz", first: 1, last: 1, colour: projectById.gthrz.colour },
  { picture: "pizza", first: 0.4, last: 0.9, colour: "#f6c566" },
  { picture: "coffee", first: 0.9, last: 0.2, colour: "#dfae3e" },
  { picture: "cake", first: 0.6, last: 1, colour: projectById.gthrz.colour },
].map((frame) => ({ ...frame, words: ["plans the gathering,", "hides the address"] }) as Frame);

export const frames: Frame[] = [
  { picture: "childhood", words: ["grew up in", "Saudi Arabia"], first: 1, last: 0, colour: "#ff5a4a" },
  { picture: "canal", words: ["software engineer,", "builds AI products"], first: 0, last: 0.6, colour: "#9cc0f5" },
  { picture: "look-naqah", words: ["taught an AI to phone", "camel ranchers"], first: 0, last: 1, colour: projectById.naqah.colour },
  { picture: "graduation", words: ["computer science", "in London"], first: 0.55, last: 0.35, colour: "#5b93ee" },
  { picture: "phonebox", words: ["called London", "home"], first: 0.3, last: 0, colour: "#f0463c" },
  { picture: "bridge", words: ["works in Arabic", "and English"], first: 0.1, last: 0.8, colour: "#f4a3ad" },
  { picture: "look-nasser", words: ["made a composer", "his own site"], first: 1, last: 0.6, colour: projectById.nasser.colour },
  { picture: "look-amanah", words: ["gives lost things", "back"], first: 0, last: 0.4, colour: projectById.amanah.colour },
  { picture: "shemagh", words: ["based in", "Riyadh"], first: 0.8, last: 0.5, colour: "#e8b8b5" },
  { picture: "look-kashta", words: ["knows the best night", "to camp"], first: 0.7, last: 1, colour: projectById.kashta.colour },
  { picture: "look-tammeni", words: ["tells parents how", "school went"], first: 0.2, last: 0, colour: projectById.tammeni.colour },
  ...gatherings,
];

/** The gatherings still to come. All four are shown before one comes back. */
let waiting: Frame[] = [];

/** One round of the opening, in a new order each time: where each of its pictures is in `frames`. */
export function round() {
  if (!waiting.length) waiting = shuffle(gatherings);
  const turn = waiting.pop();
  return shuffle(frames.flatMap((frame, at) => (gatherings.includes(frame) && frame !== turn ? [] : [at])));
}

/** Whether two colours look like one. Two reds in a row would hide that the picture changed. */
export function alike(a: string, b: string) {
  const parts = (colour: string) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
  const other = parts(b);
  return Math.hypot(...parts(a).map((part, i) => part - other[i])) < 90;
}
