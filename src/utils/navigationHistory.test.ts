import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createExitGuardState,
  createModalHistoryState,
  createTabHistoryState,
  isAppHistoryState,
  resolvePopStateTransition,
} from './navigationHistory';

test('isAppHistoryState validates well-formed app states and rejects external objects', () => {
  assert.equal(isAppHistoryState(createExitGuardState()), true);
  assert.equal(isAppHistoryState(createTabHistoryState('santo', 2)), true);
  assert.equal(isAppHistoryState(createModalHistoryState('inicio', 'context', 2)), true);

  assert.equal(isAppHistoryState(null), false);
  assert.equal(isAppHistoryState({}), false);
  assert.equal(isAppHistoryState({ app: 'other', kind: 'tab', tab: 'inicio', depth: 1 }), false);
  assert.equal(
    isAppHistoryState({ app: 'uma-palavra-de-fe', kind: 'tab', tab: 'invalid', depth: 1 }),
    false,
  );
});

test('walks back through visited tabs all the way to Home and closes any open modal', () => {
  const fromHistorico = resolvePopStateTransition(createTabHistoryState('favoritos', 3), {
    activeTab: 'historico',
    hasOpenModal: false,
    showExitPrompt: false,
  });
  assert.deepEqual(fromHistorico, {
    type: 'navigate-tab',
    tab: 'favoritos',
    depth: 3,
    closeModals: true,
    closeExitPrompt: true,
  });

  const fromSantoToHome = resolvePopStateTransition(createTabHistoryState('inicio', 1), {
    activeTab: 'santo',
    hasOpenModal: false,
    showExitPrompt: false,
  });
  assert.deepEqual(fromSantoToHome, {
    type: 'navigate-tab',
    tab: 'inicio',
    depth: 1,
    closeModals: true,
    closeExitPrompt: true,
  });

  const fromModalToTab = resolvePopStateTransition(createTabHistoryState('santo', 2), {
    activeTab: 'santo',
    hasOpenModal: true,
    showExitPrompt: false,
  });
  assert.deepEqual(fromModalToTab, {
    type: 'navigate-tab',
    tab: 'santo',
    depth: 2,
    closeModals: true,
    closeExitPrompt: true,
  });
});

test('prompts exit confirmation when pressing Back one more time from Home', () => {
  const decision = resolvePopStateTransition(createExitGuardState(), {
    activeTab: 'inicio',
    hasOpenModal: false,
    showExitPrompt: false,
  });
  assert.deepEqual(decision, { type: 'prompt-exit' });
});

test('returns to Home first before prompting exit if exit-guard is hit from a non-Home tab', () => {
  const decision = resolvePopStateTransition(createExitGuardState(), {
    activeTab: 'favoritos',
    hasOpenModal: false,
    showExitPrompt: false,
  });
  assert.deepEqual(decision, {
    type: 'return-to-home',
    tab: 'inicio',
    rePushHome: true,
  });
});

test('closes open modal before exiting if exit-guard is hit while modal is open', () => {
  const decision = resolvePopStateTransition(createExitGuardState(), {
    activeTab: 'inicio',
    hasOpenModal: true,
    showExitPrompt: false,
  });
  assert.deepEqual(decision, {
    type: 'close-modal-stay',
    tab: 'inicio',
    rePushTab: true,
  });
});

test('supports forward arrow navigation from exit prompt back into Home tab', () => {
  const decision = resolvePopStateTransition(createTabHistoryState('inicio', 1), {
    activeTab: 'inicio',
    hasOpenModal: false,
    showExitPrompt: true,
  });
  assert.deepEqual(decision, {
    type: 'navigate-tab',
    tab: 'inicio',
    depth: 1,
    closeModals: true,
    closeExitPrompt: true,
  });
});

test('validates and walks back across the devotional tabs (devocional, evangelho, oracao-do-dia, oracoes-classicas, terco)', () => {
  assert.equal(isAppHistoryState(createTabHistoryState('devocional', 2)), true);
  assert.equal(isAppHistoryState(createTabHistoryState('evangelho', 3)), true);
  assert.equal(isAppHistoryState(createTabHistoryState('oracao-do-dia', 4)), true);
  assert.equal(isAppHistoryState(createTabHistoryState('oracoes-classicas', 5)), true);
  assert.equal(isAppHistoryState(createTabHistoryState('terco', 6)), true);

  const fromDevocionalToHome = resolvePopStateTransition(createTabHistoryState('inicio', 1), {
    activeTab: 'devocional',
    hasOpenModal: false,
    showExitPrompt: false,
  });
  assert.deepEqual(fromDevocionalToHome, {
    type: 'navigate-tab',
    tab: 'inicio',
    depth: 1,
    closeModals: true,
    closeExitPrompt: true,
  });

  const fromTercoToEvangelho = resolvePopStateTransition(createTabHistoryState('evangelho', 3), {
    activeTab: 'terco',
    hasOpenModal: false,
    showExitPrompt: false,
  });
  assert.deepEqual(fromTercoToEvangelho, {
    type: 'navigate-tab',
    tab: 'evangelho',
    depth: 3,
    closeModals: true,
    closeExitPrompt: true,
  });
});

