/**
 * Cross-platform shadow utility for React Native Web
 * Provides both React Native shadow props and web boxShadow in one place
 */

export interface ShadowStyle {
  shadowColor?: string;
  shadowOpacity?: number;
  shadowRadius?: number;
  shadowOffset?: { width: number; height: number };
  elevation?: number;
  boxShadow?: string;
}

/**
 * Generate cross-platform shadow styles
 * @param color - Shadow color (hex or rgb)
 * @param opacity - Shadow opacity (0-1)
 * @param radius - Shadow blur radius
 * @param offset - Shadow offset {width, height}
 * @param elevation - Android elevation
 * @returns Object with both React Native and web shadow styles
 */
export const createShadow = (
  color = '#000',
  opacity = 0.1,
  radius = 10,
  offset = { width: 0, height: 3 },
  elevation = 3
): ShadowStyle => {
  // Convert hex to rgba for boxShadow
  const rgbaColor = hexToRgba(color, opacity);
  const boxShadowValue = `${offset.width}px ${offset.height}px ${radius}px ${rgbaColor}`;

  return {
    // React Native styles (for mobile)
    shadowColor: color,
    shadowOpacity: opacity,
    shadowRadius: radius,
    shadowOffset: offset,
    elevation: elevation,
    // Web style
    boxShadow: boxShadowValue,
  };
};

/**
 * Convert hex color to rgba
 */
function hexToRgba(hex: string, alpha: number): string {
  // Remove # if present
  hex = hex.replace('#', '');

  // Convert hex to RGB
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Preset shadow styles
 */
export const SHADOWS = {
  // Subtle shadow - good for cards
  subtle: createShadow('#000', 0.05, 10, { width: 0, height: 3 }, 3),

  // Medium shadow - for modals and elevated content
  medium: createShadow('#000', 0.1, 15, { width: 0, height: 5 }, 5),

  // Strong shadow - for floating buttons
  strong: createShadow('#000', 0.15, 20, { width: 0, height: 8 }, 8),

  // Colored shadow - for branded elements (green)
  success: createShadow('#4CAF50', 0.35, 10, { width: 0, height: 5 }, 5),

  // Warning shadow (orange)
  warning: createShadow('#FF9800', 0.25, 10, { width: 0, height: 4 }, 4),

  // Danger shadow (red)
  danger: createShadow('#F44336', 0.25, 10, { width: 0, height: 4 }, 4),
};
