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
    groupHoverText: "group-hover:text-green-700",
    mutedText: "text-palette-green/70",
    darkText: "text-green-700",
  },
  blue: {
    base: "palette-blue",
    bg: "bg-palette-blue",
    text: "text-palette-blue-foreground",
    border: "border-palette-blue/20",
    lightBg: "bg-palette-blue/10",
    hoverBg: "hover:bg-palette-blue/20",
    icon: "text-palette-blue",
    groupHoverText: "group-hover:text-blue-700",
    mutedText: "text-palette-blue/70",
    darkText: "text-blue-700",
  },
  red: {
    base: "palette-red",
    bg: "bg-palette-red",
    text: "text-palette-red-foreground",
    border: "border-palette-red/20",
    lightBg: "bg-palette-red/10",
    hoverBg: "hover:bg-palette-red/20",
    icon: "text-palette-red",
    groupHoverText: "group-hover:text-red-700",
    mutedText: "text-palette-red/70",
    darkText: "text-red-700",
  },
  orange: {
    base: "palette-orange",
    bg: "bg-palette-orange",
    text: "text-palette-orange-foreground",
    border: "border-palette-orange/20",
    lightBg: "bg-palette-orange/10",
    hoverBg: "hover:bg-palette-orange/20",
    icon: "text-palette-orange",
    groupHoverText: "group-hover:text-orange-700",
    mutedText: "text-palette-orange/70",
    darkText: "text-orange-700",
  },
  pink: {
    base: "palette-pink",
    bg: "bg-palette-pink",
    text: "text-palette-pink-foreground",
    border: "border-palette-pink/20",
    lightBg: "bg-palette-pink/10",
    hoverBg: "hover:bg-palette-pink/20",
    icon: "text-palette-pink",
    groupHoverText: "group-hover:text-pink-700",
    mutedText: "text-palette-pink/70",
    darkText: "text-pink-700",
  },
  primary: {
    base: "primary",
    bg: "bg-primary",
    text: "text-primary-foreground",
    border: "border-primary/20",
    lightBg: "bg-primary/10",
    hoverBg: "hover:bg-primary/20",
    icon: "text-primary",
    groupHoverText: "group-hover:text-primary",
    mutedText: "text-primary/70",
    darkText: "text-primary",
  },
  purple: {
    base: "palette-purple",
    bg: "bg-purple-500",
    text: "text-white",
    border: "border-purple-500/20",
    lightBg: "bg-purple-500/10",
    hoverBg: "hover:bg-purple-500/20",
    icon: "text-purple-500",
    groupHoverText: "group-hover:text-purple-700",
    mutedText: "text-purple-500/70",
    darkText: "text-purple-700",
  },
  amber: {
    base: "palette-orange", 
    bg: "bg-amber-500",
    text: "text-amber-50",
    border: "border-amber-500/20",
    lightBg: "bg-amber-500/10",
    hoverBg: "hover:bg-amber-500/20",
    icon: "text-amber-500",
    groupHoverText: "group-hover:text-amber-700",
    mutedText: "text-amber-500/70",
    darkText: "text-amber-700",
  },
  slate: {
    base: "slate-500",
    bg: "bg-slate-500",
    text: "text-white",
    border: "border-slate-500/20",
    lightBg: "bg-slate-500/10",
    hoverBg: "hover:bg-slate-500/20",
    icon: "text-slate-500",
    groupHoverText: "group-hover:text-slate-700",
    mutedText: "text-slate-500/70",
  },
  brandPrimary: {
    base: "brand-primary",
    bg: "bg-brand-primary",
    text: "text-brand-primary-foreground",
    border: "border-brand-primary/20",
    lightBg: "bg-brand-primary/10",
    hoverBg: "hover:bg-brand-primary/20",
    icon: "text-brand-primary",
    groupHoverText: "group-hover:text-brand-primary",
    mutedText: "text-brand-primary/70",
  },
  brandSecondary: {
    base: "brand-secondary",
    bg: "bg-brand-secondary",
    text: "text-brand-secondary-foreground",
    border: "border-brand-secondary/20",
    lightBg: "bg-brand-secondary/10",
    hoverBg: "hover:bg-brand-secondary/20",
    icon: "text-brand-secondary",
    groupHoverText: "group-hover:text-brand-secondary",
    mutedText: "text-brand-secondary/70",
  },
  brandAccent: {
    base: "brand-accent",
    bg: "bg-brand-accent",
    text: "text-brand-accent-foreground",
    border: "border-brand-accent/20",
    lightBg: "bg-brand-accent/10",
    hoverBg: "hover:bg-brand-accent/20",
    icon: "text-brand-accent",
    groupHoverText: "group-hover:text-brand-accent",
    mutedText: "text-brand-accent/70",
  }
} as const;

// Semantic Aliases
export const semanticPalette = {
  success: paletteColors.green,
  warning: paletteColors.amber,
  error: paletteColors.red,
  info: paletteColors.blue,
  primary: paletteColors.primary,
} as const;

export const fullPalette = {
  ...paletteColors,
  ...semanticPalette,
};

export type PaletteColorType = keyof typeof fullPalette;

/**
 * Utility to get a consistent set of CSS classes for a given palette color.
 * Example: palette.red.bg -> "bg-palette-red"
 */
export const getPaletteStyles = (color: PaletteColorType) => {
  return (fullPalette as any)[color] as typeof paletteColors.green;
};