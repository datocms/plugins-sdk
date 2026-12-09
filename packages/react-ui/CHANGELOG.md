# datocms-react-ui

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
- **React 18 or 19 and `datocms-plugin-sdk` 3 are required.** Update the two packages together.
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

