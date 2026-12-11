import { describe, expect, it } from 'vitest';
import {
  isReturnTypeOfOverrideSeoPreviewHook,
  isSeoPreviewOverride,
} from '../src';

describe('isSeoPreviewOverride()', () => {
  it('accepts an override with some keys', () => {
    expect(isSeoPreviewOverride({})).toBe(true);
    expect(
      isSeoPreviewOverride({
        title: 'Hello',
        description: null,
        url: 'https://example.com/hello',
        imageUrl: 'data:image/png;base64,AAAA',
        twitterCard: 'summary_large_image',
        label: 'Staging',
        savedVersionOnly: true,
        rank: 1,
      }),
    ).toBe(true);
    expect(isSeoPreviewOverride({ imageUrl: null })).toBe(true);
  });

  it('refuses a wrong value', () => {
    expect(isSeoPreviewOverride(null)).toBe(false);
    expect(isSeoPreviewOverride({ title: 1 })).toBe(false);
    expect(isSeoPreviewOverride({ url: null })).toBe(false);
    expect(isSeoPreviewOverride({ twitterCard: 'large' })).toBe(false);
    expect(isSeoPreviewOverride({ twitterCard: null })).toBe(false);
    expect(isSeoPreviewOverride({ savedVersionOnly: 'yes' })).toBe(false);
    expect(isSeoPreviewOverride({ rank: '1' })).toBe(false);
    expect(isSeoPreviewOverride({ label: 1 })).toBe(false);
  });
});

describe('isReturnTypeOfOverrideSeoPreviewHook()', () => {
  it('accepts no preview or a list of previews', () => {
    expect(isReturnTypeOfOverrideSeoPreviewHook(undefined)).toBe(true);
    expect(isReturnTypeOfOverrideSeoPreviewHook(null)).toBe(true);
    expect(isReturnTypeOfOverrideSeoPreviewHook([])).toBe(true);
    expect(
      isReturnTypeOfOverrideSeoPreviewHook([{ label: 'Production' }, {}]),
    ).toBe(true);
  });

  it('refuses a wrong value', () => {
    expect(isReturnTypeOfOverrideSeoPreviewHook('title')).toBe(false);
    expect(isReturnTypeOfOverrideSeoPreviewHook({ title: 'Hello' })).toBe(
      false,
    );
    expect(isReturnTypeOfOverrideSeoPreviewHook([{ rank: '1' }])).toBe(false);
  });
});
