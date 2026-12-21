import { publicUrl } from "@/lib/site";

/* Paths go through publicUrl because unoptimized next/image does not add basePath. */

/** The childhood photograph that opens the Education route. Shown in its own colours. */
export const childhood = {
  src: publicUrl("/images/childhood/childhood.jpg"),
  alt: "Mohammed as a child, wearing a white thobe and a red-and-white shemagh with a black agal.",
  width: 900,
  height: 1124,
} as const;

/**
 * Display copy of the QMUL award. The classification line is covered in this copy
 * only; the original document is not published.
 */
export const degree = {
  src: publicUrl("/images/education/degree-certificate.jpg"),
  width: 1131,
  height: 1600,
  alt: "Queen Mary University of London award certificate, Bachelor of Science with Honours in Computer Science.",
} as const;
