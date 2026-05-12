import chalk from 'chalk';
import boxen from 'boxen';

const COMMIT_CATEGORIES = {
  feat: { icon: '✨', label: 'Features', color: 'green' },
  fix: { icon: '🐛', label: 'Bug Fixes', color: 'red' },
  refactor: { icon: '♻️', label: 'Refactoring', color: 'cyan' },
  docs: { icon: '📝', label: 'Docs', color: 'yellow' },
  test: { icon: '🧪', label: 'Tests', color: 'magenta' },
  chore: { icon: '🔧', label: 'Chores', color: 'gray' },
  style: { icon: '💅', label: 'Style', color: 'magenta' },
  perf: { icon: '⚡', label: 'Performance', color: 'cyan' },
  ci: { icon: '🚀', label: 'CI/CD', color: 'blue' },
  build: { icon: '🏗️', label: 'Build', color: 'blue' },
};

function categorize(subject) {
  for (const [prefix, meta] of Object.entries(COMMIT_CATEGORIES)) {
    if (subject.toLowerCase().startsWith(prefix + ':') || subject.toLowerCase().startsWith(prefix + '(')) {
      return meta;
    }
  }
  return { icon: '📌', label: 'Other', color: 'white' };
}

export function formatStandup(results, { format = 'pretty', date }) {
  const hasWork = results.some(r => r.commits.length > 0);

  if (!hasWork) {
    return chalk.yellow('\nNo commits found for the selected period.\n');
  }

  if (format === 'plain') {
    return formatPlain(results, date);
  }

  if (format === 'slack') {
    return formatSlack(results, date);
  }

  return formatPretty(results, date);
}

function formatPretty(results, date) {
  const lines = [];

  lines.push(chalk.bold.blue(`\n📅  Daily Standup — ${date}`));
  lines.push(chalk.gray('─'.repeat(50)));

  for (const { repo, commits } of results) {
    if (commits.length === 0) continue;
    lines.push(chalk.bold.white(`\n  📁 ${repo}`));

    for (const commit of commits) {
      const cat = categorize(commit.subject);
      const icon = cat.icon;
      const msg = chalk[cat.color](commit.subject);
      lines.push(`     ${icon}  ${msg}  ${chalk.gray(commit.hash)}`);
    }
  }

  lines.push(chalk.gray('\n' + '─'.repeat(50)));
  const total = results.reduce((n, r) => n + r.commits.length, 0);
  lines.push(chalk.bold(`  Total: ${total} commit${total !== 1 ? 's' : ''} across ${results.filter(r => r.commits.length).length} repo${results.filter(r => r.commits.length).length !== 1 ? 's' : ''}\n`));

  return lines.join('\n');
}

function formatPlain(results, date) {
  const lines = [`Daily Standup — ${date}`, ''];
  lines.push('## What I did:');
  for (const { repo, commits } of results) {
    if (commits.length === 0) continue;
    lines.push(`\n[${repo}]`);
    for (const c of commits) {
      lines.push(`  - ${c.subject}`);
    }
  }
  return lines.join('\n');
}

function formatSlack(results, date) {
  const lines = [`*📅 Daily Standup — ${date}*`, ''];
  lines.push('*✅ What I did:*');
  for (const { repo, commits } of results) {
    if (commits.length === 0) continue;
    lines.push(`\n*\`${repo}\`*`);
    for (const c of commits) {
      const cat = categorize(c.subject);
      lines.push(`  ${cat.icon} ${c.subject}`);
    }
  }
  return lines.join('\n');
}
