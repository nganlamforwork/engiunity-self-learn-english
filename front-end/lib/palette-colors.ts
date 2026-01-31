import { cn } from "@/lib/utils";

export const paletteColors = {
  green: {
    base: "palette-green",
    bg: "bg-palette-green",
    text: "text-palette-green-foreground",
    border: "border-palette-green/20",
    lightBg: "bg-palette-green/10",
    hoverBg: "hover:bg-palette-green/20",
    icon: "text-palette-green",
    mutedText: "text-palette-green/70",
  },
  blue: {
    base: "palette-blue",
    bg: "bg-palette-blue",
    text: "text-palette-blue-foreground",
    border: "border-palette-blue/20",
    lightBg: "bg-palette-blue/10",
    hoverBg: "hover:bg-palette-blue/20",
    icon: "text-palette-blue",
    mutedText: "text-palette-blue/70",
  },
  pink: {
    base: "palette-pink",
    bg: "bg-palette-pink",
    text: "text-palette-pink-foreground",
    border: "border-palette-pink/20",
    lightBg: "bg-palette-pink/10",
    hoverBg: "hover:bg-palette-pink/20",
    icon: "text-palette-pink",
    mutedText: "text-palette-pink/70",
  },
  orange: {
    base: "palette-orange",
    bg: "bg-palette-orange",
    text: "text-palette-orange-foreground",
    border: "border-palette-orange/20",
    lightBg: "bg-palette-orange/10",
    hoverBg: "hover:bg-palette-orange/20",
    icon: "text-palette-orange",
    mutedText: "text-palette-orange/70",
  },
  primary: {
    base: "primary",
    bg: "bg-primary",
    text: "text-primary-foreground",
    border: "border-primary/20",
    lightBg: "bg-primary/10",
    hoverBg: "hover:bg-primary/20",
    icon: "text-primary",
    mutedText: "text-primary/70",
  },
  slate: {
    base: "slate-500",
    bg: "bg-slate-500",
    text: "text-white",
    border: "border-slate-500/20",
    lightBg: "bg-slate-500/10",
    hoverBg: "hover:bg-slate-500/20",
    icon: "text-slate-500",
    mutedText: "text-slate-500/70",
  }
} as const;

export type PaletteColorType = keyof typeof paletteColors;

/**
 * Utility to get a consistent set of CSS classes for a given palette color.
 * Example: palette.pink.bg -> "bg-palette-pink"
 */
export const getPaletteStyles = (color: PaletteColorType) => {
  return paletteColors[color];
};

/**
 * Utility to get combined classes for a common component pattern (e.g., a card or badge)
 */
export const getPatternStyles = (color: PaletteColorType, pattern: "card" | "badge" | "ghost") => {
  const c = paletteColors[color];
  
  switch (pattern) {
    case "card":
      return cn(
        "transition-all duration-300 border shadow-sm hover:shadow-md",
        c.lightBg,
        c.border,
        "hover:border-" + c.base
      );
    case "badge":
      return cn(c.bg, c.text, "font-bold");
    case "ghost":
      return cn(c.lightBg, c.icon, "hover:" + c.bg, "hover:" + c.text);
    default:
      return "";
  }
};
