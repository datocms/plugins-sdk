# datocms-plugin-sdk

## 3.1.0

### New

- **`overrideSeoPreview`: new hook, give your own previews of an SEO field**
  
  Use it when the website makes its own social image, title or URL. The hook gets the preview that DatoCMS calculates from the form, and returns a list of previews: one for each frontend, for example production and staging. DatoCMS shows the previews of all the plugins, and the editor selects one.
  
  - In each preview, a missing key keeps the value of DatoCMS. `imageUrl` takes an https URL or a data URL, and `null` removes the image.
  - `label` names the preview. Without it, DatoCMS shows the name of the plugin.
  - `savedVersionOnly: true` says that the preview comes from the saved record: DatoCMS tells the editor to save the record to update it.
  - `undefined` or an empty list adds no preview.
  - DatoCMS calls the hook for the SEO fields of a record, not for the SEO fields inside blocks.
  
  ```ts
  connect({
    async overrideSeoPreview(preview, ctx) {
      if (!ctx.item) return undefined;
  
      return [
        {
          label: 'Production',
          url: `https://www.example.com/blog/${ctx.item.attributes.slug}`,
          imageUrl: `https://www.example.com/og/${ctx.item.id}.png`,
          savedVersionOnly: true,
        },
      ];
    },
  });
  ```

## 3.0.0

The only breaking change is the names of the icons. See [From 2.x to 3](https://www.datocms.com/docs/plugin-sdk/upgrading-to-v3).

### Breaking

- The `icon` of a plugin takes the name of a [Lucide icon](https://lucide.dev/icons), not of a Font Awesome icon: the main navigation tabs, the items of the content and settings sidebars, the asset sources, the custom marks of Structured Text, and the dropdown actions and their groups. The new `LucideIconIdentifier` type lists the names, and `AwesomeFontIconIdentifier` goes away. A custom SVG (`SvgDefinition`) and, where the SDK accepts it, an emoji (`EmojiDefinition`) work as before. To update a plugin, find the Lucide icon with the same meaning and give its name (for example `"zap"` for the old `"bolt"`, `"search"` for `"magnifying-glass"`). DatoCMS keeps drawing the Font Awesome names of the plugins built on an older SDK.

### New

- **Load records and assets by ID.** Three new methods of `ctx` load a whole list in one call. Each result is an array with the order and the length of the input, with `null` for an entry that does not exist or that the user cannot read. An older DatoCMS does not have them: check that the method is defined before you call it. See [Loading records and assets](https://www.datocms.com/docs/plugin-sdk/loading-records-and-assets).
  - `ctx.loadItems(itemIds)`: the records, for example the records of the value of a link field. The ID of a block works too.
  - `ctx.loadUploads(uploadIds)`: the assets of the Media Area, for example the assets of the value of a file or gallery field.
  - `ctx.loadItemPresentationInfo(itemsOrIds, options)`: how DatoCMS presents the records in its lists: the title, the image, the model, the status, the validity and the path of the page of the record.
- `ctx.openItemFormSidebar(sidebarId, { parameters })`: a plugin opens one of its sidebars of the record form. The sidebar receives the parameters in `ctx.parameters`. Available wherever the item form methods are.
- `ctx.ui` has the date settings of the user: `dateFormat` (a `date-fns` pattern, such as `dd/MM/yyyy`), `timezone` (an IANA time zone, such as `Europe/Rome`) and `twentyFourHour`.
- `ctx.openConfirm` takes `explicitConfirmation: { label, confirmString }` (the user must type `confirmString`) and `acknowledgement` (the label of a switch that the user must turn on). An older DatoCMS ignores them.
- `connect()` sends the key presses that the plugin does not handle to DatoCMS, so the shortcuts of the app (⌘K, the `G` chords, `?`) also work while a plugin has the focus. A plugin handles a key when it calls `preventDefault()` on the `keydown` event. In a text field, only the keys with ⌘ or Ctrl go to DatoCMS. An Escape that the plugin does not prevent closes the dialog around the plugin.
- The actions of `itemFormDropdownActions`, `itemsDropdownActions`, `uploadsDropdownActions` and `schemaItemTypeDropdownActions` also show in the command palette of DatoCMS.

## 2.5.0

### Minor Changes

- b3e97d8: New `ctx.rootFontSize`: the font size of the host's `<html>` element, in CSS pixels. The host steps it with the viewport width (14.4, 15 or 16 px), and the SDK runtime now mirrors it onto the plugin's `<html>`, so `rem` units and every rem-based token (`--font-size-*`, `--spacing-*`) measure the same inside the frame as in the surrounding UI.

### Patch Changes

- b3e97d8: Faster host → plugin messaging in Chromium. Chrome deliberately slows the deserialization of cross-origin messages of 16 KB or more when `event.data` is read before `event.origin` (it re-deserializes the payload 4-8 times to mask timing), and Penpal 4 reads `data` first. The SDK now registers a capture-phase `message` listener that reads `event.origin` before Penpal runs, which makes every host message take the fast path: a 266 KB ctx went from ~7 ms to ~1 ms per message in Chrome. Firefox and Safari deserialize eagerly and are unaffected.

## 2.4.2

### Patch Changes

- 8c7a2cd: Move to `datocms-structured-text-utils` 6.x, so you don't end up with two copies of it
  
  If your plugin already depends on `datocms-structured-text-utils` 6.x, you have
  been getting a second copy of it — a 5.x one — tucked under datocms-plugin-sdk,
  because we asked for `^5`. Two copies mean a bigger bundle and two versions of
  types that should be one. This release asks for `^6` instead, and the duplicate
  goes away.
  
  Nothing to do on your side, and nothing changes at runtime: 6.0.0 of that package
  was a version bump and nothing else, so every type and helper is exactly what it
  was before.

## 2.4.1

### Patch Changes

- c0a01a4: Actually deliver the asset metadata change 2.4.0 announced
  
  2.4.0 said every upload reaching a plugin would arrive in the shape its type
  describes — `alt`, `title` and `custom_data` keyed by locale. It didn't: on
  2.4.0 uploads arrive exactly as they did on 2.3.0.
  
  This release delivers it. Upgrade to get what 2.4.0 described; nothing beyond
  the version bump is needed.

## 2.4.0

### Minor Changes

- 2fc8b38: Fix the metadata shape of the assets handed to plugins
  
  On some projects the host was sending asset metadata in a shape the SDK types
  don't describe, so `upload.attributes.default_field_metadata.alt[locale]` read
  `undefined`. Every upload a plugin receives now matches its type: `alt`, `title`
  and `custom_data` keyed by locale, `focal_point` and `poster_time` as single
  per-asset values.
  
  Plugins on an older SDK keep getting what they get today, so upgrading is what
  picks the fix up — nothing breaks by staying put.
  
  `renderAssetSource`'s `ctx.select()` accepts `default_field_metadata` in that
  same shape now, so you can pass back what you read. The older shape, one hash
  per locale, still works.

## 2.3.0

### Minor Changes

- 7b6d352: Track `@datocms/cma-client` 6.x, and say `RawApiTypes` instead of the legacy `SchemaTypes` alias
  
  The dependency on `@datocms/cma-client` moves from `^5.0.0` to `^6.1.0`.
  Nothing the SDK exports changes.

## 2.2.7

### Patch Changes

- 5b90e51: Pin the `@datocms/cma-client` and `emoji-regex-xs` dependencies, which were both declared as `"*"`. An unbounded range means every install resolves whatever the latest major happens to be, so a breaking release of either package could break the SDK for new installs without a single change on our side. They are now `^5.0.0` and `^2.0.0`: the widest range that excludes the next major, so plugins already using either package keep a single copy in their tree instead of getting a duplicate.
