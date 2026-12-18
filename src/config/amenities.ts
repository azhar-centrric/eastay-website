import { CigaretteOff, Droplets, ShieldCheck, Snowflake, Sofa, Sparkles, Utensils, WashingMachine, Wifi, Zap, type LucideIcon } from "lucide-react";

export type Amenity = { title: string; text: string; icon: LucideIcon; tone?: "green" | "dark" };

/** Shown in the amenities grid. The first two render as large feature cards. */
export const amenities: Amenity[] = [
  { title: "AC rooms", text: "Cool, comfortable AC rooms through every season, with non-AC options at Vennala.", icon: Snowflake, tone: "green" },
  { title: "High-speed Wi-Fi", text: "Stay connected for work, study and streaming.", icon: Wifi, tone: "dark" },
  { title: "Laundry", text: "Simple, regular laundry support for daily life.", icon: WashingMachine },
  { title: "24x7 water", text: "Round-the-clock supply, without the wait.", icon: Droplets },
  { title: "Power backup", text: "Backup support to keep your routine on track.", icon: Zap },
  { title: "Security / CCTV", text: "CCTV coverage and a secure, watched property.", icon: ShieldCheck },
  { title: "Kitchen facility", text: "A shared kitchen for everyday meals and snacks.", icon: Utensils },
  { title: "Housekeeping", text: "Regular cleaning of common spaces.", icon: Sparkles },
  { title: "Public spaces", text: "Shared areas to relax, meet people and unwind.", icon: Sofa },
  { title: "No smoking, no drinking", text: "A clear, comfortable environment for all residents.", icon: CigaretteOff },
];
