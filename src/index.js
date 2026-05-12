import { program } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import clipboardy from 'clipboardy';
import { findGitRepos, getCommitsFromRepo, getRepoName, getGitUser, getDefaultScanDirs } from './gitScanner.js';
import { formatStandup } from './formatter.js';

program
  .name('standup')
  .description('Generate your daily standup from git commits across all local repos')
  .version('1.0.0')
  .option('-d, --days <number>', 'How many days back to look', '1')
  .option('-a, --author <email>', 'Filter by author email (default: git config user.email)')
  .option('-p, --path <dirs...>', 'Directories to scan for git repos')
  .option('-f, --format <type>', 'Output format: pretty | plain | slack', 'pretty')
  .option('-c, --copy', 'Copy output to clipboard')
  .option('--debug', 'Show debug info')
  .parse();

const opts = program.opts();

async function main() {
  console.log(chalk.bold.blue('\n  git-standup-ai') + chalk.gray('  —  your daily standup, generated instantly\n'));

  const spinner = ora({ text: 'Scanning for git repositories...', color: 'cyan' }).start();

  const scanDirs = opts.path ?? getDefaultScanDirs();

  if (opts.debug) {
    spinner.stop();
    console.log(chalk.gray('Scan dirs:'), scanDirs);
    spinner.start();
  }

  const repos = findGitRepos(scanDirs);
  spinner.text = `Found ${repos.length} repos. Reading commits...`;

  const since = buildSinceDate(parseInt(opts.days, 10));
  const dateLabel = buildDateLabel(parseInt(opts.days, 10));

  // detect author from first repo if not specified
  let author = opts.author;
  if (!author && repos.length > 0) {
    author = getGitUser(repos[0]);
  }

  if (opts.debug) {
    spinner.stop();
    console.log(chalk.gray('Author:'), author ?? '(all)');
    console.log(chalk.gray('Since:'), since);
    console.log(chalk.gray('Repos found:'), repos.length);
    spinner.start();
  }

  const results = [];
  for (const repoPath of repos) {
    const commits = getCommitsFromRepo(repoPath, since, author);
    if (commits.length > 0 || opts.debug) {
      results.push({ repo: getRepoName(repoPath), path: repoPath, commits });
    }
  }

  // sort by most commits first
  results.sort((a, b) => b.commits.length - a.commits.length);

  spinner.succeed(chalk.green(`Scanned ${repos.length} repos in ${scanDirs.length} director${scanDirs.length !== 1 ? 'ies' : 'y'}`));

  const output = formatStandup(results, { format: opts.format, date: dateLabel });
  console.log(output);

  if (opts.copy || opts.format !== 'pretty') {
    const plainOutput = formatStandup(results, { format: opts.format === 'pretty' ? 'plain' : opts.format, date: dateLabel });
    if (opts.copy) {
      try {
        await clipboardy.write(plainOutput);
        console.log(chalk.green('  ✓ Copied to clipboard!\n'));
      } catch {
        console.log(chalk.yellow('  ⚠ Could not copy to clipboard.\n'));
      }
    }
  }
}

function buildSinceDate(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function buildDateLabel(days) {
  if (days === 1) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return `Yesterday (${yesterday.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })})`;
  }
  return `Last ${days} days`;
}

main().catch(err => {
  console.error(chalk.red('\nError:'), err.message);
  process.exit(1);
});
