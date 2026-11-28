// Safar DZ — Utility: cn() helper
// Combines clsx + tailwind-merge for conditional class names

import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The brand typography utilities in src/app/globals.css (`text-safar-*`) set
// font size, not color. Out of the box tailwind-merge reads any unknown
// `text-*` class as a text color, so `text-white` would drop
// `text-safar-button-md` (and the other way round). Register them as font sizes.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "safar-heading-xl",
            "safar-heading-lg",
            "safar-heading-md",
            "safar-heading-sm",
            "safar-heading-adventure",
            "safar-body-lg",
            "safar-body-md",
            "safar-body-sm",
            "safar-button-lg",
            "safar-button-md",
            "safar-button-sm",
            "safar-caption-md",
            "safar-caption-sm",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
