import { publicUrl } from "@/lib/site";

export const contact = {
  email: "mohabinshamlan@gmail.com",
  linkedin: "https://www.linkedin.com/in/mohammed-bin-shamlan",
  github: "https://github.com/mobinshamlan",
  /** This address never changes: a new CV replaces public/cv.pdf. Take the phone number out first. */
  cv: publicUrl("/cv.pdf"),
} as const;
