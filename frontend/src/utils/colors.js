export const COLOR_SWATCHES = {
  black: { hex: "#1b1a18", label: "Black" },
  white: { hex: "#fcfbf8", label: "White", light: true },
  gray: { hex: "#8e8c87", label: "Gray" },
  beige: { hex: "#d8cbb8", label: "Beige", light: true },
  navy: { hex: "#1f304d", label: "Navy" },
  brown: { hex: "#6f4e37", label: "Brown" },
  blue: { hex: "#3d6fa8", label: "Blue" },
  red: { hex: "#a83636", label: "Red" },
  green: { hex: "#3a6b52", label: "Green" },
  yellow: { hex: "#d4a83b", label: "Yellow", light: true },
  pink: { hex: "#d48a9c", label: "Pink" },
  orange: { hex: "#c96e36", label: "Orange" },
  purple: { hex: "#6b4c7a", label: "Purple" },
};

export const COLOR_LIST = Object.keys(COLOR_SWATCHES);

export const SEASONS = ["All", "Spring", "Summer", "Autumn", "Winter"];

export const STYLES = ["Casual", "Formal", "Sport", "Elegant"];

export function getColorMeta(color) {
  if (!color) return { hex: "#c5c1b8", label: "Unknown", light: false };
  const key = color.trim().toLowerCase();
  return COLOR_SWATCHES[key] || { hex: "#c5c1b8", label: color, light: false };
}
