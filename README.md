# git-standup-ai

> Auto-generate your daily standup from git commits across all local repos — instantly.

No more trying to remember what you did yesterday. `git-standup-ai` scans all your local git repositories, collects your commits, and formats them into a ready-to-paste standup message for Slack, Teams, or any team tool.

## Demo

```
📅  Daily Standup — Yesterday (Monday, May 11)
──────────────────────────────────────────────────

  📁 uppromote-backend
     ✨  feat: add affiliate tier upgrade logic   a3f1c2e
     🐛  fix: correct commission rounding error   b9e4d71

  📁 uppromote-frontend
     ♻️  refactor: simplify campaign filter hook   c1a2b3d
     📝  docs: update API integration guide        d4e5f60

──────────────────────────────────────────────────
  Total: 4 commits across 2 repos
```

## Install

```bash
npm install -g git-standup-ai
```

Or run without installing:

```bash
npx git-standup-ai
```

## Usage

```bash
# Default: yesterday's commits by your git config email
standup

# Last 3 days
standup --days 3

# Slack-formatted output (great for pasting)
standup --format slack

# Copy result to clipboard automatically
standup --copy

# Scan specific directories
standup --path ~/Projects ~/work

# Filter by specific author
standup --author you@company.com
```

## Options

| Flag | Default | Description |
|------|---------|-------------|
| `-d, --days <n>` | `1` | How many days back to look |
| `-a, --author <email>` | git config | Filter by author email |
| `-p, --path <dirs...>` | Home subdirs | Directories to scan |
| `-f, --format <type>` | `pretty` | Output: `pretty`, `plain`, `slack` |
| `-c, --copy` | off | Copy output to clipboard |
| `--debug` | off | Show scan details |

## Output Formats

- **`pretty`** — colored terminal output with commit type icons
- **`plain`** — clean text for manual pasting
- **`slack`** — Slack markdown with bold headers and emoji

## Commit Type Icons

Automatically detects [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Icon | Label |
|--------|------|-------|
| `feat:` | ✨ | Feature |
| `fix:` | 🐛 | Bug Fix |
| `refactor:` | ♻️ | Refactor |
| `docs:` | 📝 | Docs |
| `test:` | 🧪 | Tests |
| `chore:` | 🔧 | Chore |
| `perf:` | ⚡ | Performance |
| `ci:` | 🚀 | CI/CD |

## How It Works

1. Scans common directories (`~/Documents`, `~/Projects`, `~/Desktop`, etc.) for `.git` folders
2. Reads commits since the specified date using `git log`
3. Filters by your `git config user.email` (or `--author`)
4. Groups and formats commits by repository
5. Optionally copies output to clipboard

## License

MIT
