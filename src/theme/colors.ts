export const colorThemes = {
  light: {
    textPrimary: "#24231f",
    textSecondary: "#fffdf8",
    muted: "#77746b",
    paper: "#f4f1ea",
    panel: "#fffdf8",
    border: "#ddd8ca",
    orange: "#c75b36",
    sage: "#61766b",
    inputBackground: "#faf8f2",
    skeletonBackground: "#f0ede8",
    hintText: "#666",
    error: "#7d3320",
    errorBackground: "#fffbfe",
    linkPrimary: "#3c87f7",
    panelBg: "#f8f6f3",
    headingBorder: "#e0dcd5",
  },
  dark: {
    textPrimary: "#f2efe9",
    textSecondary: "#24231f",
    muted: "#b8b2a8",
    paper: "#191816",
    panel: "#24231f",
    border: "#4a453e",
    orange: "#e78a64",
    sage: "#a9bdad",
    inputBackground: "#302e2a",
    skeletonBackground: "#36332e",
    hintText: "#b8b2a8",
    error: "#ffb4a9",
    errorBackground: "#4b2421",
    linkPrimary: "#91b8ff",
    panelBg: "#1f1d1a",
    headingBorder: "#403c36",
  },
} as const;

export type ThemePalette = (typeof colorThemes)[keyof typeof colorThemes];

export const palette = colorThemes.light;
