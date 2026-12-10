import classNames from 'classnames';
import md5 from 'min-md5';
import React, { forwardRef, useCallback, useMemo, useState } from 'react';
import { Users } from '../../icons';
import Image from '../semantic/Image';
import AvatarSquare, { hueForSeed } from './AvatarSquare';
import {
  FACE_MAX_CELL,
  faceCells,
  faceOf,
  mosaicCells,
  toPixelSquares,
} from './avatarPixels';

/**
 * "small" is 20px, "regular" is 30px, "medium" is 32px, "large" is 40px,
 * "xlarge" is 48px. The regular and the large avatars have a ring, so avatars
 * in a stack stay apart. The medium avatar fills the image of a row (an
 * `EntityRow` with layout="row"). The medium and the xlarge avatars show a
 * single person, so they have no ring.
 */
export type AvatarSize = 'small' | 'regular' | 'medium' | 'large' | 'xlarge';

/** The side of each size in pixels, for example to ask an image of that size */
export const AVATAR_SIZE_IN_PIXELS: Record<AvatarSize, number> = {
  small: 20,
  regular: 30,
  medium: 32,
  large: 40,
  xlarge: 48,
};

// The ring is a border of the box, thus the image and the face are smaller
// than the box. The face has cells of whole pixels: it needs its real size.
// The CSS reads the ring from `--Avatar-ring`.
const RING_IN_PIXELS: Record<AvatarSize, number> = {
  small: 0,
  regular: 2,
  medium: 0,
  large: 3,
  xlarge: 0,
};

/** The image of the avatar: a URL, or the Gravatar image of the email */
type AvatarImage =
  /** An image URL */
  | {
      /**
       * The URL of the image. When it is missing or when it does not load,
       * the avatar shows a face.
       */
      imageUrl?: string | null;
      gravatar?: never;
    }
  /** The Gravatar image of the email */
  | {
      /**
       * Shows the Gravatar image of the email, with two image pixels for
       * each CSS pixel. When the email has no Gravatar image or when there is
       * no email, the avatar shows a face.
       */
      gravatar: true;
      imageUrl?: never;
    };

/** The person of the avatar: the name, the email and the image */
export type AvatarIdentity = AvatarImage & {
  /**
   * The name of the person, for example "Jane Doe". The screen readers read
   * it when the avatar is `labelled`.
   */
  name: string | null | undefined;
  /**
   * Picks the face and its color, thus they do not change when the name
   * changes. Falls back to the name when missing.
   */
  email?: string | null;
};

export type AvatarProps = AvatarIdentity & {
  /** @default "regular" */
  size?: AvatarSize;
  /**
   * Shows a highlight around the avatar, for example for the user that edits
   * @default false
   */
  active?: boolean;
  /**
   * Gives the name to the screen readers. Use it only when no text near the
   * avatar has the name, for example in a stack of avatars. Without it, the
   * screen readers do not read the avatar.
   * @default false
   */
  labelled?: boolean;
};

// "d=404" makes Gravatar reply with an error when the email has no image,
// thus the img calls onError and the avatar shows the face.
function gravatarUrl(email: string, pixels: number) {
  return `https://secure.gravatar.com/avatar/${md5(
    email.trim().toLowerCase(),
  )}?${new URLSearchParams({ s: String(pixels), d: '404' })}`;
}

type FaceProps = {
  seed: string;
  size: number;
  name: string | null | undefined;
  labelled: boolean;
};

// A pixel face over a faint mosaic, in the hue of the seed
function Face({ seed, size, name, labelled }: FaceProps) {
  const layers = useMemo(
    () => [
      toPixelSquares(mosaicCells(seed, size), size, FACE_MAX_CELL),
      toPixelSquares(faceCells(faceOf(seed)), size, FACE_MAX_CELL),
    ],
    [seed, size],
  );

  return (
    <AvatarSquare
      size={size}
      variant={`Avatar__square--hue-${hueForSeed(seed)}`}
      layers={layers}
      name={name}
      labelled={labelled}
    />
  );
}

/**
 * The avatar of a person. Without an image, it shows a face of pixels: the
 * email (or the name) picks it, thus a person has the same face everywhere.
 * It does not know where the person comes from. You read the name, the email
 * and the image URL and give them.
 */
const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      size = 'regular',
      active = false,
      name,
      email,
      imageUrl,
      gravatar,
      labelled = false,
    },
    ref,
  ) => {
    const url = gravatar
      ? email
        ? gravatarUrl(email, AVATAR_SIZE_IN_PIXELS[size] * 2)
        : null
      : imageUrl;

    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    const handleError = useCallback(
      (event: React.SyntheticEvent<HTMLImageElement>) => {
        setFailedUrl(event.currentTarget.src);
      },
      [],
    );

    const ring = RING_IN_PIXELS[size];
    const innerSize = AVATAR_SIZE_IN_PIXELS[size] - 2 * ring;
    const seed = email || (name?.trim() ? name : undefined);

    return (
      <div
        className={classNames(`Avatar Avatar--${size}`, {
          'is-active': active,
        })}
        style={{ '--Avatar-ring': `${ring}px` } as React.CSSProperties}
        ref={ref}
      >
        {url && failedUrl !== url ? (
          <Image
            src={url}
            alt={labelled ? name || '' : ''}
            onError={handleError}
          />
        ) : seed ? (
          <Face seed={seed} size={innerSize} name={name} labelled={labelled} />
        ) : (
          // Without an email and a name, nothing tells one person from
          // another: the avatar shows a person on the muted surface
          <>
            <AvatarSquare
              size={innerSize}
              variant="Avatar__square--muted"
              name={name}
              labelled={labelled}
            />
            <Users.UserIcon className="Avatar__person" aria-hidden />
          </>
        )}
      </div>
    );
  },
);

export default Avatar;
