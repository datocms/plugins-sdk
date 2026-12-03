# datocms-plugin-sdk

## 3.0.0-next.5

### Fixed

- **Hook reference: five hooks were missing from the docs**
  
  The hook reference of the docs now lists `renderManualFieldExtensionConfigScreen`, `renderInspector`, `renderInspectorPanel`, `initialLocationQueryForItemSelector` and `contentAreaSidebarItems`.

## 3.0.0-next.4

### New

- **`ctx.loadItemPresentationInfo`: new method, resolves how DatoCMS presents some records**
  
  It gives the title, the image, the model, the status, the validity and the path of the page of each record, the same that DatoCMS shows in its lists. The result includes the presentation of the plugins that implement `buildItemPresentationInfo`.
  
  `ctx.loadItemPresentationInfo(itemsOrIds, options)`:
  
  - Pass IDs or full records. The ID of a block works too, with no path of a page. One call resolves the whole list.
  - The result is an array with the order and the length of `itemsOrIds`, as the other `load…` methods of `ctx` give an array. The entry at index i is the presentation of the record at index i. It is `null` for a record that does not exist or that the user cannot read. The same ID twice gives two entries.
  - `options.preferredImageSize` gives the size of the crop of the assets and of the video frames in CSS pixels (32×32 by default). DatoCMS asks the image at twice that size.
  - The type `ResolvedItemPresentationInfo` has the type guard `isResolvedItemPresentationInfo`.
  
  ```js
  const [info] = await ctx.loadItemPresentationInfo([itemId]);
  ```
  
  **Action needed:** an older DatoCMS host does not have the method. Check that `ctx.loadItemPresentationInfo` is defined before you call it.
- **`ctx.loadItems`: new method, loads some records by ID**
  
  Use it for the records of the value of a link field, which holds only their IDs. The ID of a block works too: the result is the block. One call loads the whole list.
  
  - A record has the shape that `ctx.selectItem()` and `ctx.editItem()` give: the current version, with its draft changes, and the fields of blocks hold the IDs of the blocks.
  - The result is an array with the order and the length of `itemIds`. The entry at index i is the record with the ID at index i. It is `null` for a record that does not exist or that the user cannot read. The same ID twice gives two entries.
  - The result is a snapshot: call the method again to get the changes.
  
  ```js
  const [item] = await ctx.loadItems([itemId]);
  ```
  
  **Action needed:** an older DatoCMS host does not have the method. Check that `ctx.loadItems` is defined before you call it.
- **`ctx.loadUploads`: new method, loads some assets of the Media Area by ID**
  
  Use it for the assets of the value of a file or gallery field, which holds only their `upload_id`. One call loads the whole list.
  
  - The result is an array with the order and the length of `uploadIds`, as the other `load…` methods of `ctx` give an array. The entry at index i is the asset with the ID at index i. It is `null` for an asset that does not exist or that the user cannot read. The same ID twice gives two entries.
  - The result is a snapshot: call the method again to get the changes.
  
  ```js
  const [upload] = await ctx.loadUploads([uploadId]);
  ```
  
  **Action needed:** an older DatoCMS host does not have the method. Check that `ctx.loadUploads` is defined before you call it.

## 3.0.0-next.3

### Breaking

- **`icon`: takes a Lucide icon name, `AwesomeFontIconIdentifier` removed**
  
  The `icon` of a plugin takes the name of a [Lucide icon](https://lucide.dev/icons), not of a Font Awesome icon. This applies to:
  
  - the main navigation tabs
  - the items of the content and settings sidebars
  - the asset sources
  - the custom marks of Structured Text
  - the dropdown actions and their groups
  
  The new `LucideIconIdentifier` type lists the names. A custom SVG (`SvgDefinition`) and, where the SDK accepts it, an emoji (`EmojiDefinition`) work as before. DatoCMS still draws the Font Awesome names of plugins built on an older SDK, with the Lucide icon of the same meaning.
  
  **Action needed:** find the Lucide icon with the same meaning on https://lucide.dev/icons and give its name (for example `"zap"` for the old `"bolt"`, `"search"` for `"magnifying-glass"`).

## 2.6.0-next.2

### New

- **`ctx.openItemFormSidebar`: new method to open a sidebar of the record form**
  
  `ctx.openItemFormSidebar(sidebarId, { parameters })` opens one of the sidebars of the plugin. The sidebar receives the optional `parameters` in `ctx.parameters`.
  
  It is available wherever the item form methods are: outlets, sidebar panels, sidebars, field extensions, and the dropdown actions of the form and of the fields.

## 2.6.0-next.1

### Changed

- **`connect()`: key presses that the plugin does not handle go to DatoCMS**
  
  The shortcuts of the app (⌘K, the `G` chords, `?`) now also work while a plugin has the focus. A key from a plugin never runs an action on the content of the page, as the keys of a record.
  
  - A plugin handles a key when it calls `preventDefault()` on the `keydown` event. The SDK then does not send it.
  - In a text field, only the keys with ⌘ or Ctrl go to DatoCMS.
  - ⌘K (Ctrl+K out of macOS) goes to DatoCMS at once, also from a text field. A plugin that needs this key calls `preventDefault()` on it in a listener of an element (a React handler is one).
  - DatoCMS runs a key only while the iframe of the plugin has the focus.
  - An Escape that the plugin does not prevent closes the dialog of DatoCMS around the plugin.
- **`itemFormDropdownActions` and 3 more: the actions also show in the command palette**
  
  This is true for `itemFormDropdownActions`, `itemsDropdownActions`, `uploadsDropdownActions` and `schemaItemTypeDropdownActions`. The command palette is the one of DatoCMS.

## 2.6.0-next.0

### New

- **`ctx.openConfirm`: new options `explicitConfirmation` and `acknowledgement`**
  
  The confirmation panel of a plugin can ask for the same checks as the panels of DatoCMS itself, before the choices turn on:
  
  - `explicitConfirmation: { label, confirmString }`: the user must type `confirmString` (for example the name of a project) in an input.
  - `acknowledgement`: the label of a switch that the user must turn on.
  
  Both are optional. A DatoCMS that is older than this release ignores them and shows the panel without the checks.
- **`ctx.ui`: new fields `dateFormat`, `timezone`, and `twentyFourHour`**
  
  `ctx.ui` had only `locale`. It now also carries the settings that DatoCMS uses to show dates and times. A plugin can format dates the way the user sees them everywhere else.
  
  - `dateFormat`: a `date-fns` pattern, such as `dd/MM/yyyy`
  - `timezone`: an IANA time zone, such as `Europe/Rome`
  - `twentyFourHour`: `true` for a 24-hour clock, `false` for a 12-hour one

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
