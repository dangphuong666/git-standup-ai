import { execSync } from 'child_process';
import { existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import os from 'os';

export function findGitRepos(rootDirs, maxDepth = 3) {
  const repos = new Set();

  function scan(dir, depth) {
    if (depth > maxDepth) return;
    try {
      if (existsSync(join(dir, '.git'))) {
        repos.add(dir);
        return; // don't recurse into nested repos
      }
      const entries = readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
        scan(join(dir, entry.name), depth + 1);
      }
    } catch {
      // skip permission errors silently
    }
  }

  for (const root of rootDirs) {
    scan(root, 0);
  }

  return [...repos];
}

export function getCommitsFromRepo(repoPath, since, author) {
  try {
    const sinceArg = `--since="${since}"`;
    const authorArg = author ? `--author="${author}"` : '';
    const format = '--pretty=format:%H|%s|%ai|%an';

    const raw = execSync(
      `git -C "${repoPath}" log ${sinceArg} ${authorArg} ${format} --no-merges`,
      { encoding: 'utf8', timeout: 5000, stdio: ['pipe', 'pipe', 'ignore'] }
    ).trim();

    if (!raw) return [];

    return raw.split('\n').map(line => {
      const [hash, subject, date, authorName] = line.split('|');
      return { hash: hash?.slice(0, 7), subject, date, author: authorName };
    }).filter(c => c.subject);
  } catch {
    return [];
  }
}

export function getRepoName(repoPath) {
  try {
    const remoteUrl = execSync(
      `git -C "${repoPath}" remote get-url origin`,
      { encoding: 'utf8', timeout: 3000, stdio: ['pipe', 'pipe', 'ignore'] }
    ).trim();
    // extract repo name from url
    return remoteUrl.split('/').pop().replace(/\.git$/, '');
  } catch {
    return repoPath.split(/[\\/]/).pop();
  }
}

export function getGitUser(repoPath) {
  try {
    return execSync(
      `git -C "${repoPath}" config user.email`,
      { encoding: 'utf8', timeout: 3000, stdio: ['pipe', 'pipe', 'ignore'] }
    ).trim();
  } catch {
    return null;
  }
}

export function getDefaultScanDirs() {
  const home = os.homedir();
  const candidates = [
    join(home, 'Documents'),
    join(home, 'Desktop'),
    join(home, 'Projects'),
    join(home, 'dev'),
    join(home, 'workspace'),
    join(home, 'code'),
    home,
  ];
  return candidates.filter(existsSync);
}
