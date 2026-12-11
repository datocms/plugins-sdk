import connectToParent from 'penpal/lib/connectToParent';
import { forwardUnhandledKeys } from './forwardKeys';
import type { AssetSourcesHook } from './hooks/assetSources';
import type { BuildItemPresentationInfoHook } from './hooks/buildItemPresentationInfo';
import type { ContentAreaSidebarItemsHook } from './hooks/contentAreaSidebarItems';
import type { CustomBlockStylesForStructuredTextFieldHook } from './hooks/customBlockStylesForStructuredTextField';
import type { CustomMarksForStructuredTextFieldHook } from './hooks/customMarksForStructuredTextField';
import type { ExecuteFieldDropdownActionHook } from './hooks/executeFieldDropdownAction';
import type { ExecuteItemFormDropdownActionHook } from './hooks/executeItemFormDropdownAction';
import type { ExecuteItemsDropdownActionHook } from './hooks/executeItemsDropdownAction';
import type { ExecuteSchemaItemTypeDropdownActionHook } from './hooks/executeSchemaItemTypeDropdownAction';
import type { ExecuteUploadsDropdownActionHook } from './hooks/executeUploadsDropdownAction';
import type { FieldDropdownActionsHook } from './hooks/fieldDropdownActions';
import type { InitialLocationQueryForItemSelectorHook } from './hooks/initialLocationQueryForItemSelector';
import type { ItemCollectionOutletsHook } from './hooks/itemCollectionOutlets';
import type { ItemFormDropdownActionsHook } from './hooks/itemFormDropdownActions';
import type { ItemFormOutletsHook } from './hooks/itemFormOutlets';
import type { ItemFormSidebarPanelsHook } from './hooks/itemFormSidebarPanels';
import type { ItemFormSidebarsHook } from './hooks/itemFormSidebars';
import type { ItemsDropdownActionsHook } from './hooks/itemsDropdownActions';
import type { MainNavigationTabsHook } from './hooks/mainNavigationTabs';
import type { ManualFieldExtensionsHook } from './hooks/manualFieldExtensions';
import type { OnBeforeItemUpsertHook } from './hooks/onBeforeItemUpsert';
import type { OnBeforeItemsDestroyHook } from './hooks/onBeforeItemsDestroy';
import type { OnBeforeItemsPublishHook } from './hooks/onBeforeItemsPublish';
import type { OnBeforeItemsUnpublishHook } from './hooks/onBeforeItemsUnpublish';
import type { OnBootHook } from './hooks/onBoot';
import type { OverrideFieldExtensionsHook } from './hooks/overrideFieldExtensions';
import type { OverrideSeoPreviewHook } from './hooks/overrideSeoPreview';
import {
  RenderAssetSourceHook,
  renderAssetSourceBootstrapper,
} from './hooks/renderAssetSource';
import {
  RenderConfigScreenHook,
  renderConfigScreenBootstrapper,
} from './hooks/renderConfigScreen';
import {
  RenderFieldExtensionHook,
  renderFieldExtensionBootstrapper,
} from './hooks/renderFieldExtension';
import {
  RenderInspectorHook,
  renderInspectorBootstrapper,
} from './hooks/renderInspector';
import {
  RenderInspectorPanelHook,
  renderInspectorPanelBootstrapper,
} from './hooks/renderInspectorPanel';
import {
  RenderItemCollectionOutletHook,
  renderItemCollectionOutletBootstrapper,
} from './hooks/renderItemCollectionOutlet';
import {
  RenderItemFormOutletHook,
  renderItemFormOutletBootstrapper,
} from './hooks/renderItemFormOutlet';
import {
  RenderItemFormSidebarHook,
  renderItemFormSidebarBootstrapper,
} from './hooks/renderItemFormSidebar';
import {
  RenderItemFormSidebarPanelHook,
  renderItemFormSidebarPanelBootstrapper,
} from './hooks/renderItemFormSidebarPanel';
import {
  RenderManualFieldExtensionConfigScreenHook,
  renderManualFieldExtensionConfigScreenBootstrapper,
} from './hooks/renderManualFieldExtensionConfigScreen';
import { RenderModalHook, renderModalBootstrapper } from './hooks/renderModal';
import { RenderPageHook, renderPageBootstrapper } from './hooks/renderPage';
import {
  RenderUploadSidebarHook,
  renderUploadSidebarBootstrapper,
} from './hooks/renderUploadSidebar';
import {
  RenderUploadSidebarPanelHook,
  renderUploadSidebarPanelBootstrapper,
} from './hooks/renderUploadSidebarPanel';
import type { SchemaItemTypeDropdownActionsHook } from './hooks/schemaItemTypeDropdownActions';
import type { SettingsAreaSidebarItemGroupsHook } from './hooks/settingsAreaSidebarItemGroups';
import { UploadSidebarPanelsHook } from './hooks/uploadSidebarPanels';
import { UploadSidebarsHook } from './hooks/uploadSidebars';
import type { UploadsDropdownActionsHook } from './hooks/uploadsDropdownActions';
import type { ValidateManualFieldExtensionParametersHook } from './hooks/validateManualFieldExtensionParameters';
import {
  Bootstrapper,
  ExtractRenderHooks,
  fromOneFieldIntoMultipleAndResultsById,
  omit,
} from './utils';

/** The full options you can pass to the `connect` function */
export type FullConnectParameters = AssetSourcesHook &
  BuildItemPresentationInfoHook &
  ContentAreaSidebarItemsHook &
  CustomBlockStylesForStructuredTextFieldHook &
  CustomMarksForStructuredTextFieldHook &
  ExecuteFieldDropdownActionHook &
  ExecuteItemFormDropdownActionHook &
  ExecuteItemsDropdownActionHook &
  ExecuteSchemaItemTypeDropdownActionHook &
  ExecuteUploadsDropdownActionHook &
  FieldDropdownActionsHook &
  InitialLocationQueryForItemSelectorHook &
  ItemCollectionOutletsHook &
  ItemFormDropdownActionsHook &
  ItemFormOutletsHook &
  ItemFormSidebarPanelsHook &
  ItemFormSidebarsHook &
  ItemsDropdownActionsHook &
  MainNavigationTabsHook &
  ManualFieldExtensionsHook &
  OnBeforeItemsDestroyHook &
  OnBeforeItemsPublishHook &
  OnBeforeItemsUnpublishHook &
  OnBeforeItemUpsertHook &
  OnBootHook &
  OverrideFieldExtensionsHook &
  OverrideSeoPreviewHook &
  RenderAssetSourceHook &
  RenderConfigScreenHook &
  RenderFieldExtensionHook &
  RenderItemCollectionOutletHook &
  RenderItemFormOutletHook &
  RenderItemFormSidebarHook &
  RenderItemFormSidebarPanelHook &
  RenderManualFieldExtensionConfigScreenHook &
  RenderModalHook &
  RenderPageHook &
  RenderInspectorHook &
  RenderInspectorPanelHook &
  RenderUploadSidebarHook &
  RenderUploadSidebarPanelHook &
  SchemaItemTypeDropdownActionsHook &
  SettingsAreaSidebarItemGroupsHook &
  UploadsDropdownActionsHook &
  UploadSidebarPanelsHook &
  UploadSidebarsHook &
  ValidateManualFieldExtensionParametersHook;

type HostAppearance = {
  colorScheme?: 'light' | 'dark';
  rootFontSize?: number;
};

/**
 * Mirrors the host's appearance onto the plugin's `<html>`: color scheme and
 * root font size. Runs on the first settings read and on every `onChange`.
 */
function applyHostAppearance(properties: unknown): void {
  if (typeof document === 'undefined') return;
  const { colorScheme, rootFontSize } =
    (properties as HostAppearance | null) ?? {};
  applyColorScheme(colorScheme);
  applyRootFontSize(rootFontSize);
}

function applyRootFontSize(next: number | undefined): void {
  // Hosts that predate the property leave the plugin's own default in place.
  // Reject non-positive/non-finite values too: a host bug or a transient 0
  // during boot would otherwise set `font-size: 0px` and collapse every
  // rem-based size in the plugin to nothing.
  if (typeof next !== 'number' || !Number.isFinite(next) || next <= 0) return;
  // The host's <html> font size steps with the viewport width; mirroring it
  // makes rem-based sizes (every --font-size-* and --spacing-* token) measure
  // the same on both sides of the iframe boundary.
  const px = `${next}px`;
  // `applyHostAppearance` runs on every ctx update (i.e. every keystroke in a
  // sibling field). Writing `fontSize` unconditionally would reflow the whole
  // rem-based frame each time, so only touch the DOM when the value changed.
  if (document.documentElement.style.fontSize === px) return;
  document.documentElement.style.fontSize = px;
}

function applyColorScheme(next: 'light' | 'dark' | undefined): void {
  if (next !== 'light' && next !== 'dark') return;
  if (document.documentElement.dataset.colorScheme === next) return;
  document.documentElement.dataset.colorScheme = next;
  // Also set the actual `color-scheme` CSS property on the root so that
  // `light-dark()` resolves to the correct branch and native form controls /
  // scrollbars match — everywhere in the plugin frame, including DOM rendered
  // outside any `Canvas`/portal. The `data-color-scheme` attribute above is
  // just a hook for explicit CSS branching; it doesn't drive `light-dark()`.
  document.documentElement.style.colorScheme = next;
}

export async function connect(
  rawConfiguration: Partial<FullConnectParameters> = {},
): Promise<void> {
  let onChangeListener: ((newSettings: any) => void) | null = null;

  let callMethodMergingBootCtxExecutor:
    | ((
        methodName: string,
        methodArgs: unknown[],
        extraCtxProperties: Record<string, unknown>,
        extraCtxMethodKeys: string[],
        methodCallId: string,
      ) => void)
    | null = null;

  const configuration = {
    ...rawConfiguration,
    overrideFieldExtensions: fromOneFieldIntoMultipleAndResultsById(
      rawConfiguration.overrideFieldExtensions,
    ),
    customMarksForStructuredTextField: fromOneFieldIntoMultipleAndResultsById(
      rawConfiguration.customMarksForStructuredTextField,
    ),
    customBlockStylesForStructuredTextField:
      fromOneFieldIntoMultipleAndResultsById(
        rawConfiguration.customBlockStylesForStructuredTextField,
      ),
  };

  // Chromium deliberately slows the deserialization of cross-origin messages
  // of 16 KB or more when `event.data` is read before `event.origin`: it
  // re-deserializes the payload 4-8 times in a throwaway isolate to mask
  // timing (MaskDeserializationTimings in message_event.cc). Penpal 4 reads
  // `data` first. `message` events target `window` directly, so this listener
  // runs before Penpal's simply because it is registered first (added before
  // connectToParent below); reading `origin` here clears the flag for the
  // event, so every message takes the fast path. The value is returned, not
  // discarded, so that minifiers with `pure_getters` enabled keep the read.
  // No-op where deserialization is eager (Firefox, Safari).
  window.addEventListener('message', (event) => event.origin, true);

  const penpalConnection = connectToParent({
    methods: {
      // Protocol revision, not the npm version: it's bumped by hand whenever
      // the host needs to tell what a plugin understands. 0.4.0 says this
      // plugin reads an asset's `default_field_metadata` with `alt`, `title`
      // and `custom_data` keyed by locale, rather than one hash per locale.
      // 0.5.0 says that the `icon` of this plugin is a Lucide name: the host
      // reads the icon names of an older plugin in the icon set of its SDK.
      sdkVersion: () => '0.5.0',
      implementedHooks: () =>
        Object.fromEntries(
          Object.keys(rawConfiguration).map((hook) => {
            return [hook, true];
          }),
        ),
      // What hooks should we expose via penpal as direct callable methods by CMS?
      // * all renderXXX hooks will be called via onChange() -> bootstrapper, so not needed
      // * all non-render hooks ending with ctx will be called via callMethodMergingBootCtx(), so not needed
      // * only the non-render hooks NOT ending with ctx need to be directly called by the CMS!
      // In the following lines we're exposing more than needed (all non-render hooks).. but it's OK.
      ...Object.fromEntries(
        Object.entries(configuration).filter(
          ([key]) => !key.startsWith('render'),
        ),
      ),
      onChange(newSettings: unknown) {
        applyHostAppearance(newSettings);
        if (onChangeListener) {
          onChangeListener(newSettings);
        }
      },
      callMethodMergingBootCtx(
        methodName: string,
        methodArgs: unknown[],
        extraCtxProperties: Record<string, unknown>,
        extraCtxMethodKeys: string[],
        methodCallId: string,
      ) {
        if (!callMethodMergingBootCtxExecutor) {
          return null;
        }
        return callMethodMergingBootCtxExecutor(
          methodName,
          methodArgs,
          extraCtxProperties,
          extraCtxMethodKeys,
          methodCallId,
        );
      },
    },
  });

  // `forwardKeyDown` is for the SDK only: it does not go in the ctx
  const { forwardKeyDown, ...methods } = await penpalConnection.promise;
  forwardUnhandledKeys(forwardKeyDown);

  const initialProperties = await methods.getSettings();
  applyHostAppearance(initialProperties);

  if (initialProperties.mode === 'onBoot') {
    let currentProperties = initialProperties;

    onChangeListener = (newProperties) => {
      currentProperties = newProperties;
    };

    callMethodMergingBootCtxExecutor = (
      methodName: string,
      methodArgs: unknown[],
      extraCtxProperties: Record<string, unknown>,
      extraCtxMethodKeys: string[],
      methodCallId: string,
    ) => {
      if (!(methodName in configuration)) {
        return undefined;
      }

      return (configuration as any)[methodName](...methodArgs, {
        ...omit(methods, ['getSettings', 'setHeight']),
        ...omit(currentProperties, ['mode', 'bodyPadding']),
        ...Object.fromEntries(
          extraCtxMethodKeys.map((methodName) => [
            methodName,
            function createAdditionalMethodProxy(...args: any[]) {
              return (methods as any).callAdditionalCtxMethod(
                methodCallId,
                methodName,
                args,
              );
            },
          ]),
        ),
        ...extraCtxProperties,
      });
    };

    if (configuration.onBoot) {
      configuration.onBoot({
        ...methods,
        ...currentProperties,
      });
    }
  }

  type EnsureAllBootstrappers = {
    [K in keyof ExtractRenderHooks<FullConnectParameters>]: Bootstrapper<K>;
  };

  const availableBootstrappers: EnsureAllBootstrappers = {
    renderAssetSource: renderAssetSourceBootstrapper,
    renderConfigScreen: renderConfigScreenBootstrapper,
    renderFieldExtension: renderFieldExtensionBootstrapper,
    renderItemCollectionOutlet: renderItemCollectionOutletBootstrapper,
    renderItemFormOutlet: renderItemFormOutletBootstrapper,
    renderItemFormSidebar: renderItemFormSidebarBootstrapper,
    renderItemFormSidebarPanel: renderItemFormSidebarPanelBootstrapper,
    renderManualFieldExtensionConfigScreen:
      renderManualFieldExtensionConfigScreenBootstrapper,
    renderModal: renderModalBootstrapper,
    renderPage: renderPageBootstrapper,
    renderInspector: renderInspectorBootstrapper,
    renderInspectorPanel: renderInspectorPanelBootstrapper,
    renderUploadSidebar: renderUploadSidebarBootstrapper,
    renderUploadSidebarPanel: renderUploadSidebarPanelBootstrapper,
  };

  for (const bootstrapper of Object.values(availableBootstrappers)) {
    const result = bootstrapper(configuration, methods, initialProperties);

    if (result) {
      onChangeListener = result;
      break;
    }
  }
}
