
export const paletteColors = {
  green: {
    base: "success",
    bg: "bg-success",
    text: "text-success-foreground",
    border: "border-success/20",
    lightBg: "bg-success-subtle",
    hoverBg: "hover:bg-success/20",
    icon: "text-success",
    groupHoverText: "group-hover:text-success",
    mutedText: "text-success",
    darkText: "text-success",
  },
  blue: {
    base: "info",
    bg: "bg-info",
    text: "text-info-foreground",
    border: "border-info/20",
    lightBg: "bg-info-subtle",
    hoverBg: "hover:bg-info/20",
    icon: "text-info",
    groupHoverText: "group-hover:text-info",
    mutedText: "text-info",
    darkText: "text-info",
  },
  red: {
    base: "destructive",
    bg: "bg-destructive",
    text: "text-destructive-foreground",
    border: "border-destructive/20",
    lightBg: "bg-destructive-subtle",
    hoverBg: "hover:bg-destructive/20",
    icon: "text-destructive",
    groupHoverText: "group-hover:text-destructive",
    mutedText: "text-destructive",
    darkText: "text-destructive",
  },
  orange: {
    base: "orange",
    bg: "bg-orange",
    text: "text-orange-foreground",
    border: "border-orange/20",
    lightBg: "bg-orange-subtle",
    hoverBg: "hover:bg-orange/20",
    icon: "text-orange",
    groupHoverText: "group-hover:text-orange",
    mutedText: "text-orange",
    darkText: "text-orange",
  },
  pink: {
    base: "pink",
    bg: "bg-pink",
    text: "text-pink-foreground",
    border: "border-pink/20",
    lightBg: "bg-pink-subtle",
    hoverBg: "hover:bg-pink/20",
    icon: "text-pink",
    groupHoverText: "group-hover:text-pink",
    mutedText: "text-pink",
    darkText: "text-pink",
  },
  primary: {
    base: "primary",
    bg: "bg-primary",
    text: "text-primary-foreground",
    border: "border-primary/20",
    lightBg: "bg-primary-subtle",
    hoverBg: "hover:bg-primary/20",
    icon: "text-primary",
    groupHoverText: "group-hover:text-primary",
    mutedText: "text-primary",
    darkText: "text-primary",
  },
  purple: {
    base: "purple",
    bg: "bg-purple",
    text: "text-purple-foreground",
    border: "border-purple/20",
    lightBg: "bg-purple-subtle",
    hoverBg: "hover:bg-purple/20",
    icon: "text-purple",
    groupHoverText: "group-hover:text-purple",
    mutedText: "text-purple",
    darkText: "text-purple",
  },
  amber: {
    base: "warning", 
    bg: "bg-warning",
    text: "text-warning-foreground",
    border: "border-warning/20",
    lightBg: "bg-warning-subtle",
    hoverBg: "hover:bg-warning/20",
    icon: "text-warning",
    groupHoverText: "group-hover:text-warning",
    mutedText: "text-warning",
    darkText: "text-warning",
  },
  slate: {
    base: "muted",
    bg: "bg-muted",
    text: "text-muted-foreground",
    border: "border-muted/20",
    lightBg: "bg-muted",
    hoverBg: "hover:bg-muted/20",
    icon: "text-muted-foreground",
    groupHoverText: "group-hover:text-muted-foreground",
    mutedText: "text-muted-foreground/70",
  },
  brandPrimary: {
    base: "primary",
    bg: "bg-primary",
    text: "text-primary-foreground",
    border: "border-primary/20",
    lightBg: "bg-primary-subtle",
    hoverBg: "hover:bg-primary/20",
    icon: "text-primary",
    groupHoverText: "group-hover:text-primary",
    mutedText: "text-primary/70",
  },
  brandSecondary: {
    base: "secondary",
    bg: "bg-secondary",
    text: "text-secondary-foreground",
    border: "border-secondary/20",
    lightBg: "bg-secondary",
    hoverBg: "hover:bg-secondary/20",
    icon: "text-secondary",
    groupHoverText: "group-hover:text-secondary",
    mutedText: "text-secondary/70",
  },
  brandAccent: {
    base: "accent",
    bg: "bg-accent",
    text: "text-accent-foreground",
    border: "border-accent/20",
    lightBg: "bg-accent",
    hoverBg: "hover:bg-accent/20",
    icon: "text-accent",
    groupHoverText: "group-hover:text-accent",
    mutedText: "text-accent/70",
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