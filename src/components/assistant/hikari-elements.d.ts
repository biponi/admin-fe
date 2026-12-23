// Custom-element type bridge for the vanilla hikari-mascots.js library
// (src/lib/hikariMascots.js) — lets <hikari-mascot>/<hikari-backdrop> typecheck as JSX.
import type { DetailedHTMLProps, HTMLAttributes } from "react";

type HikariMascotAttributes = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  version?: string;
  state?: string;
  label?: string;
  still?: string;
  occasion?: string;
};

type HikariBackdropAttributes = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  version?: string;
  look?: string;
  occasion?: string;
  fixed?: string;
};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "hikari-mascot": HikariMascotAttributes;
      "hikari-backdrop": HikariBackdropAttributes;
    }
  }
}

export {};
