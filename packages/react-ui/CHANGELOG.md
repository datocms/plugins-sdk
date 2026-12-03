# datocms-react-ui

## 3.1.0-next.12

### Breaking

- **`InitialsAvatar`: `surface={{ seed }}` removed, use `Avatar` for a person**
  
  The seed picked the hue from an email. `Avatar` now picks the face and the hue of a person from the email.
  
  **Action needed:** use `Avatar` with `name` and `email` for a person. For a thing, remove `surface={{ seed }}`: the name picks the hue.

### Changed

- **`Avatar`: a person without an image shows a face of pixels**
  
  The face replaces the initials. The email picks the face and its hue, or the name when there is no email, so a person has the same face everywhere. The large and the xlarge avatars have a faint mosaic under the face. An avatar without an email and without a name shows a person on a neutral surface.
- **`InitialsAvatar`: the initials are on a faint pattern of pixels**
  
  The name picks the pattern, on every surface, so two things with the same initials look different. A square smaller than 24px has no pattern. The pattern has sharp cells only at the size of the `size` prop: give the size that the avatar has on the page.

### New

- **`Toolbar`: new hook `useFilterAction`, the `F` shortcut without `Toolbar.FilterToggle`**
  
  Use it for a list that always shows its filter. `F` moves the focus to the first field of the filter.
  
  When the header of a `Pane` holds a toolbar with `fields`, `F` focuses the first field of that toolbar, with or without the toggle.

### Fixed

- **Color tokens: a selected text shows clearly in both color schemes**
  
  The background of a selection is the new `--color--text-selection--surface` token, a tint of the brand color. The text keeps its own color.
- **`DateTimeInput`, `DateTimeRangeInput`: the time zone select lists every zone**
  
  For example, "America/Detroit" is in the list. A value that is another name of a listed zone ("Asia/Kolkata", while Chrome lists "Asia/Calcutta") shows with the label of that zone: the select is not empty for it.

## 3.1.0-next.11

### Changed

- **Command palette: the keys of the layout show only in a search**
  
  These keys are the toggles of the sidebars of `SplitPane` and `ListDetail`, the filter of `Toolbar.FilterToggle`, and the list of the shortcuts. Before a search, the actions on the content of the page come first.
- **`InfoList`: the title of a row has more space before its value**
  
  A long value does not touch the title.
- **`InsertGap`: on a nested list, the outer gaps show only near its first or last item**
  
  The gaps above and below the item that holds the list show only when the pointer is on the first or the last item of that list. On another item of the nested list, the pointer shows only the two gaps of that item.
- **`InsertGap`: the last gap of a list always shows its "+" and its thin line**
  
  This is for a gap with `position="after"`. It shows them also when the pointer is far, so the user sees that the list can get more items. The accent line and the label still show only on the gap or near the pointer.
  
  A list in an item of another list keeps its last gap hidden until the pointer is near.
- **`InsertGap`: the tooltip of a gap opens on the whole gap and on keyboard focus**
  
  Before, it opened only when the pointer was on the "+".
- **`TimeCell`, `UploadCard`: the full date and the antivirus label show in a `Tooltip`**
  
  The full date of a `TimeCell` and the label of the antivirus badge of an `UploadCard` no longer use a native `title`. They have the look and the delay of the other tooltips.
- **`Toolbar.FilterToggle`: `F` is the only shortcut, `/` no longer opens the filter**
  
  The `/` key stays free for the search of the host app.

### New

- **`InfoList.Value.Button`: new component**
  
  It is a value of a row that a click opens, for example the details of a plan. It has the look of `InfoList.Value.Trigger`, with an icon of your choice in the place of the chevron. Its `tooltip` says what the click does:
  
  ```tsx
  <InfoList.Row title="Plan">
    <InfoList.Value.Button
      label="Professional"
      icon={InfoIcon}
      tooltip="Details of the plan"
      onClick={openDetails}
    />
  </InfoList.Row>
  ```
- **`InsertGap`: new CSS variable `--InsertGap-rest`**
  
  Set `--InsertGap-rest` on a gap: `1` shows its "+" and its thin line also when the pointer is far, `0` shows them only near the pointer.
  
  - The default is `1` for the gap at the end of the outermost list and `0` for the other gaps.
  - A plain rule of your stylesheet changes it.
  - While the line of a drag is at the place of a gap with `position="after"`, the gap hides its "+" and its line, whatever the value.
- **`InsertGap`: new prop `menuMinWidth`**
  
  `menuMinWidth` is the minimum width of the menu of the gap, in pixels. Use it when a button of the page opens a menu with the same options, so the two menus look the same.
- **`InsertGap`: the gaps show a button with their label in the left margin of the list**
  
  When the list has free space on its left (for example, a list in a page with wide margins), a gap shows a button with its label next to the "+", not the "+" alone with a tooltip. You do not turn it on: a list with `insertGapListProps` measures the space.
  
  What the user sees:
  
  - When the pointer is near a gap, the label of the gap ("Add a section") shows on the left of the "+".
  - Only one label shows at a time: the label of the gap nearest to the pointer.
  - When a list is in an item of another list, all the "+" buttons are in one column on the left of the outer list. The outer element can also be a frame with no gaps of its own.
  - When the space on the left is too small for the label, each gap shows only the "+", in the gutter of its own list, and the label is in its tooltip.
  - A label never goes out of the surface of its list (a dialog, a panel, a card), and it never covers an element in the margin, for example a column at the side of the list.
  
  Two sets of props tell the list about the page around it:
  
  - `insertGapMarginBoundaryProps`, for an element that draws a frame around the list: the labels show only when they fit inside that element.
  - `insertGapMarginObstacleProps`, for an element that is in the space on the left of the list, for example a title at the side. A gap whose label covers that element shows only its "+". The other gaps show their label.
- **`Modal`: new prop `backdrop`**
  
  Give `backdrop="dim"` to keep the page under the modal readable: the page stays sharp and only a little darker. Use it for a dialog that acts on the page under it, like a command palette. The default, `"blur"`, blurs and dims the page.
- **`SidebarPanel`: new props `help` and `docsUrl`**
  
  Give `help` with the text, and `docsUrl` for a "Learn more" link. A "?" button shows after the title, and a click on it opens the text:
  
  ```tsx
  <SidebarPanel
    title="Private plans"
    help={{
      text: 'The plans that are not public. Turn on the plans that this client can choose.',
      docsUrl: 'https://example.com/docs/private-plans',
    }}
  >
    …
  </SidebarPanel>
  ```
- **`SwitchInput`: new props `labelExtras` and `tooltip`**
  
  `labelExtras={{ renderInfo }}` puts a control at the end of the label, for example a button that opens the details of the setting:
  
  ```tsx
  <SwitchInput
    label="Client Starter"
    labelExtras={{
      renderInfo: () => (
        <Button iconOnly icon={InfoIcon} label="Details of the plan" onClick={openDetails} />
      ),
    }}
    value={enabled}
    onChange={setEnabled}
  />
  ```
  
  A click on the control does not flip the switch, also in a `SwitchList` and when the switch is disabled or read-only. The switch takes its name only from the text of the label.
  
  `tooltip` shows a text, for example the reason why the switch is disabled. In a `SwitchList`, the tooltip shows on the whole row. The text is also a part of the description of the switch for a screen reader.
- **`Table`: columns take `hidden`**
  
  The table does not show the column, but the layout keeps its place and its width. Use it for a column that shows only in some conditions, for example on a wide viewport:
  
  ```tsx
  const columns = [
    { name: 'name', label: 'Name' },
    { name: 'domain', label: 'Domain', hidden: isNarrow },
  ];
  ```
  
  When `hidden` goes back to false, the column shows again as the user left it. The columns menu lists a hidden column with the visible columns.
- **`Toolbar.Help`: new prop `ariaLabel`**
  
  Use it for a help that is not about a page.
- **`useRegisterActions`: actions take `target`**
  
  An action can name the entity that it changes with `target`: an `id` and a `label`. A command palette lists the actions of the most specific target first, with the label as their heading. `useReadPaletteActions` gives the `target` of each action.
  
  ```tsx
  useRegisterActions([
    {
      id: 'record.duplicate',
      name: 'Duplicate the record',
      target: { id: `record.${record.id}`, label: record.title },
      run: duplicate,
    },
  ]);
  ```

### Fixed

- **`Button`, `SplitButton`, `Dropdown` triggers: label capitals sit at the icon height**
  
  The size of a button does not change. The fix uses `text-box`: a browser without it keeps the old position.
- **`CardList`: an item in a `HoverCard` keeps its hover surface while the card is open**
  
  This is for a read-only `CardList` (`actionsVisibility="always"`).
- **`InsertGap`: a label in the margin shows above an element of its own list**
  
  For example, it shows above a grip in the gutter of the rows.
- **`ItemValidityTriangles`, `VersionValidityTriangle`: the invalid triangle is solid**
  
  It is different from the outline triangle of the current version again.
- **`SwitchInput`, `SwitchList`: a disabled or read-only label has no pointer cursor**
  
  In a `SwitchList`, this is true for the whole row.
- **`Tooltip`, `HoverCard`, `Popover`: they stay in the viewport**
  
  When the two sides of their placement have no space, they open on the other axis. For example, a card at the right of a wide row opens below the row.

## 3.1.0-next.10

### Breaking

- **Color tokens: the `--wash-*` custom properties are removed**
  
  The project theme now gives a value to the grey color tokens (`--color--surface`, `--color--ink`, `--color--border` and the others), as it does for the tokens of the brand color. A plugin reads them as before.
  
  **Action needed:** if your plugin reads a `--wash-*` property, read the semantic token in its place.

### Changed

- **Navigation bar colors: the default surface colors are lighter**
  
  The default values of `--color--navbar-bright--surface`, `--color--navbar-bright--surface-hover` and `--color--navbar--surface-hover` are a little lighter. The contrast between the two surfaces of the navigation bar follows the lightness of the bar.

### New

- **Color tokens: three tokens, `--color--control-on--*`, for a control that is on**
  
  The tokens are `--color--control-on--surface`, `--color--control-on--surface-hover` and `--color--control-on--ink`. A checked checkbox, a selected radio and a switch that is on use them. The project theme gives them a value with 3:1 on the page in both color schemes, thus a control that is on is visible also when the brand color is light. A plugin can read them as the other color tokens.
- **`ColorInput`: new component (`datocms-react-ui/ColorInput`), the input of a color**
  
  It works as in the color fields of DatoCMS. The user types a hex value, or picks the color in a picker with a color area, a hue slider and, in the browsers that have one, an eye dropper. The value is `{ red, green, blue, alpha }` (each channel from 0 to 255) or `null`, the shape of the value of a color field.
  
  - `alpha` adds an alpha slider.
  - `presetColors` adds colors for one-click picks.
  - `clearable={false}` removes the clear button.
  - `autosize` gives the input a fixed width instead of the width of its container.
  
  It follows the contract of the other inputs (`value`, `onChange`, `onBlur`, `name`, `disabled`, `readOnly`), works in a `FieldWrapper`, and takes `ariaLabel` out of one.
- **`FieldWrapper`: new prop `status`, a note about a value that is valid**
  
  Use it for a value that the user must know about, for example a color that is hard to read. It shows in the place of the hint, with a warning icon and color, and the link of `docs` stays under it.
  
  - The input gets it as its description, without `aria-invalid`.
  - An error hides it.
  - `status.action` adds a fix as a `Pill` at the end of the line, with an optional `lead` text and a color `swatch`.
- **`RangeInput`: new component, a slider for a number**
  
  Import it from `datocms-react-ui/RangeInput`. The value is between `min` and `max` (0 and 100 by default), in steps of `step` (1 by default). `onChange` gets the new value on each move, so a plugin can show the result while the user drags.
  
  It follows the contract of the other inputs (`value`, `onChange`, `onBlur`, `name`, `disabled`). It works in a `FieldWrapper`, and takes `ariaLabel` out of one.

### Fixed

- **`Tabs`: a row that grows no longer keeps a faded edge in Chromium**
  
  A row of tabs that scrolled while it was narrow kept a faded edge after it grew. The row now clears the fade when it stops scrolling.

### Dependencies

- Updated dependencies
  - datocms-plugin-sdk@3.0.0-next.5

## 3.1.0-next.9

### Fixed

- **Version: back to 3, with `4.0.0-next.7` and `4.0.0-next.8` replaced**
  
  `4.0.0-next.7` and `4.0.0-next.8` are prereleases of 3.1.0 with a wrong number. Their changes are in this version.
  
  **Action needed:** install `datocms-react-ui@next`, or `3.1.0-next.9` and later.

## 4.0.0-next.8

### New

- **`FieldTypeAvatar`, `FieldTypeName`, `useFieldTypeName`: new entries for a field type**
  
  Give them the `field_type` of a field, as the CMA gives it.
  
  - `FieldTypeAvatar` (`datocms-react-ui/FieldTypeAvatar`): the icon of the group of the field type, on the colors of the group.
  - `FieldTypeName` (`datocms-react-ui/FieldTypeName`): the name of the field type, as text in the language of the user.
  - `useFieldTypeName` (a named export of `datocms-react-ui/FieldTypeName`): a function that gives the same name as a string, for example for the text of a tooltip.
  
  `datocms-react-ui/utils/fieldTypes` has the data behind them:
  
  - `fieldTypeGroups`: the groups and their field types, in the order of the "Add new field" menu.
  - `fieldGroupOf`: the group of a field type.
  - `fieldTypeMessage` and `fieldGroupMessage`: the name of a field type and of a group, for a prop that takes a text.
  - `fieldTypeSurface`: the colors of the group of a field type, for an `IconAvatar` with your own icon.
  - The `FieldType` and `FieldGroupName` types.
  
  A field type that the package does not know gets a generic icon on the neutral surface, and its `field_type` string as its name. The names are new keys of the `texts` of `Canvas`: `fieldType.*` and `fieldGroup.*.title`.

### Fixed

- **`IconAvatar`: a small avatar draws a larger icon**
  
  The icon fills 55% of the square, but at least 14px, with a 3px margin on each side. At 20px, in a menu or in a line of text, the icon is 14px, not 11px.
- **`InitialsAvatar`: the letters have the same contrast on every hue**
  
  The contrast is 5:1 in light mode and 8:1 in dark mode. Some hues were below 4.5:1 in light mode.
- **`Pane`: `mode` stops on a click out of the pane, not when the pointer goes down**
  
  Elements no longer move under the pointer between the press and the release, and the click goes to the element that the user wanted.
  
  When the content of a `SplitPane` stops asking for a larger width with `useSecondaryPaneMinSize`, the pane keeps that width until `size` changes.

## 4.0.0-next.7

### Breaking

- **`ListDetail.Split`, `ListDetail.Page`: `detail.placement` is required**
  
  The prop has no default.
  
  **Action needed:** pass `placement: 'beside'` to keep the panel on the right of the list, or `placement: 'over'` when the table needs all the width.

### New

- **`DateInput`, `DateTimeInput`: new components for dates and for dates and times**
  
  Import them from `datocms-react-ui/DateInput` and `datocms-react-ui/DateTimeInput`. They have a calendar and a time zone menu. Import the CSS of `datocms-react-ui/styles.css`, as for the other components.
  
  - They follow the contract of the other controlled inputs (`value`, `onChange`, `onBlur`).
  - `DateInput` gives a `yyyy-MM-dd` string. `DateTimeInput` gives an ISO 8601 string with the offset of the time zone of the project, as the API does.
  - Inside `Canvas` they need no setup. They take the date format, the clock, the language, and the time zone of the user from `ctx.ui`, and the time zone of the project from `ctx.site`.
  - The calendar works with the keyboard (arrows, Home, End, Page Up, and Page Down).
  - `selectableDays` (`'all'`, `'future'`, or `'past'`) limits the days of the calendar.
  - They fill the width of their container. `autosize` makes them as wide as their content.
- **`DateTimeRangeInput`: new component for a range of dates and times**
  
  Import it from `datocms-react-ui/DateTimeRangeInput`. Use it for a range like the time range of a log. The trigger opens a menu with your presets and "Custom range". "Custom range" opens a calendar and a date and a time for each end.
  
  - The value is `{ preset }` or `{ start, end }`. Each end is `null` or an ISO 8601 string with the offset of the time zone of the project, as the value of `DateTimeInput`.
  - `presets` takes the `options` of the menu and the `default` preset that the clear button sets.
  - It takes the same date settings, `selectableDays`, and `autosize` as `DateTimeInput`. The calendar works with the same keys.
  - `variant="filter"` fits the custom editor of a `FilterBuilder` operator.
- **`FilterBuilder`: new component, a list of filter conditions**
  
  Import it from `datocms-react-ui/FilterBuilder`. It is a controlled list of conditions, each one a field, an operator, and a value. The user adds, changes, and removes them.
  
  Give it the `fields` that the user can filter by, each with its operators. Give each operator an editor for its value: none, text, number, list, select, a group of arguments, or a custom editor that renders an input of your own.
  
  - A change of operator keeps the value when it fits the new editor.
  - A field can show a `code` (its key in your API) in the menus.
  - A select or a custom editor gives the `defaultValue` of a new condition.
  - An operator with `deprecated` shows only in the conditions that already use it.
  - `readOnly` shows the conditions with no buttons, and the user cannot change them.
  - `oneConditionPerField` limits a field to one condition.
  - In a `Toolbar.Search` of a `<Toolbar fields>`, it shows a funnel before its tiles. The toolbar lines up the parts of the row at the height of a field.
- **`formatBytes`: new function, writes a size as the Media Area does**
  
  `formatBytes` (`datocms-react-ui/utils/format`) writes a size in bytes as the Media Area writes it.
- **`RecordRow`: new component for a record in a list**
  
  It shows a record as DatoCMS shows it in its lists and in its link fields: the image, the model, the title, the validity triangles, and the status.
  
  Give `item` (an ID or a record). The row loads the title and the image from the host with `ctx.loadItemPresentationInfo`, also when another plugin changes them with `buildItemPresentationInfo`. The rows of one render load in one call.
  
  - While the record loads, the title is a placeholder that a screen reader reads as busy. A record that does not exist shows "Record #" and the ID.
  - The row is a snapshot and does not follow later changes of the record.
  - Give `presentation` when you already have the data. A result of `ctx.loadItemPresentationInfo` is a `RecordRowPresentation`, and the row finds its model from `itemTypeId`.
  - `model` replaces the model of the host.
  - `showId` shows the ID of the record.
  - `standalone` makes the row ignore the `RecordRow.List` around it.
  - `layout="row"` shows the model above the title and the children below it. `layout="inline"` is one line for a chip or a cell.
  - `RecordRow.List` around the rows aligns their titles, and hides the model with `showModel={false}`.
  - `RecordRow.Image` is the image of a record alone.
  - A host that is older than `ctx.loadItemPresentationInfo`, or that does not answer with one entry for each record, makes a row with `item` show "Record #" and the ID. It also shows the model and the status of a full record, with a warning in development.
- **`UploadPreview`, `UploadCard`: new prop `upload`, to show an asset as DatoCMS shows it**
  
  Give `upload`: the asset as `ctx` gives it (for example a result of `ctx.selectUpload()` or `ctx.loadUploads()`), its ID, or `null` for an asset that does not exist.
  
  - An ID loads through `Canvas` with `ctx.loadUploads`, in one call for the IDs of one render. With an older DatoCMS host, or a host that does not answer with one entry for each ID, the asset shows as an asset that does not exist, with a warning in development.
  - `UploadPreview` shows the image with a blurred picture while it loads, the frame of a video (the `poster_time` of `fieldValue`, the value of the field, changes it), the waveform of a sound file with a play button (one sound plays at a time on the page), and the icon of the format for any other file. Without `box`, it measures its element. It reads `default_field_metadata` in the two shapes of the SDKs.
  - `UploadCard` with `upload` gets its preview, the antivirus badge, a play action for a sound file, and its caption from `uploadCardCaption(upload, { preferredLocale, mainLocale, fieldValue })`. The caption is the title and the alternate text of the value of the field, then the default metadata of the asset in `preferredLocale`, then in the main locale of the project, which `Canvas` gives from `ctx.site`.
  - `caption` overrides the caption, and `null` hides it.
  - `UploadPreview.Image`, `UploadPreview.Progress` and the children of `UploadCard` stay for the mode where you draw the asset, for example a file that uploads.
- **`UserRow`: new component for a person as an `EntityRow` with an `Avatar`**
  
  A person can be a collaborator, an account, an organization, an SSO user, an API token, or an invitation.
  
  - Give `user`, the person as the API and `ctx` give it (for example `ctx.currentUser` or a result of `ctx.loadUsers()`). The row finds the name and the email with the rules of DatoCMS. `showKind` shows the kind of the person after the name, for example "SSO user".
  - Give `presentation` (`name`, `email`, `imageUrl`) when you already have the data. Use `kind` for the note after the name.
  - The avatar is the Gravatar image of the email, and the initials when there is no Gravatar image, unless `imageUrl` is given.
  - `layout="row"` shows the avatar (32px), the name, and the email below it. Use it for a list or a menu. Its children replace the email.
  - `layout="inline"` shows the avatar (20px) and the name on one line. Use it for a chip, the value of a select, a cell of a table, or a text.
  - `userPresentation(user)` and `userKindLabel(type)` give the name, the email, and the kind of a person for a custom UI.

### Dependencies

- Updated dependencies
  - datocms-plugin-sdk@3.0.0-next.4

## 3.1.0-next.6

### Changed

- **Icons: components draw the outline icons of Lucide**
  
  This covers the chevrons, carets, crosses, grips, and the icons of the toolbars and of the messages. The icons take the color of the text of their component. The package has the ISC notice of Lucide in `dist/LICENSE-lucide.txt`.
  
  A plugin that gives its own icons to the components sees no change.

### New

- **Peer range: `datocms-plugin-sdk` 3 is accepted**
  
  The peer range is `^2.2.7 || ^3.0.0-next.0`. A plugin can update the SDK and keep react-ui.
- **`useFilterToolbar`: `onClear` can return a function that puts the filter back**
  
  The close of a filtered list still clears the filter. The next open of the filter runs that function, thus the same filter applies again.
  
  - A filter that the list gets while the filter is closed wins: the open does not replace it.
  - The hook keeps the function only while the list is mounted.

### Dependencies

- Updated dependencies
  - datocms-plugin-sdk@3.0.0-next.3

## 3.1.0-next.5

### Changed

- **`Button`: a soft button with `pressed` looks like a selected row**
  
  A soft toggle that is on is now visible, also on hover and on focus. A ghost button that is on, or a ghost trigger with its menu open, keeps its hover surface with the link ink, thus the state shows also in the dark scheme. The other tones are not toggles and do not show `pressed`.
- **`Canvas`: the frame shrinks when its content gets shorter**
  
  The CSS of react-ui does not set `height: 100%` on `html` and `body`. The document of a frame takes the height of its content, so the auto-resizer of `Canvas` makes the frame shorter when the content gets shorter.
  
  **Action needed:** a plugin with a full-height layout (a page) must set that height itself.
- **Icons: every component sets the `color` of its icons, not their `fill`**
  
  Any icon set works in every component and in every state.
  
  - An outline icon (Lucide, Tabler, Heroicons outline) stays an outline and takes the color of the component.
  - A filled icon (Font Awesome, Heroicons solid, react-icons, Phosphor, Material) takes the color too.
- **`Tabs`, `Toolbar.Tab`, `Toolbar.TabLink`: the row scrolls to show the active tab**
  
  When the tabs do not fit, the row scrolls until the active tab is fully visible. This happens on a click, with the arrow keys, Home and End, and when the tabs mount. Only the row scrolls, not the page.
- **`Tabs`: an edge of the row fades where tabs are hidden past it**
  
  This shows when the tabs do not fit. The fade works on any background.

### Fixed

- **`<input type="search">`: a plain search input fits its container**
  
  It has the same border-box sizing as the other text inputs. Before, it ran 22px past its container.
- **`ApiKey`: a key longer than its place ends with an ellipsis**
  
  It works as `CopyableId` does, and stays on the baseline of the text around it.
- **`BlankSlate`: a long label in `actions` ends with an ellipsis and stays in the slate**
- **`Button`, `SplitButton`, `ButtonTrigger`: a long label ends with an ellipsis**
  
  The icon, the chevron of the trigger and the caret of the split button stay visible. The full label stays the accessible name.
- **`Callout`, `RadioGroupInput`: a long word breaks inside its line**
  
  A long word, like a URL or an id, no longer overflows. This also applies to the hint of a field. The layouts keep their widths.
- **`CardList`: a long API key or pill ends with an ellipsis and the title stays visible**
  
  The title, the aside and the trailing part of the header share its width in equal parts. The trailing part of a row never takes more than the summary. The `trailing` of a row is now in a `CardList__trailing` element.
- **`Dropdown`: a long `ButtonTrigger` label or `TextualTrigger` value ends with an ellipsis**
  
  A `Dropdown` is never wider than its container, and the chevron always shows.
- **`Dropdown`: opening a menu keeps the scroll position of the page**
  
  This is true for a click and for the keyboard, also when the document has scrolled. The menu, its search field and the search field of a submenu get the focus only once they are next to their trigger.
- **`EmptySlot`: actions that do not fit on one line wrap**
  
  The slot gets taller, instead of the actions going out of both sides of the slot.
- **`EntityRow`: a long part of the title line ends with an ellipsis, title stays visible**
  
  The title, the `afterTitle` content and the aside share the width of the title line in equal parts. A short title stays whole next to long pills or a long API key, instead of shrinking to 0px.
- **Icons: an outline icon stays an outline**
  
  This is true in the page, in `BlankSlate`, in `Pill` and in `SegmentedControl`. An icon takes the color of its text through `currentColor`, and keeps its own `fill` attribute. An outline icon (`fill="none"`, as in Lucide or Heroicons) is not filled.
- **`InfoList`: a long row title wraps, so the value keeps its place in the row**
- **`Page.Group`: the `actions` and the `status` go under a title that does not fit**
  
  When the title and the `actions` or the `status` do not fit on one line, they never cover the title. A long word in the title breaks inside its box.
- **`RadioGroupInput`: a long word in a label or in a hint wraps inside the option**
  
  The text of an option can shrink.
- **`SegmentedControl`: the options shrink and end in an ellipsis when the labels do not fit**
  
  The control stays in its container, for example when a translation makes the labels longer. The accessible name keeps the full label.
- **`SelectInput`, `FieldWrapper`: a select and a field are never wider than their place**
  
  This is true in a flex row or in a grid, also for an `autosize` select. A long value or chip ends with an ellipsis. The clear button and the chevron stay visible.
- **`SettingsList`: the narrow layout follows the width of the list, not of the viewport**
  
  In a list narrower than 480px, the value stays at the left and keeps the width of the row. The action goes under it when the two do not fit, so a long action label does not crush the value. A long value goes on more lines, and a label longer than the row ends with an ellipsis.
- **`SwitchList`: a long reason or hint no longer squeezes the label**
  
  In a row, a hint or an error stays in the column of the label, and the column of the switch stays empty under the switch. The reason of `forcedOn` stays at the end of the line of the label when the two fit, and goes under the label when they do not, whatever the width of the window.
- **`Toolbar.Pagination`: it fits a narrow toolbar**
  
  In a narrow toolbar, it shows fewer page buttons and hides the "items per page" select. A centered toolbar never overflows past its start edge.
- **`Toolbar.PresetsTitle`: a long title ends with an ellipsis**
  
  This also applies to the presets of `Pane.Header.Title`. The chevron of the menu stays visible.
- **`Toolbar.TextualDropdown`: a long value shrinks with an ellipsis, the title stays**
  
  The title stays visible in a narrow toolbar.

## 3.1.0-next.4

### Changed

- **`Page.Group`: the whole header of a group with `collapse` opens and closes the group**
  
  Only the title did it in earlier versions.

### New

- **`Page.Group`: new prop `count`**
  
  `count` is a number after the title, as the count of a `SidebarPanel`.

## 3.1.0-next.3

### New

- **`Pane.Header.Display`: new component, and `display` prop on `ListDetail.Page`**
  
  It is a menu after the title that changes how a list shows, for example the layout or the order.

### Dependencies

- Updated dependencies
  - datocms-plugin-sdk@2.6.0-next.2

## 3.1.0-next.2

### Breaking

- **`Dropdown`, `Tooltip`, `Modal`, `SplitPane` and more: removed `Static` and `Rail`**
  
  The change covers `Dropdown`, `SplitButton`, `InsertGap`, `Tooltip`, `HoverCard`, `Modal`, `FullscreenModal` and `SplitPane`. These members were pictures of the components for the pages of the DatoCMS website. A plugin cannot use them. The components look and work as before.
  
  **Action needed:** Remove any use of the `Static` and `Rail` members of these components.
- **`MediaCard`, `UploadCard`: boolean props renamed, `caption` takes an object**
  
  react-ui 3 is in alpha, thus these props change without a major version.
  
  - `isDraggable`, `isDragging`, `isCompact` and `isDisabled` are now `draggable`, `dragging`, `compact` and `disabled`.
  - `caption` takes `{ text, muted }` in place of a text and `captionDisabled`. The type of the object is `MediaCardCaption`.
  - `uploadCaption` returns this object.
  
  ```tsx
  <MediaCard caption={{ text: 'cover.jpg', muted: true }} />
  <UploadCard caption={uploadCaption(metadata)} />
  ```
  
  **Action needed:** rename the props, and replace `captionDisabled` with `muted` in `caption`.
- **`UploadThreatTriangle`: prop `status` removed**
  
  react-ui 3 is in alpha, thus this prop changes without a major version.
  
  **Action needed:** remove `status`. Render `UploadThreatTriangle` only when the antivirus status of the upload is `infected`.

### Changed

- **Fonts: code shows in Geist Mono, the monospaced font of DatoCMS**
  
  The browser downloads the font from `www.datocms.com`, as it does for ABC Oracle.
  
  **Action needed:** if your plugin has a Content Security Policy, the `font-src` that allows ABC Oracle allows Geist Mono too. Check that it does.

### New

- **Record and asset components: `ItemStatus`, `EnvironmentPill`, `UploadPreview`, and more**
  
  These components have the look of DatoCMS.
  
  - `ItemStatus`: the colored dot of the publishing status of a record, with its label in a tooltip or as text.
  - `EnvironmentPill`: the pill of the type of an environment, primary or sandbox.
  - `UploadPreview`: the box with the preview of an asset, with `UploadPreview.Image` and `UploadPreview.Progress`. `UploadPreview.Image` takes `icon` for an image in the place of an icon: it always gets space around it.
  - `UploadCard`: the card of an asset, a `MediaCard` with the caption from the metadata (`caption={uploadCaption(…)}`), the progress of the upload, and the antivirus badge.
  - `FileTypeIcon`: the icon of a file that has no preview, with its extension.
  - `TreeRow`: a row of a `SortableTree` with the chevron or the grip. It takes `drag` (the same `RowDrag` as a `Table.Row`: `wrapperRef`, `dropIndicator`, and `handle`, also a disabled handle with its reason) and `indentation`. Give `handle` to the `SortableTree`: then a row with a disabled handle, or with no handle, does not move. `TreeRow.Link` is its content as a link. `TreeRow.Action` is its content as a button, for example "Load more": the arrow keys of the tree move the focus to it.
  - `Table/cells/EntityCell`: the title of the entity of a row, with its image, in the first column of a `Table`.
  - `InfoList.Value` and `InfoList.User`, with their `.Trigger` parts: a value (`label`) and a user (the fields of an `Avatar`, with a `tooltip`) in a row of an `InfoList`, and the triggers of the menus that change them.
- **`RowList`: new prop `density="compact"` and new component `RowList.Actions`**
  
  Use `density="compact"` for a list in a container that already has an inset, such as a `SidebarPanel`. The image and the text of each row stay on the edge of the content of the panel.
  
  `RowList.Actions` holds the icon buttons at the end of a row that only shows its content. The buttons show when the pointer or the focus is on the row. At rest, they take no space.
  
  `RowList` and `RowList.Item` also take a `className`, only for their place in the page.
- **`SortableTree`: new prop `handle`**
  
  The user drags a row only from the element of `provided.dragHandleRef`. A row without this element does not move, for example a row with a disabled handle or a "Load more" row.
  
  Without `handle`, the user drags a row from any point of it.

### Fixed

- **`Dropdown.MenuSearch`: the types compile with the React 18 types**
  
  The types had event handler types that only the React 19 types have (`SubmitEventHandler`, `ToggleEventHandler`). `tsc` failed on `datocms-react-ui/Dropdown` in a plugin with `skipLibCheck: false`.

## 3.1.0-next.1

### Breaking

- **`datocms-react-ui/HotKey`: removed, use `datocms-react-ui/Actions`**
  
  Write a keyboard shortcut as an action of `datocms-react-ui/Actions`. `Shortcut` draws the keys in place of `HotKey`.
  
  `Button`, the button trigger of `Dropdown` and `Toolbar.PrimaryButton` take `tooltip={{ action }}` in place of `tooltip={{ hotKey: true }}`. They also take `action`, as `Toolbar.AddNewButton` does.
  
  **Action needed:** Replace each import of `datocms-react-ui/HotKey` and each `tooltip={{ hotKey: true }}` with an action of `datocms-react-ui/Actions`.

### Changed

- **`CardList`: the row under the pointer gets the hover surface**
  
  This is for a `CardList` with `actionsVisibility="always"`: the eye can follow a row to its value at the end. Only devices that can hover get it, and the cursor does not change.
- **`data-actions-frame`: an iframe with this attribute gets only some keys**
  
  A key that the page dispatches on an iframe with `data-actions-frame` runs only the actions of the app and Escape.
- **`Dropdown`: the menu of a row runs the action of its region**
  
  This is true also when the pointer is on another row, so each row of a list can register the same ids.
- **Fonts: plugins use ABC Oracle in place of Colfax**
  
  ABC Oracle is the font of DatoCMS. The font comes from `https://www.datocms.com/fonts/ABCOracleVariable.woff2`. The weight tokens are the ones of DatoCMS: `--font-weight-regular` is 340 and `--font-weight-strong` is 400.
  
  **Action needed:** if your plugin has a Content Security Policy, allow `font-src https://www.datocms.com`.
- **`Modal`, `FullscreenModal`, `Popover`, `Dropdown`: layers of the action registry**
  
  - While a menu is open, the keys of the page do not run.
  - A dialog with its own `Main` keeps the actions of the app on, as a menu does.
  - In a text field, the first Escape leaves the field and the second one closes the dialog.
- **`Tooltip`, `Shortcut`: smaller, and a tooltip opens after a delay and fades**
  
  A tooltip and the keys of a `Shortcut` take less space, so they do not compete with the content around them.
  
  A tooltip opens after the pointer stays on its trigger for 450ms, so it does not flash while the pointer moves across a toolbar. In a `TooltipDelayGroup`, the next tooltip still opens immediately. A tooltip fades in when it opens and fades out when it closes. When the next tooltip of the group opens, the tooltip before it closes with no fade.
- **`UsageRing`: a ring within the limit is gray**
  
  Within the limit, the fill of the ring is the gray of an icon, not the accent color. In a list of limits, only a ring over the limit catches the eye. Over the limit, the ring keeps the amber color, or the red color with `blocked`. `UsageMeter` does not change.

### New

- **`ActionLayer`: new props `actions` and `active`**
  
  A layer takes its own `actions`. A layer that is not `active` does not stop the page and does not run its actions.
- **`Actions`: an action takes `group`, `keywords` and `palette`**
  
  - `group` puts the action in a group.
  - `keywords` and `palette` are for a command palette. `palette` is `'listed'`, `'searchOnly'` or `'hidden'`.
  - A shortcut can use the keys F1 to F12.
- **`Actions`: new entry `datocms-react-ui/Actions`, a registry of keyboard actions**
  
  `useRegisterActions` registers actions with a name, keys and a `run` function, for the app, the page, or a region that has the pointer or the focus. `Canvas` mounts the provider.
  
  - `Button` takes `tooltip={{ action }}` and `Dropdown.Option` takes `action`: they show the name and the keys of the action, and the option runs it.
  - `Shortcut` draws the keys, and the `shortcut` of `Tooltip` takes the same keys.
  - A letter, a digit or a sign matches the character that the keyboard layout of the user types. For example, Cmd + "-" on an Italian keyboard stays the zoom out of the browser.
- **`Avatar`: new size `xlarge`**
  
  An `xlarge` avatar is 48px and has no ring. Use it for one person alone, for example in the header of a profile.
- **`CardList.Item`: can be the trigger of a `Tooltip`**
  
  `CardList.Item` gives its other props and its ref to its `li`. Put it in a `Tooltip` for a tooltip on the whole row:
  
  ```tsx
  <Tooltip label="Project with the most usage: Blog">
    <CardList.Item row={{ summary: 'Records', trailing: '820 / 1,000' }} />
  </Tooltip>
  ```
- **`IconAvatar`: new component**
  
  It shows an icon on a soft rounded square with the shape of an avatar. Use it for a thing that has an icon and no image. `surface` picks the soft brand surface, the neutral one, or a surface and an ink from the data.
- **`ListDetail.Split`: `detail.onReopen`, with `useOpenRowRoute` and `useReopenLastRow`**
  
  `detail.onReopen` lets `]` close the open row and open the last one again.
  
  - `useOpenRowRoute` gives `reopen`.
  - `useReopenLastRow` gives it for an open row that is not in the URL.
- **`MediaCard`: an option takes `action`**
  
  It works as the `action` of `Dropdown.Option`.
- **`MultipleSelectionActionBar`: an action takes `action`**
  
  `action` is the id of an action of the registry. The button runs it and its tooltip shows the keys.
- **`SegmentedControl`: new prop `iconOnly`**
  
  With `iconOnly`, each option shows only its icon in a square button. Use it when the space is small and the icons are clear without a text.
  
  The `label` of the option becomes its tooltip and its accessible name. Each option must have an `icon` and a text `label`.
- **`SplitPane`: with `collapse`, `[` and `]` collapse and open a secondary pane**
  
  `[` collapses and opens the secondary pane at the left, and `]` the one at the right. The rail gets the focus when the focused pane collapses.
- **`Table.Row`: new prop `actions`**
  
  The keys of the actions work while the pointer or the focus is in the row. A menu in the row runs the action of its row.
  
  A row without `actions` registers nothing: `useRegisterActions` skips an empty list.
- **`Toolbar.Divider`: new component, a hairline between two cells of a filter row**
  
  A `Toolbar.FilterInput` in a `Toolbar.Search` renders no search landmark of its own, thus the row has one search landmark. The Toolbar page has the rules of the filter row: one container, bare parts, a divider between two cells.
- **`Toolbar.FilterToggle`: new prop `onOpen`**
  
  `F` and `/` open the filter and move the focus to it while the pointer or the focus is in the `Pane`. The tooltip shows the keys.
- **`Toolbar.GoBack`: new prop `action`**
  
  The tooltip shows the keys of the action.
- **`useAction`: new option `origin`**
  
  `useAction` takes an `origin` element, as `useRunAction` does. In a region, it gives the action of that region.
- **`useRegisterActions`, `useRunAction`, `LIST_ACTION_GROUP`: new options for lists**
  
  - `useRegisterActions` takes an `undefined` region ref: the actions then work for the page.
  - The function of `useRunAction` takes `{ source, origin }` as its second argument.
  - `LIST_ACTION_GROUP` is the group of the actions of a list.
- **`useRegisteredActions`, `useReadPaletteActions`: new hooks**
  
  `useRegisteredActions` lists the actions of the page and of the app. `useReadPaletteActions` gives the actions of the palette as `PaletteAction`.

### Fixed

- **`Dropdown.Option`: an option with `action` follows the state of its action**
  
  The option is disabled while the action gives a `disabledReason`, with the reason in its tooltip. An option of an action that does not exist now is disabled.
- **`Dropdown.Option`: an option with `action` out of a list runs the action of the page**
  
  Before, the action of the last row with the same id could win while the menu was open. Now, with an `origin`, `useAction` and `useRunAction` count only the regions that hold the origin.
- **`EntityRow`: with `layout="row"`, the kicker, title, and details do not touch**
  
  A thin gap separates these lines.

### Dependencies

- Updated dependencies
  - datocms-plugin-sdk@2.6.0-next.1

## 3.1.0-next.0

### Breaking

- **`datocms-react-ui` 3: new library, built from the components of DatoCMS**
  
  This is a new major line, and it starts at 3.1.0: npm has two old 3.0 alphas, which are deprecated. The components are the components of DatoCMS itself, thus a plugin looks and behaves like DatoCMS around it.
  
  **Action needed:**
  
  - Import the CSS once, and each component from its own path: `import Button from 'datocms-react-ui/Button'`. There is no root import.
  - Put a `Canvas` around the content of each hook that renders in a frame, as in 2.x. The components read the host through it.
  - The names and the props of the components change. See the `README.md` of the package.

### Dependencies

- Updated dependencies
  - datocms-plugin-sdk@2.6.0-next.0

