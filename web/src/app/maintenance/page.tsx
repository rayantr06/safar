import type { Metadata } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic, Lalezar } from "next/font/google";
import { MaintenanceClient } from "@/components/maintenance/maintenance-client";

// Arabic faces for the three brand roles (Pristine Script, Kumquat and
// JetBrains Mono have no Arabic glyphs). Latin fonts come from the root layout.
const arScript = Aref_Ruqaa({ weight: ["400", "700"], subsets: ["arabic"], variable: "--font-ar-script", display: "swap" });
const arUi = IBM_Plex_Sans_Arabic({ weight: ["400", "500", "600"], subsets: ["arabic"], variable: "--font-ar-ui", display: "swap" });
const arDisplay = Lalezar({ weight: "400", subsets: ["arabic"], variable: "--font-ar-display", display: "swap" });

export const metadata: Metadata = {
  title: "Maintenance",
  description:
    "Le site Safar DZ est en maintenance. Les sorties en mer, bateaux privés, jet-ski et quads à Béjaïa continuent : réservez directement sur WhatsApp au 0556 48 36 34.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <MaintenanceClient className={`${arScript.variable} ${arUi.variable} ${arDisplay.variable}`} />;
}
