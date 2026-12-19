/**
 * Runtime refresh of the latest release.
 *
 * src/data/releases.json is bundled at build time, so it lags behind a new
 * release until `npm run sync:data` runs again. The download page re-reads
 * version_map.json — the same file the launcher uses to check for updates —
 * and switches to the newer version when it finds one.
 *
 * Gitee mirrors this file for mainland users, but its raw endpoint sends no
 * Access-Control-Allow-Origin header, so browsers cannot read it; only CORS
 * enabled sources are listed here.
 */

import {useEffect, useState} from 'react';
import releases from '@site/src/data/releases.json';

const SOURCES = [
  'https://fastly.jsdelivr.net/gh/FCL-Team/FoldCraftLauncher@main/version_map.json',
  'https://cdn.jsdelivr.net/gh/FCL-Team/FoldCraftLauncher@main/version_map.json',
  'https://raw.githubusercontent.com/FCL-Team/FoldCraftLauncher/main/version_map.json',
];

const ARCHES = ['arm64-v8a', 'all', 'armeabi-v7a', 'x86_64', 'x86'];
const TIMEOUT_MS = 6000;

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {signal: controller.signal});
    if (!response.ok) {
      throw new Error(url + ' returned ' + response.status);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function newestEntry(versionMap) {
  const entries = Array.isArray(versionMap) ? versionMap : [versionMap];
  return entries.reduce(
    (newest, entry) =>
      !newest || entry.versionCode > newest.versionCode ? entry : newest,
    null,
  );
}

function toLatest(entry) {
  const tag = entry.versionName;
  const changelogFor = (lang) => {
    const item = (entry.description || []).find((item) => item.lang === lang);
    return item ? item.text : '';
  };
  const releaseBase =
    'https://github.com/FCL-Team/FoldCraftLauncher/releases/download/' + tag;

  return {
    tag,
    versionName: tag,
    versionCode: entry.versionCode,
    date: entry.date,
    publishedAt: String(entry.date || '').replace(/\./g, '-'),
    releaseUrl:
      'https://github.com/FCL-Team/FoldCraftLauncher/releases/tag/' + tag,
    netdiskUrl: entry.netdiskUrl || '',
    changelog: {en: changelogFor('en'), zh: changelogFor('zh_CN')},
    // version_map.json only carries the universal APK, so the per-architecture
    // links are rebuilt from the release naming scheme. Size and download
    // counts stay unknown until the next sync.
    assets: ARCHES.map((arch) => {
      const name = 'FCL-release-' + tag + '-' + arch + '.apk';
      return {arch, name, url: releaseBase + '/' + name};
    }),
  };
}

export function useLatestRelease() {
  const [remote, setRemote] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const url of SOURCES) {
        try {
          const entry = newestEntry(await fetchJson(url));
          if (
            entry &&
            entry.versionCode > releases.latest.versionCode &&
            !cancelled
          ) {
            setRemote(entry);
          }
          return;
        } catch (error) {
          // Try the next mirror.
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return remote ? toLatest(remote) : releases.latest;
}
