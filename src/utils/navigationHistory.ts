import type { ActiveTab } from '../types';

export const APP_HISTORY_NAMESPACE = 'uma-palavra-de-fe';

export type AppHistoryEntryKind = 'exit-guard' | 'tab' | 'modal';
export type AppModalKind = 'context' | 'verse-image' | 'saint-image';

export interface AppHistoryState {
  app: typeof APP_HISTORY_NAMESPACE;
  kind: AppHistoryEntryKind;
  tab: ActiveTab;
  modal?: AppModalKind;
  depth: number;
}

export interface NavigationSnapshot {
  activeTab: ActiveTab;
  hasOpenModal: boolean;
  showExitPrompt: boolean;
}

export type PopStateDecision =
  | {
      type: 'navigate-tab';
      tab: ActiveTab;
      depth: number;
      closeModals: boolean;
      closeExitPrompt: boolean;
    }
  | {
      type: 'restore-modal-tab';
      tab: ActiveTab;
      modal: AppModalKind;
      depth: number;
      closeExitPrompt: boolean;
    }
  | {
      type: 'return-to-home';
      tab: 'inicio';
      rePushHome: boolean;
    }
  | {
      type: 'close-modal-stay';
      tab: ActiveTab;
      rePushTab: boolean;
    }
  | {
      type: 'prompt-exit';
    };

const VALID_TABS: ReadonlySet<string> = new Set<ActiveTab>([
  'inicio',
  'devocional',
  'evangelho',
  'oracao-do-dia',
  'oracoes-classicas',
  'terco',
  'santo',
  'favoritos',
  'historico',
]);

const VALID_MODALS: ReadonlySet<string> = new Set<AppModalKind>([
  'context',
  'verse-image',
  'saint-image',
]);

export function isAppHistoryState(raw: unknown): raw is AppHistoryState {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Record<string, unknown>;
  if (candidate.app !== APP_HISTORY_NAMESPACE) return false;
  if (
    candidate.kind !== 'exit-guard' &&
    candidate.kind !== 'tab' &&
    candidate.kind !== 'modal'
  ) {
    return false;
  }
  if (typeof candidate.tab !== 'string' || !VALID_TABS.has(candidate.tab)) return false;
  if (typeof candidate.depth !== 'number' || !Number.isFinite(candidate.depth)) return false;
  if (
    candidate.modal !== undefined &&
    (typeof candidate.modal !== 'string' || !VALID_MODALS.has(candidate.modal))
  ) {
    return false;
  }
  return true;
}

export function createExitGuardState(): AppHistoryState {
  return {
    app: APP_HISTORY_NAMESPACE,
    kind: 'exit-guard',
    tab: 'inicio',
    depth: 0,
  };
}

export function createTabHistoryState(tab: ActiveTab, depth: number): AppHistoryState {
  return {
    app: APP_HISTORY_NAMESPACE,
    kind: 'tab',
    tab,
    depth: Math.max(1, depth),
  };
}

export function createModalHistoryState(
  tab: ActiveTab,
  modal: AppModalKind,
  depth: number,
): AppHistoryState {
  return {
    app: APP_HISTORY_NAMESPACE,
    kind: 'modal',
    tab,
    modal,
    depth: Math.max(2, depth),
  };
}

/**
 * Pure state-transition resolver for browser/mobile hardware Back & Forward navigation (`popstate`).
 * - Back while a modal is open closes the modal and returns to the active tab.
 * - Back while on any secondary tab walks back through visited tabs until reaching `inicio` (Home).
 * - Back once more from `inicio` (landing on `exit-guard`) asks the user whether to close the app.
 * - Forward moves forward through previously visited tabs cleanly.
 */
export function resolvePopStateTransition(
  poppedState: unknown,
  current: NavigationSnapshot,
): PopStateDecision {
  if (isAppHistoryState(poppedState)) {
    if (poppedState.kind === 'tab') {
      return {
        type: 'navigate-tab',
        tab: poppedState.tab,
        depth: poppedState.depth,
        closeModals: true,
        closeExitPrompt: true,
      };
    }

    if (poppedState.kind === 'modal' && poppedState.modal) {
      return {
        type: 'restore-modal-tab',
        tab: poppedState.tab,
        modal: poppedState.modal,
        depth: poppedState.depth,
        closeExitPrompt: true,
      };
    }

    // kind === 'exit-guard'
    if (current.hasOpenModal) {
      return {
        type: 'close-modal-stay',
        tab: current.activeTab,
        rePushTab: true,
      };
    }

    if (current.activeTab !== 'inicio') {
      return {
        type: 'return-to-home',
        tab: 'inicio',
        rePushHome: true,
      };
    }

    return { type: 'prompt-exit' };
  }

  // Unknown or external history entry encountered via back press
  if (current.hasOpenModal) {
    return {
      type: 'close-modal-stay',
      tab: current.activeTab,
      rePushTab: true,
    };
  }

  if (current.activeTab !== 'inicio') {
    return {
      type: 'return-to-home',
      tab: 'inicio',
      rePushHome: true,
    };
  }

  return { type: 'prompt-exit' };
}
