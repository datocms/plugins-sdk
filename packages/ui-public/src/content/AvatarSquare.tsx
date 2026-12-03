import classNames from 'classnames';
import React from 'react';
import generateColorMapper from '../color/generateColorMapper';
import { type PixelSquare, pathsByOpacity } from './avatarPixels';

/**
 * A hue number, not a color: the CSS gives the surface and the ink of each
 * hue from the semantic tokens, thus the colors change with the color scheme.
 */
export const hueForSeed = generateColorMapper([
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
] as const);

type AvatarSquareProps = {
  /** The side in pixels. The drawing has whole-pixel cells of this size. */
  size: number;
  /** The modifier of `Avatar__square` that gives the colors */
  variant: string;
  style?: React.CSSProperties;
  /** The layers of the drawing, from the bottom to the top */
  layers?: readonly (readonly PixelSquare[])[];
  name: string | null | undefined;
  labelled: boolean;
  children?: React.ReactNode;
};

/**
 * The rounded square of the avatars without an image, and its drawing in
 * the ink of the square. It is internal: InitialsAvatar and Avatar use it.
 */
export default function AvatarSquare({
  size,
  variant,
  style,
  layers = [],
  name,
  labelled,
  children,
}: AvatarSquareProps) {
  return (
    // No viewBox: the user units are pixels, thus the cells of the drawing
    // have whole pixels and sharp edges. The CSS clips the corners with the
    // radius token (see styles/blocks/_Avatar.css).
    <svg
      width={size}
      height={size}
      className={classNames('Avatar__square', variant)}
      style={style}
      role={labelled ? 'img' : undefined}
      aria-label={labelled ? name || undefined : undefined}
      aria-hidden={labelled ? undefined : true}
    >
      <rect width="100%" height="100%" />
      {layers
        .flatMap((squares) => pathsByOpacity(squares))
        .map(({ opacity, d }) => (
          <path key={d} d={d} fillOpacity={opacity} />
        ))}
      {children}
    </svg>
  );
}
