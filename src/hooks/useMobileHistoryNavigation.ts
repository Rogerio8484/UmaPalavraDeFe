import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActiveTab } from '../types';
import {
  type AppModalKind,
  createExitGuardState,
  createModalHistoryState,
  createTabHistoryState,
  isAppHistoryState,
  resolvePopStateTransition,
} from '../utils/navigationHistory';

interface UseMobileHistoryNavigationOptions {
  activeTab: ActiveTab;
  hasOpenModal: boolean;
  onSetTab: (tab: ActiveTab) => void;
  onCloseAllModals: () => void;
}

export function useMobileHistoryNavigation({
  activeTab,
  hasOpenModal,
  onSetTab,
  onCloseAllModals,
}: UseMobileHistoryNavigationOptions) {
  const [showExitPrompt, setShowExitPrompt] = useState(false);
  const [exitedApp, setExitedApp] = useState(false);

  const activeTabRef = useRef<ActiveTab>(activeTab);
  const hasOpenModalRef = useRef<boolean>(hasOpenModal);
  const showExitPromptRef = useRef<boolean>(showExitPrompt);
  const currentDepthRef = useRef<number>(1);
  const isExitingRef = useRef<boolean>(false);
  const initializedRef = useRef<boolean>(false);

  activeTabRef.current = activeTab;
  hasOpenModalRef.current = hasOpenModal;
  showExitPromptRef.current = showExitPrompt;

  const initGuardStack = useCallback(() => {
    if (typeof window === 'undefined') return;
    const guardState = createExitGuardState();
    const homeState = createTabHistoryState('inicio', 1);
    window.history.replaceState(guardState, '');
    window.history.pushState(homeState, '');
    currentDepthRef.current = 1;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || initializedRef.current) return;
    initializedRef.current = true;
    initGuardStack();
  }, [initGuardStack]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    function handlePopState(event: PopStateEvent) {
      if (isExitingRef.current) return;

      const decision = resolvePopStateTransition(event.state, {
        activeTab: activeTabRef.current,
        hasOpenModal: hasOpenModalRef.current,
        showExitPrompt: showExitPromptRef.current,
      });

      switch (decision.type) {
        case 'navigate-tab': {
          currentDepthRef.current = decision.depth;
          if (decision.closeModals && hasOpenModalRef.current) {
            onCloseAllModals();
          }
          if (decision.closeExitPrompt && showExitPromptRef.current) {
            setShowExitPrompt(false);
          }
          if (activeTabRef.current !== decision.tab) {
            onSetTab(decision.tab);
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }
          break;
        }
        case 'restore-modal-tab': {
          currentDepthRef.current = decision.depth;
          if (decision.closeExitPrompt && showExitPromptRef.current) {
            setShowExitPrompt(false);
          }
          if (activeTabRef.current !== decision.tab) {
            onSetTab(decision.tab);
          }
          break;
        }
        case 'close-modal-stay': {
          onCloseAllModals();
          if (decision.rePushTab) {
            const nextDepth = Math.max(1, currentDepthRef.current);
            window.history.pushState(createTabHistoryState(decision.tab, nextDepth), '');
            currentDepthRef.current = nextDepth;
          }
          break;
        }
        case 'return-to-home': {
          onCloseAllModals();
          onSetTab('inicio');
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          if (decision.rePushHome) {
            window.history.pushState(createTabHistoryState('inicio', 1), '');
            currentDepthRef.current = 1;
          }
          break;
        }
        case 'prompt-exit': {
          currentDepthRef.current = 0;
          setShowExitPrompt(true);
          break;
        }
      }
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [onCloseAllModals, onSetTab]);

  const navigateToTab = useCallback(
    (nextTab: ActiveTab) => {
      if (typeof window === 'undefined') {
        onSetTab(nextTab);
        return;
      }

      if (showExitPromptRef.current) {
        setShowExitPrompt(false);
      }

      if (nextTab === activeTabRef.current) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      onCloseAllModals();
      onSetTab(nextTab);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

      // Returning directly to Home resets depth cleanly back to 1 so one Back press asks to exit.
      if (nextTab === 'inicio' && currentDepthRef.current > 1) {
        const stepsBack = currentDepthRef.current - 1;
        currentDepthRef.current = 1;
        window.history.go(-stepsBack);
        return;
      }

      const nextDepth = Math.max(1, currentDepthRef.current) + 1;
      currentDepthRef.current = nextDepth;
      window.history.pushState(createTabHistoryState(nextTab, nextDepth), '');
    },
    [onCloseAllModals, onSetTab],
  );

  const pushModalHistory = useCallback((modal: AppModalKind) => {
    if (typeof window === 'undefined') return;
    const nextDepth = Math.max(1, currentDepthRef.current) + 1;
    currentDepthRef.current = nextDepth;
    window.history.pushState(createModalHistoryState(activeTabRef.current, modal, nextDepth), '');
  }, []);

  const popModalHistoryIfActive = useCallback(() => {
    if (typeof window === 'undefined') return;
    const current = window.history.state;
    if (isAppHistoryState(current) && current.kind === 'modal') {
      window.history.back();
    }
  }, []);

  const cancelExit = useCallback(() => {
    setShowExitPrompt(false);
    if (typeof window === 'undefined') return;
    // Restore the active Home entry above the exit guard so the next Back press asks again.
    if (currentDepthRef.current === 0) {
      window.history.pushState(createTabHistoryState('inicio', 1), '');
      currentDepthRef.current = 1;
    }
  }, []);

  const confirmExit = useCallback(() => {
    isExitingRef.current = true;
    setShowExitPrompt(false);

    if (typeof window === 'undefined') return;

    // 1. Attempt native close (works in installed PWAs / standalone WebViews / script-opened tabs)
    try {
      window.close();
    } catch {
      // Browsers restrict window.close() on regular tabs
    }

    // 2. Navigate back past the exit-guard entry if there is a prior page in browser history
    try {
      window.history.back();
    } catch {
      // Ignore navigation errors
    }

    // 3. Fallback when opened directly in a standalone browser tab with no previous page
    window.setTimeout(() => {
      if (isExitingRef.current) {
        setExitedApp(true);
      }
    }, 280);
  }, []);

  const reopenApp = useCallback(() => {
    isExitingRef.current = false;
    setExitedApp(false);
    setShowExitPrompt(false);
    onSetTab('inicio');
    initGuardStack();
  }, [initGuardStack, onSetTab]);

  return {
    showExitPrompt,
    exitedApp,
    navigateToTab,
    pushModalHistory,
    popModalHistoryIfActive,
    cancelExit,
    confirmExit,
    reopenApp,
  };
}
