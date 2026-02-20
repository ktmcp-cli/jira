# Jira CLI - Agent Guide

This guide helps AI agents effectively use the Jira CLI.

## Quick Start

```bash
# Configure credentials
jira config set email YOUR_EMAIL
jira config set apiToken YOUR_TOKEN
jira config set baseURL https://your-domain.atlassian.net

# List projects
jira projects list

# List issues
jira issues list --project ABC

# Create issue
jira issues create --project ABC --type Task --summary "Title"
```

## Common Commands

### Issues

- `jira issues list --project <key>` - List issues
- `jira issues get <key>` - Get issue details
- `jira issues create --project <key> --type <type> --summary "Text"` - Create issue
- `jira issues update <key> --summary "Text"` - Update issue
- `jira issues comment <key> "Text"` - Add comment
- `jira issues delete <key>` - Delete issue

### Projects

- `jira projects list` - List all projects
- `jira projects get <key>` - Get project details

### Boards

- `jira boards list` - List all boards
- `jira boards list --project <key>` - List boards for project
- `jira boards get <id>` - Get board details

### Sprints

- `jira sprints list --board-id <id>` - List sprints
- `jira sprints get <id>` - Get sprint details
- `jira sprints issues <id>` - Get issues in sprint

## JSON Output

All commands support `--json` flag:

```bash
jira issues list --project ABC --json
jira sprints list --board-id 1 --json
```

## Error Handling

Check exit codes:
- 0 = success
- 1 = error

Parse error messages from stderr.

## Configuration

Config stored at: `~/.config/ktmcp-jira/config.json`

Required settings:
- `email` - Jira account email
- `apiToken` - API token from Atlassian
- `baseURL` - Jira instance URL (e.g., https://your-domain.atlassian.net)

## Tips

1. Always use `--json` for programmatic access
2. Use `jq` to parse JSON responses
3. Store issue keys for later reference
4. Use JQL filters for complex queries
5. Handle rate limiting with retries
6. Project keys are case-sensitive
