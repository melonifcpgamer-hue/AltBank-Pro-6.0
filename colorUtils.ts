/**
 * Calculates the relative luminance of a color.
 * @param hex - The hex color string (e.g., "#ffffff" or "ffffff").
 * @returns The relative luminance value (0 to 1).
 */
export function getLuminance(hex: string): number {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const a = [r, g, b].map(v => {
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

/**
 * Determines the best contrast color (black or white) for a given background color.
 * @param bgColor - The hex background color string.
 * @returns Either "#ffffff" or "#000000".
 */
export function getContrastColor(bgColor: string): string {
  // If the color is invalid or too short, default to black
  if (!bgColor || bgColor.length < 6) return '#000000';
  
  const luminance = getLuminance(bgColor);
  // Standard threshold is 0.179, but 0.5 is often used for simpler "light vs dark"
  return luminance > 0.5 ? '#000000' : '#ffffff';
}

/**
 * Returns a Tailwind-compatible text color class based on background luminance.
 * @param bgColor - The hex background color string.
 * @returns "text-white" or "text-black".
 */
export function getContrastClass(bgColor: string): string {
    if (!bgColor || bgColor.length < 6) return 'text-slate-800';
    const luminance = getLuminance(bgColor);
    return luminance > 0.5 ? 'text-slate-900' : 'text-white';
}
