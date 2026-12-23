import { DefaultAddons, maybeDownloadAddons } from 'camoufox-js/dist/addons.js';
import { ALLOW_GEOIP, downloadMMDB } from 'camoufox-js/dist/locale.js';
import { CamoufoxFetcher, OS_NAME } from 'camoufox-js/dist/pkgman.js';
import { pathToFileURL } from 'node:url';

// Known-good browser for the pinned camoufox-js and playwright-core versions.
// `camoufox-js fetch` always takes the newest release, and v159 stops reporting
// popups to Playwright. Run the browser tests before changing this.
export const BUNDLED_CAMOUFOX_VERSION = '152.0.4';
export const BUNDLED_CAMOUFOX_RELEASE = 'beta.30';

// Uses the exact release URL rather than searching the releases API, which only
// lists the newest 30 releases and would eventually stop returning this one.
export class PinnedCamoufoxFetcher extends CamoufoxFetcher {
  async fetchLatest() {
    const tag = `${BUNDLED_CAMOUFOX_VERSION}-${BUNDLED_CAMOUFOX_RELEASE}`;
    const name = `camoufox-${tag}-${OS_NAME}.${this.arch}.zip`;
    const asset = this.checkAsset({
      name,
      browser_download_url: `https://github.com/daijro/camoucat/releases/download/v${tag}/${name}`,
    });
    if (!asset) this.missingAssetError();
    [this._version_obj, this._url] = asset;
  }
}

export async function downloadBundledCamoufox() {
  await new PinnedCamoufoxFetcher().install();
  if (ALLOW_GEOIP) await downloadMMDB();
  await maybeDownloadAddons(DefaultAddons);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  downloadBundledCamoufox().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
