# datocms-react-ui

## 3.4.0

### Changed

- **`DragHandle`, `TableList`, `RowList`, `TreeRow`, `Table`: the drag handles are wider**
  
  A handle is easier to grab: none is narrower than 24 pixels. The icon has the same size.
  
  **Action needed:** a list that keeps a fixed space for a `DragHandle` with `gutter="normal"` must use `--DragHandle-gutter`, which is wider.
- **`InsertGap`, `TableList`: the "+" and its label are on the right of the items**
  
  The "+" does not touch the grips of a sortable list, which stay on the left. The menu of a gap opens under the click on the line. From the keyboard, or with a click on the "+", it opens under the right end of the gap.
  
  **Action needed:** move the space of `--InsertGap-gutter` from the left padding to the right padding of your list. Keep a left padding only for the grips. Without space on the right, the "+" goes out of the list.
- **`RowList.Actions`: the click area of a button is the full height of the row**
  
  The buttons look the same. A click just above or below an icon now runs its action.
- **`SidebarPanel`: the header has a grey background**
  
  The header of each panel now looks like a band, as in the sidebars of DatoCMS. The size of the header does not change.
- **`TextareaInput`: the lines have more space between them**
  
  The line height is 1.5, as in the text editors of DatoCMS. An input with many lines is a little taller.

### New

- **`RecordRow`, `EntityRow`: new value `card` for `layout`**
  
  The content of a row, with a larger image and a strong title. Use it for a record or an entity that is alone on its card, when the user must recognize it at a glance.
  
  ```tsx
  <RecordRow layout="card" item={record.id} />
  ```
- **`RowList.Item`: new props `href` and `newTab` for a row that opens another site**
  
  The full row is the link. With `newTab`, the page opens in a new tab and the row shows an icon for it.
  
  ```tsx
  <RowList.Item href="https://www.example.com/blog" newTab>
    <EntityRow layout="row" title="Published version" />
  </RowList.Item>
  ```

### Fixed

- **`Dropdown.Submenu`: the keyboard opens and closes a submenu**
  
  Arrow Right, Enter or Space opens it. Arrow Left or Escape goes back to its option.
- **`InsertGap`: the gaps do not show while the user drags an element**
  
  The picture of the dragged item does not have the "+" and the line of its gaps either.
- **`Modal` and `Dropdown`: the page does not scroll when the focus goes back on close**
- **`Modal`: a dialog shows over a menu that stays open in a `SplitPane`**
- **`SortableItem`, `useDraggable`: the mouse works in the text fields of an item in Firefox**
  
  In Firefox, a click in the field put the caret at the end of the text, and a drag selected nothing. `SortableTree` gets the same fix.
- **`SwitchInput`: a disabled switch looks disabled, and a live switch does not**
  
  A disabled switch that is off had an outline and stood out more than a live one. It is a quiet pill. In the dark color scheme, the knob of a live switch is white, not dark. On a pale brand color, the knob of an on switch has a thin dark ring. A disabled switch with `forcedOn` looks on, not off.
- **`TextareaInput`: all the text stays visible when the text size of DatoCMS changes**
  
  DatoCMS shows larger text on a wide window. A field that was open when the window became wider kept its height and hid its last line.

## 3.3.0

### New

- **`Dropdown.OptionAction`: new prop `pressed`**
  
  The prop makes the icon button of an option a toggle, for example the star of a favorite view. While the toggle is on, the button stays visible, so the user sees the state without the pointer on the option. A screen reader announces the button as pressed or not pressed.
  
  ```tsx
  <Dropdown.OptionAction
    icon={favorite ? StarSolidIcon : StarIcon}
    label="Favorite"
    pressed={favorite}
    closeMenuOnClick={false}
    onClick={toggleFavorite}
  />
  ```

### Fixed

- **`Dropdown`: a click in a popup of the menu content keeps the menu open**
  
  A menu with a small form can hold an input that opens its own popup, for example the calendar of `DateTimeInput`. A click on a day sets the value and the menu stays open, so the user can submit the form. A click out of the menu and of the popup still closes the menu.
- **`Dropdown`: the keyboard works in a form and in a footer of the menu**
  
  Tab goes from the menu to the fields and the buttons of its content, moves through them, and closes the menu after the last one. Enter in a field submits the form. While the focus is in a popup of the content, for example the calendar of `DateTimeInput`, Escape closes only the popup.

### Dependencies

- Updated dependencies
  - datocms-plugin-sdk@3.1.0

## 3.2.0

### Changed

- **`Fonts`: in the dark scheme, the text is thinner on macOS**
  
  The text of a `Canvas` in the dark scheme has the same weight as the text of the cms around it. Bold text and titles show more against the regular text.

### New

- **`--editor-content-font-weight-strong`, `--editor-content-strong-color`: new CSS variables**
  
  The weight and the color of bold text in the content of a text editor, as the editors of the cms draw it. The weight is heavier than `--font-weight-strong`, and in the dark scheme the color is brighter than the text around it. Use them in a field extension that draws its own editor, so its bold text matches the cms.
  
  ```css
  .my-editor strong {
    font-weight: var(--editor-content-font-weight-strong);
    color: var(--editor-content-strong-color);
  }
  ```
- **`Avatar`: new size `medium`**
  
  A 32px avatar without a ring, for one person in the image of a row (an `EntityRow` with `layout="row"`).

### Fixed

- **`CopyButton`: in a toolbar, it has the size of the other buttons**
- **`Dropdown.Menu`: the menu stays inside a narrow frame**
  
  A menu that is wider than the room next to its trigger moves back into the frame, and it is never wider than the frame. A long option ends with an ellipsis.
- **`EmptySlot`: the hidden message does not take the clicks of the actions under it**
- **Icons: an icon with a size of its own takes the size of the text around it**
  
  An icon of a library that draws at a fixed size (lucide-react, at 24px) now has the same size as the other icons in `Button`, the dropdown triggers, `Dropdown.Option`, `Pill`, `SidebarTree`, `CardList`, `EditorToolbar` and `EntitySummary`.
- **`UserRow`: the face of a person without an image shows whole in a row**
  
  In `layout="row"`, the avatar has the size of the image of the row, so the row does not cut the face.

## 3.1.0

react-ui 3 is a new library. Its components are the components of DatoCMS itself, so a plugin looks and behaves like the interface around it, in the light and in the dark color scheme. It has more than 100 components.

**To upgrade a plugin, follow [From 2.x to 3](https://www.datocms.com/docs/plugin-sdk/upgrading-to-v3).** The guide maps each 2.x component to its replacement, and has a prompt for a coding agent. The rules and the props of each component are on [react-ui.datocms.com](https://react-ui.datocms.com/).

### Breaking

- **No root import.** Import the stylesheet once (`import 'datocms-react-ui/styles.css'`), and each component from its own path (`import Button from 'datocms-react-ui/Button'`).
- **The names and the props of the 2.x components change.** There is no compatibility layer and no deprecated alias. For example, `Button` takes `label` and `tone` in place of children and `buttonType`, and `Section` becomes `Page.Group`.
- **The `…Field` components are gone** (`TextField`, `SelectField`, `SwitchField`, and the others), with `Form` and `FieldGroup`. Put each input in a `FieldWrapper`, which draws the label, the hint and the error.
- **The parts of a component are its members**: `Dropdown.Option`, `Toolbar.Button`, `Page.Group`. The separate exports (`DropdownOption`, `ToolbarButton`) are gone.
- **react-ui ships no icons.** `BackIcon`, `CaretDownIcon` and the other icons of 2.x are gone. A prop that takes an icon takes a React component that renders an `svg`: use an icon library, such as `lucide-react`, or your own files.
- **`Canvas` does not write the 2.1 CSS variables** (`--accent-color`, `--primary-color`, `--base-body-color`, `--border-color`, and the others). Use the semantic color tokens (`--color--surface`, `--color--ink`, `--color--border`, and the others). `--spacing-xs`, `--negative-spacing-xs`, `--font-size-s` and `--font-size-xxs` are gone too.
- **React 18 or 19 is required.**
- **The fonts come from www.datocms.com.** A plugin with a Content Security Policy must allow `font-src https://www.datocms.com`.

### New

- **`Canvas` does more.** It gives the components the language and the date settings of the user, sends their notifications and their questions to DatoCMS, routes their links through `ctx.navigateTo`, and holds the keyboard actions.
- **Dark mode is built in.** `Canvas` writes the color tokens that DatoCMS sends, with the values of the color scheme of the user and of the theme of the project.
- **Layout:** `Page`, `Pane`, `SplitPane`, `SidebarPanel`, `Toolbar`, `ListOrOverview`, and the patterns `ListDetail` and `ListFormPage`.
- **Navigation:** `Tabs`, `SegmentedControl`, `NavList`, `SidebarTree`, `SettingsMenu`, `Link`.
- **Actions:** `Button`, `SplitButton`, `Dropdown` with its triggers, `EditorToolbar`, `MultipleSelectionActionBar`, and the `Actions` registry for the keyboard shortcuts.
- **Forms:** `FieldWrapper` with `StringInput`, `TextareaInput`, `PasswordInput`, `NumberInput`, `SelectInput`, `SwitchInput`, `RadioGroupInput`, `RangeInput`, `ColorInput`, `DateInput`, `DateTimeInput`, `DateTimeRangeInput`, `KeyValueList`, `SwitchList`, `TableList` and `FilterBuilder`. The inputs are controlled (`value` and `onChange`) and need no form library.
- **Lists:** `Table` with its cells, `RowList`, `EntityRow`, `CardList`, `SettingsList`, `InfoList`, `TreeRow`, `InsertGap`, and drag and drop (`dnd`).
- **Records and assets, as DatoCMS shows them:** `RecordRow`, `ItemStatus`, `ValidityTriangles`, `UploadCard`, `UploadPreview`, `MediaCard`, `FieldTypeAvatar`, `FieldTypeName`, `UserRow`, `EnvironmentPill`.
- **Content:** `Pill`, `Avatar`, `IconAvatar`, `SmartDate`, `CodeSnippet`, `CopyableValue`, `CopyButton`, `ApiKey`, `UsageMeter`.
- **Feedback:** `Callout`, `BlankSlate`, `ProgressBar`, `Spinner`.
- **Overlays:** `Modal`, `FullscreenModal`, `Popover`, `HoverCard`, `Tooltip`.
- **Hooks and utils:** `useAsyncSelectOptions`, `useActiveDescendant`, `useDebouncedValue`, `useCopyToClipboard`, `useMediaQuery`, `useClickOutside` and others under `datocms-react-ui/hooks/`, and `formatDate`, `formatBytes`, `searchRank` and the field type data under `datocms-react-ui/utils/`.

### Dependencies

- Updated dependencies
  - datocms-plugin-sdk@3.0.0

