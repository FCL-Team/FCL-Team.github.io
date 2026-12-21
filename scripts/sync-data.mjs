#!/usr/bin/env node
/**
 * Refresh the release data used by the website.
 *
 *   npm run sync:data
 *
 * Pulls the latest release, its changelog (English and Chinese), download
 * assets and repository statistics, then writes:
 *
 *   src/data/releases.json
 *   src/data/contributors.json
 *   src/data/docContributors.json   (authors of each docs page)
 *   static/img/contributors/*.png   (only missing avatars)
 *
 * version_map.json is read from the Gitee mirror first — the same source the
 * launcher uses for update checks in mainland China — and falls back to
 * raw.githubusercontent.com. The GitHub API is best effort: when it cannot be
 * reached the previous values are kept and only the version data is refreshed.
 */

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'FCL-Team/FoldCraftLauncher';
const API = 'https://api.github.com/repos/' + REPO;
const SITE_REPO = 'FCL-Team/FCL-Team.github.io';
const SITE_API = 'https://api.github.com/repos/' + SITE_REPO;
const RAW = 'https://raw.githubusercontent.com/' + REPO + '/main';
const RELEASES = 'https://github.com/' + REPO + '/releases';
const VERSION_MAP_SOURCES = [
  'https://gitee.com/fcl-team/FCL-Repo/raw/main/res/version_map.json',
  RAW + '/version_map.json',
];
const DOC_DIRS = ['docs', 'i18n/en/docusaurus-plugin-content-docs/current'];
const HEADERS = {
  'User-Agent': 'fcl-website-sync',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN
    ? {Authorization: 'Bearer ' + process.env.GITHUB_TOKEN}
    : {}),
};

const ARCH_ORDER = ['arm64-v8a', 'all', 'armeabi-v7a', 'x86_64', 'x86'];

async function getJson(url) {
  const response = await fetch(url, {headers: HEADERS});
  if (!response.ok) {
    throw new Error('GitHub API returned ' + response.status + ' for ' + url);
  }
  return response.json();
}

async function getJsonOrNull(url) {
  try {
    return await getJson(url);
  } catch (error) {
    console.warn('Skipped ' + url + ': ' + error.message);
    return null;
  }
}

async function getText(url) {
  const response = await fetch(url, {headers: HEADERS});
  if (!response.ok) {
    throw new Error('Request failed with ' + response.status + ' for ' + url);
  }
  return response.text();
}

function readJson(relativePath) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), 'utf8'));
  } catch (error) {
    return null;
  }
}

function archOf(assetName) {
  const match = assetName.match(/FCL-release-[^-]+-(.+)\.apk$/);
  return match ? match[1] : 'unknown';
}

function newestEntry(versionMap) {
  const entries = Array.isArray(versionMap) ? versionMap : [versionMap];
  return entries.reduce(
    (newest, entry) =>
      !newest || entry.versionCode > newest.versionCode ? entry : newest,
    null,
  );
}

async function fetchVersionMap() {
  for (const url of VERSION_MAP_SOURCES) {
    try {
      return JSON.parse(await getText(url));
    } catch (error) {
      console.warn('Version map source failed: ' + url + ': ' + error.message);
    }
  }
  throw new Error('No version map source reachable');
}

async function fetchAllReleases() {
  const releases = [];
  for (let page = 1; page <= 5; page += 1) {
    let batch;
    try {
      batch = await getJson(API + '/releases?per_page=100&page=' + page);
    } catch (error) {
      console.warn('Skipped releases page ' + page + ': ' + error.message);
      return null;
    }
    releases.push(...batch);
    if (batch.length < 100) {
      break;
    }
  }
  return releases;
}

function assetsFromNamingScheme(versionName) {
  return ARCH_ORDER.map((arch) => {
    const name = 'FCL-release-' + versionName + '-' + arch + '.apk';
    return {
      arch,
      name,
      url: RELEASES + '/download/' + versionName + '/' + name,
    };
  });
}

function listDocFiles(dir, files = []) {
  const absolute = path.join(ROOT, dir);
  if (!fs.existsSync(absolute)) {
    return files;
  }
  for (const entry of fs.readdirSync(absolute, {withFileTypes: true})) {
    const relative = dir + '/' + entry.name;
    if (entry.isDirectory()) {
      listDocFiles(relative, files);
    } else if (/\.mdx?$/.test(entry.name)) {
      files.push(relative);
    }
  }
  return files;
}

async function saveAvatars(people) {
  const avatarDir = path.join(ROOT, 'static', 'img', 'contributors');
  fs.mkdirSync(avatarDir, {recursive: true});
  for (const person of people) {
    const file = path.join(avatarDir, person.login + '.png');
    if (!person.avatar_url || fs.existsSync(file)) {
      continue;
    }
    const response = await fetch(person.avatar_url + '&s=96', {
      headers: HEADERS,
    });
    if (response.ok) {
      fs.writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    }
  }
}

async function fetchDocContributors(previous) {
  const result = {};
  for (const file of DOC_DIRS.flatMap((dir) => listDocFiles(dir))) {
    const commits = await getJsonOrNull(
      SITE_API + '/commits?path=' + file + '&per_page=100',
    );
    if (!commits) {
      if (previous[file]) {
        result[file] = previous[file];
      }
      continue;
    }

    const seen = new Set();
    const people = [];
    for (const commit of commits) {
      const author = commit.author;
      if (
        !author ||
        author.type === 'Bot' ||
        author.login.endsWith('[bot]') ||
        seen.has(author.login)
      ) {
        continue;
      }
      seen.add(author.login);
      people.push(author);
    }
    result[file] = people;
  }
  return result;
}

async function main() {
  const previous = readJson('src/data/releases.json');

  console.log('Fetching version_map.json...');
  const current = newestEntry(await fetchVersionMap());

  console.log('Fetching repository information...');
  const repo = await getJsonOrNull(API);

  console.log('Fetching releases...');
  const releases = await fetchAllReleases();
  const latestRelease = releases
    ? releases.find((release) => release.tag_name === current.versionName) ||
      releases[0]
    : null;

  const changelogFor = (lang) => {
    const entry = (current.description || []).find((item) => item.lang === lang);
    return entry ? entry.text : '';
  };

  let assets;
  if (latestRelease) {
    assets = (latestRelease.assets || [])
      .map((asset) => ({
        arch: archOf(asset.name),
        name: asset.name,
        size: asset.size,
        downloads: asset.download_count,
        url: asset.browser_download_url,
      }))
      .sort(
        (a, b) => ARCH_ORDER.indexOf(a.arch) - ARCH_ORDER.indexOf(b.arch),
      );
  } else if (previous && previous.latest.versionName === current.versionName) {
    assets = previous.latest.assets;
  } else {
    console.warn(
      'GitHub API unavailable; rebuilding asset links from the naming scheme.',
    );
    assets = assetsFromNamingScheme(current.versionName);
  }

  let totalDownloads = 0;
  if (releases) {
    for (const release of releases) {
      for (const asset of release.assets || []) {
        totalDownloads += asset.download_count || 0;
      }
    }
  }

  const releasesData = {
    generatedAt: new Date().toISOString(),
    source: 'https://github.com/' + REPO,
    stats: {
      stars: repo ? repo.stargazers_count : previous?.stats.stars ?? 0,
      forks: repo ? repo.forks_count : previous?.stats.forks ?? 0,
      contributors: previous?.stats.contributors ?? 0,
      releases: releases ? releases.length : previous?.stats.releases ?? 0,
      totalDownloads: releases
        ? totalDownloads
        : previous?.stats.totalDownloads ?? 0,
    },
    latest: {
      tag: current.versionName,
      versionName: current.versionName,
      versionCode: current.versionCode,
      date: current.date,
      publishedAt: latestRelease
        ? latestRelease.published_at
        : String(current.date || '').replace(/\./g, '-'),
      releaseUrl: latestRelease
        ? latestRelease.html_url
        : RELEASES + '/tag/' + current.versionName,
      netdiskUrl: current.netdiskUrl || '',
      changelog: {en: changelogFor('en'), zh: changelogFor('zh_CN')},
      assets,
    },
    recent: releases
      ? releases
          .filter((release) => release.tag_name !== current.versionName)
          .slice(0, 6)
          .map((release) => ({
            tag: release.tag_name,
            publishedAt: release.published_at,
            url: release.html_url,
          }))
      : previous?.recent ?? [],
  };

  console.log('Fetching contributors...');
  const contributors = (
    await getJsonOrNull(API + '/contributors?per_page=100')
  )?.filter(
    (person) => person.type !== 'Bot' && !person.login.endsWith('[bot]'),
  );

  if (contributors) {
    await saveAvatars(contributors);

    releasesData.stats.contributors = contributors.length;

    fs.writeFileSync(
      path.join(ROOT, 'src', 'data', 'contributors.json'),
      JSON.stringify(
        contributors.map((person) => ({
          login: person.login,
          contributions: person.contributions,
          avatar: '/img/contributors/' + person.login + '.png',
          url: person.html_url,
        })),
        null,
        2,
      ) + '\n',
    );
  }

  console.log('Fetching docs authors...');
  const docAuthors = await fetchDocContributors(
    readJson('src/data/docContributors.json') ?? {},
  );
  const docAuthorsList = Object.values(docAuthors).flat();
  await saveAvatars(docAuthorsList);
  fs.writeFileSync(
    path.join(ROOT, 'src', 'data', 'docContributors.json'),
    JSON.stringify(
      Object.fromEntries(
        Object.entries(docAuthors).map(([file, people]) => [
          file,
          people.map((person) => ({
            login: person.login,
            avatar: '/img/contributors/' + person.login + '.png',
            url: person.html_url,
          })),
        ]),
      ),
      null,
      2,
    ) + '\n',
  );

  fs.writeFileSync(
    path.join(ROOT, 'src', 'data', 'releases.json'),
    JSON.stringify(releasesData, null, 2) + '\n',
  );

  console.log(
    'Done. Latest release: ' + releasesData.latest.versionName +
      ', ' + releasesData.stats.contributors + ' contributors.',
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
