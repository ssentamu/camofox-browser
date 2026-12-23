import { describe, expect, test } from '@jest/globals';
import { OS_NAME } from 'camoufox-js/dist/pkgman.js';
import {
  BUNDLED_CAMOUFOX_RELEASE,
  BUNDLED_CAMOUFOX_VERSION,
  PinnedCamoufoxFetcher,
  isNewerThanBundled,
} from '../../lib/camoufox-download.js';

describe('bundled Camoufox download', () => {
  test('resolves the pinned release without querying the releases API', async () => {
    const fetcher = new PinnedCamoufoxFetcher();
    await fetcher.init();
    const tag = `${BUNDLED_CAMOUFOX_VERSION}-${BUNDLED_CAMOUFOX_RELEASE}`;

    expect(fetcher._version_obj.fullString).toBe(tag);
    expect(fetcher._version_obj.isSupported()).toBe(true);
    expect(fetcher._url).toBe(
      `https://github.com/daijro/camoucat/releases/download/v${tag}/camoufox-${tag}-${OS_NAME}.${fetcher.arch}.zip`
    );
  });

  test.each([
    ['159.0', 'beta.43', true],
    ['152.0.5', 'beta.1', true],
    ['152.0.4', 'beta.31', true],
    ['152.0.4', 'beta.30', false],
    ['152.0.4', 'beta.29', false],
    ['135.0.1', 'beta.24', false],
    [undefined, undefined, false],
  ])('treats installed %s-%s as newer: %s', (version, release, expected) => {
    expect(isNewerThanBundled({ version, release })).toBe(expected);
  });
});
