import React, { useMemo } from 'react';
import { linearRgbToLuminance, srgbToLinear } from '../color/oklch';
import { parseHexColor } from '../color/utils';
import AvatarSquare, { hueForSeed } from './AvatarSquare';
import { ditherCells, toPixelSquares } from './avatarPixels';

function initialsFor(name: string | null | undefined) {
  return (
    (name || '')
      .trim()
      .split(/\s+/)
      // The first letter or digit of each word, as a full code point. A
      // string index gives half of an emoji (a lone surrogate) that shows as
      // a broken character, and an emoji or a bracket is not an initial.
      .map((word) => word.match(/[\p{L}\p{N}]/u)?.[0])
      .filter((initial): initial is string => Boolean(initial))
      .slice(0, 2)
      .join('')
      .toUpperCase()
  );
}

// The relative luminance of a hex color (WCAG), from 0 (black) to 1 (white).
// Gives undefined for other formats.
function luminance(hex: string): number | undefined {
  const rgb = parseHexColor(hex);

  if (!rgb) {
    return undefined;
  }

  return linearRgbToLuminance([
    srgbToLinear(rgb.red / 255),
    srgbToLinear(rgb.green / 255),
    srgbToLinear(rgb.blue / 255),
  ]);
}

/**
 * The surface of the initials. Without it, the name picks one of eight hues.
 */
export type InitialsAvatarSurface =
  /**
   * A "#rrggbb" color from the data (for example, the dominant color of the
   * cover of a plugin). The ink is white or dark: the one with more contrast
   * on the color. A color in another format gives a hue from the name.
   */
  | { color: string }
  /** The neutral surface (for example, a plugin without a cover) */
  | 'muted';

export type InitialsAvatarProps = {
  /**
   * The name that gives the initials, for example "Jane Doe" shows "JD". It
   * also gives the hue and the pattern under the initials.
   */
  name: string | null | undefined;
  /**
   * The side in pixels. Give the size that the avatar has on the page: the
   * pattern has cells of whole pixels. Smaller avatars get relatively larger
   * text.
   */
  size: number;
  /** @default a hue from the name */
  surface?: InitialsAvatarSurface;
  /**
   * Gives the name to the screen readers. Use it only when no text near the
   * avatar has the name, for example in a stack of avatars. Without it, the
   * screen readers do not read the avatar.
   * @default false
   */
  labelled?: boolean;
};

/**
 * The initials of the name of a thing (a project, an organization, a plugin)
 * on a rounded square, over a faint pixel pattern. The name gives the hue
 * and the pattern, thus the same thing looks the same everywhere. Use it
 * when there is no image. For a person, use Avatar. When the name has no
 * letter and no digit (an empty name, an emoji), the square has no text.
 */
const InitialsAvatar = React.memo(function InitialsAvatar({
  name,
  size,
  surface,
  labelled = false,
}: InitialsAvatarProps) {
  const initials = initialsFor(name);
  const color = typeof surface === 'object' ? surface.color : undefined;
  const colorLuminance = color ? luminance(color) : undefined;

  const style = useMemo(
    () =>
      colorLuminance !== undefined
        ? ({ '--Avatar-surface': color } as React.CSSProperties)
        : undefined,
    [color, colorLuminance],
  );

  const layers = useMemo(
    () => [toPixelSquares(ditherCells(name || '', size), size)],
    [name, size],
  );

  // The contrast with white is 1.05 / (L + 0.05), with black (L + 0.05) /
  // 0.05. They are equal at L = 0.179.
  const variant =
    colorLuminance !== undefined
      ? colorLuminance > 0.179
        ? 'Avatar__square--dark-ink'
        : 'Avatar__square--light-ink'
      : surface === 'muted'
        ? 'Avatar__square--muted'
        : `Avatar__square--hue-${hueForSeed(name || '')}`;

  return (
    <AvatarSquare
      size={size}
      variant={variant}
      style={style}
      layers={layers}
      name={name}
      labelled={labelled}
    >
      {initials && (
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={size * (size < 40 ? 0.4 : 0.3)}
        >
          {initials}
        </text>
      )}
    </AvatarSquare>
  );
});

export default InitialsAvatar;
