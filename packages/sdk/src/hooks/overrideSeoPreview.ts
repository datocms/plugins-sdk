import type { RawApiTypes, SeoFieldValue } from '@datocms/cma-client';
import { Ctx } from '../ctx/base';
import {
  isArray,
  isBoolean,
  isNullish,
  isNumber,
  isRecord,
  isString,
} from '../guardUtils.js';
import type { MaybePromise } from '../utils';

type Field = RawApiTypes.Field;
type Item = RawApiTypes.Item;
type ItemType = RawApiTypes.ItemType;

export type OverrideSeoPreviewHook = {
  /**
   * Use this function to give your own previews of an SEO field: the Google
   * result and the social cards. Use it when the website makes its own social
   * image, title or URL.
   *
   * The first argument is the preview that DatoCMS calculates from the
   * current form values, with its fallbacks. Return a list of previews: one
   * for each frontend of the website, for example production and staging. In
   * each preview, give only the keys to change: a missing key keeps the value
   * of DatoCMS. Return `undefined` or an empty list to add no preview.
   *
   * DatoCMS shows the previews of all the plugins, and the editor selects one.
   *
   * DatoCMS calls this function for the SEO fields of a record. It does not
   * call it for the SEO fields inside blocks.
   *
   * @tag presentation
   */
  overrideSeoPreview: (
    preview: SeoPreview,
    ctx: OverrideSeoPreviewCtx,
  ) => MaybePromise<SeoPreviewOverride[] | undefined>;
};

export type OverrideSeoPreviewCtx = Ctx<{
  /** The saved record, or `null` when the record was never saved */
  item: Item | null;
  /**
   * The current form values in the format of the API, as
   * `ctx.formValuesToItem` returns them. They can have changes that are not
   * saved.
   */
  formItem: Omit<Item, 'id' | 'meta'>;
  /** Whether the form has changes that are not saved */
  isFormDirty: boolean;
  /** The model of the record */
  itemType: ItemType;
  /** The SEO field of the preview */
  field: Field;
  /** The locale of the preview */
  locale: string;
  /**
   * The value of the SEO field in the form for `locale`, or `null` when the
   * field has no value
   */
  seoFieldValue: SeoFieldValue;
}>;

/** The preview of an SEO field, as DatoCMS shows it */
export type SeoPreview = {
  /** The title of the page */
  title: string | null;
  /** The description of the page */
  description: string | null;
  /** The URL of the page */
  url: string;
  /** An https URL, or `null` when the preview has no image */
  imageUrl: string | null;
  /** The kind of Twitter card */
  twitterCard: 'summary' | 'summary_large_image';
};

/**
 * A preview of an SEO field that a plugin gives. A missing key keeps the value
 * of DatoCMS.
 *
 * @see {isSeoPreviewOverride}
 */
export type SeoPreviewOverride = {
  /** The title of the page */
  title?: string | null;
  /** The description of the page */
  description?: string | null;
  /** The URL of the page */
  url?: string;
  /**
   * An https URL or a data URL of the image. Use `null` to show the preview
   * without an image.
   */
  imageUrl?: string | null;
  /** The kind of Twitter card */
  twitterCard?: 'summary' | 'summary_large_image';
  /**
   * The name of the preview, for example the name of a frontend. DatoCMS shows
   * it when the field has more than one preview, and in the note under the
   * preview. Without it, DatoCMS shows the name of the plugin.
   */
  label?: string;
  /**
   * Set it to `true` when the override comes from the saved record, not from
   * the current form values. DatoCMS then tells the editor to save the record
   * to update the preview.
   */
  savedVersionOnly?: boolean;
  /**
   * DatoCMS sorts the previews of all the plugins by ascending `rank`. If you
   * set a fixed `rank`, let the users change it in the settings form of the
   * plugin. A fixed value can clash with the value of another plugin.
   */
  rank?: number;
};

function isTwitterCard(
  value: unknown,
): value is 'summary' | 'summary_large_image' {
  return value === 'summary' || value === 'summary_large_image';
}

export function isSeoPreviewOverride(
  value: unknown,
): value is SeoPreviewOverride {
  return (
    isRecord(value) &&
    (value.title === undefined ||
      value.title === null ||
      isString(value.title)) &&
    (value.description === undefined ||
      value.description === null ||
      isString(value.description)) &&
    (value.url === undefined || isString(value.url)) &&
    (value.imageUrl === undefined ||
      value.imageUrl === null ||
      isString(value.imageUrl)) &&
    (value.twitterCard === undefined || isTwitterCard(value.twitterCard)) &&
    (isNullish(value.label) || isString(value.label)) &&
    (isNullish(value.savedVersionOnly) || isBoolean(value.savedVersionOnly)) &&
    (isNullish(value.rank) || isNumber(value.rank))
  );
}

export function isReturnTypeOfOverrideSeoPreviewHook(
  value: unknown,
): value is SeoPreviewOverride[] | undefined {
  return isNullish(value) || isArray(value, isSeoPreviewOverride);
}
