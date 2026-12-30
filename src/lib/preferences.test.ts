import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_VERSION,
  SIMULATION_SPEEDS,
  isSimulationSpeed,
  migratePreferences,
  sanitizePreferences,
  sanitizeGlossarySaved
} from './preferences';

describe('preference schema', () => {
  it('accepts every supported value', () => {
    expect(
      sanitizePreferences({
        language: 'en',
        audioEnabled: false,
        simSpeed: 2,
        hasSeenGuide: true,
        hasDismissedManualHelp: true,
        completedChapterIds: ['osi-model', 'osi-model', 'not-a-chapter'],
        completedTopicIds: ['osi-why-layers', 'osi-why-layers', 'not-a-topic']
      })
    ).toEqual({
      language: 'en',
      audioEnabled: false,
      simSpeed: 2,
      hasSeenGuide: true,
      hasDismissedManualHelp: true,
      completedChapterIds: ['osi-model'],
      completedTopicIds: ['osi-why-layers'],
      glossarySaved: []
    });
  });

  it('restores the default for each missing or out-of-domain field', () => {
    expect(
      sanitizePreferences({
        language: 'fr',
        audioEnabled: 'false',
        simSpeed: 99,
        hasSeenGuide: 1,
        hasDismissedManualHelp: 'true'
      })
    ).toEqual(DEFAULT_PREFERENCES);
  });

  it.each([null, undefined, 'preferences', 1, true, []])(
    'restores all defaults for a non-object payload: %j',
    (value) => {
      expect(sanitizePreferences(value)).toEqual(DEFAULT_PREFERENCES);
    }
  );

  it('preserves valid fields while replacing only invalid ones', () => {
    expect(
      sanitizePreferences({
        language: 'en',
        audioEnabled: 'yes',
        simSpeed: 0.5,
        hasSeenGuide: false,
        completedChapterIds: ['ethernet-switching'],
        completedTopicIds: ['ethernet-frame-mac', 'not-a-topic']
      })
    ).toEqual({
      language: 'en',
      audioEnabled: true,
      simSpeed: 0.5,
      hasSeenGuide: false,
      hasDismissedManualHelp: false,
      completedChapterIds: ['ethernet-switching'],
      completedTopicIds: ['ethernet-frame-mac'],
      glossarySaved: []
    });
  });

  it('drops properties outside the persistence allowlist', () => {
    expect(
      sanitizePreferences({
        ...DEFAULT_PREFERENCES,
        logs: [{ message: 'must not be restored' }],
        activeAttack: 'spoofing',
        __proto__: { polluted: true }
      })
    ).toEqual(DEFAULT_PREFERENCES);
  });

  it('migrates the previous unversioned schema', () => {
    expect(
      migratePreferences(
        {
          language: 'en',
          audioEnabled: false,
          simSpeed: 2,
          hasSeenGuide: true
        },
        0
      )
    ).toEqual({
      language: 'en',
      audioEnabled: false,
      simSpeed: 2,
      hasSeenGuide: true,
      hasDismissedManualHelp: false,
      completedChapterIds: [],
      completedTopicIds: [],
      glossarySaved: []
    });
  });

  it('sanitizes tampered fields while migrating the previous schema', () => {
    expect(
      migratePreferences(
        {
          language: 'en',
          audioEnabled: false,
          simSpeed: -1,
          hasSeenGuide: 'true'
        },
        0
      )
    ).toEqual({
      language: 'en',
      audioEnabled: false,
      simSpeed: 1,
      hasSeenGuide: false,
      hasDismissedManualHelp: false,
      completedChapterIds: [],
      completedTopicIds: [],
      glossarySaved: []
    });
  });

  it('migrates version 2 without losing chapter progress and enables first-visit manual help', () => {
    expect(
      migratePreferences(
        {
          language: 'en',
          audioEnabled: false,
          simSpeed: 2,
          hasSeenGuide: true,
          completedChapterIds: ['osi-model', 'unknown', 'osi-model']
        },
        2
      )
    ).toEqual({
      language: 'en',
      audioEnabled: false,
      simSpeed: 2,
      hasSeenGuide: true,
      hasDismissedManualHelp: false,
      completedChapterIds: ['osi-model'],
      completedTopicIds: [],
      glossarySaved: []
    });
  });

  it('migrates version 3 without losing chapter progress and defaults topic progress to empty', () => {
    expect(
      migratePreferences(
        {
          language: 'it',
          audioEnabled: true,
          simSpeed: 1,
          hasSeenGuide: true,
          hasDismissedManualHelp: true,
          completedChapterIds: ['osi-model']
        },
        3
      )
    ).toEqual({
      language: 'it',
      audioEnabled: true,
      simSpeed: 1,
      hasSeenGuide: true,
      hasDismissedManualHelp: true,
      completedChapterIds: ['osi-model'],
      completedTopicIds: [],
      glossarySaved: []
    });
  });

  it('preserves and sanitizes per-topic progress when migrating the version 3 schema', () => {
    expect(
      migratePreferences(
        {
          ...DEFAULT_PREFERENCES,
          completedTopicIds: ['osi-why-layers', 'unknown-topic', 'osi-why-layers', 'ipv4-vlsm']
        },
        3
      ).completedTopicIds
    ).toEqual(['osi-why-layers', 'ipv4-vlsm']);
  });

  it.each([null, 'false', 1, [], { dismissed: true }])('rejects malformed manual-help flags: %j', (value) => {
    expect(sanitizePreferences({ hasDismissedManualHelp: value }).hasDismissedManualHelp).toBe(false);
  });

  it.each([-1, PREFERENCES_STORAGE_VERSION + 1, 999])(
    'does not guess an unknown storage schema version: %d',
    (version) => {
      expect(
        migratePreferences(
          {
            language: 'en',
            audioEnabled: false,
            simSpeed: 2,
            hasSeenGuide: true
          },
          version
        )
      ).toEqual(DEFAULT_PREFERENCES);
    }
  );

  it('exposes immutable defaults and the exact speed domain', () => {
    expect(Object.isFrozen(DEFAULT_PREFERENCES)).toBe(true);
    expect(SIMULATION_SPEEDS).toEqual([0.5, 1, 2]);
    expect(SIMULATION_SPEEDS.every(isSimulationSpeed)).toBe(true);
    expect(isSimulationSpeed(Number.NaN)).toBe(false);
    expect(isSimulationSpeed('1')).toBe(false);
  });

  it('keeps only well-formed, unique glossary bookmarks', () => {
    const ok = 'Three-way handshake';
    expect(sanitizeGlossarySaved([ok, ok, 'ARP', 42, '', ' padded', 'bad\u0001', 'x'.repeat(121)])).toEqual([
      ok,
      'ARP'
    ]);
    expect(sanitizeGlossarySaved('ARP')).toEqual([]);
    expect(sanitizeGlossarySaved(Array.from({ length: 600 }, (_, i) => 'T' + i))).toHaveLength(500);
  });
});
