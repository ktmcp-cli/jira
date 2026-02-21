![Banner](banner.svg)

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

# Jira CLI

Production-ready command-line interface for the [Jira API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/) - Project management and issue tracking.

> **⚠️ Unofficial CLI** - This tool is not officially sponsored, endorsed, or maintained by Atlassian. It is an independent project built on the public Jira API. API documentation: https://developer.atlassian.com/cloud/jira/platform/rest/v3/

## Features

- Complete coverage of Jira API endpoints for issues, projects, boards, and sprints
- Simple, intuitive command structure
- JSON and pretty-print output formats
- Persistent configuration storage
- Progress indicators for long-running operations

## Why CLI > MCP

### The MCP Problem

Model Context Protocol (MCP) servers introduce unnecessary complexity and failure points for API access:

1. **Extra Infrastructure Layer**: MCP requires running a separate server process
2. **Cognitive Overhead**: Agents must learn MCP-specific schemas on top of API semantics
3. **Debugging Nightmare**: Three layers (AI → MCP → API) instead of two (AI → API)
4. **Limited Flexibility**: MCP servers implement subsets of API features
5. **Maintenance Burden**: Every API change requires updating MCP server and docs

### The CLI Advantage

1. **Zero Runtime Dependencies**: No server process to manage
2. **Direct API Access**: One hop from agent to API
3. **Human + AI Usable**: Same tool works for developers and agents
4. **Self-Documenting**: Built-in `--help` text
5. **Composable**: Standard I/O piping and scripting
6. **Better Errors**: Direct API error messages
7. **Instant Debugging**: `--json` flag for exact API responses

## Installation

```bash
npm install -g @ktmcp-cli/jira
```

Or install locally:

```bash
cd jira
npm install
npm link
```

## Configuration

### Set Credentials

Get your API token from https://id.atlassian.com/manage-profile/security/api-tokens

```bash
jira config set email YOUR_EMAIL
jira config set apiToken YOUR_API_TOKEN
jira config set baseURL https://your-domain.atlassian.net
```

### Environment Variables

Alternatively, use environment variables:

```bash
export JIRA_EMAIL=your_email@example.com
export JIRA_API_TOKEN=your_token_here
export JIRA_BASE_URL=https://your-domain.atlassian.net
```

### View Configuration

```bash
# Show all config
jira config list

# Get specific value
jira config get email
```

## Usage

### Issues

```bash
# List issues
jira issues list --project ABC

# List issues with filters
jira issues list --project ABC --status "In Progress" --assignee currentUser()

# Get issue details
jira issues get ABC-123

# Create issue
jira issues create --project ABC --type Task --summary "Fix login bug"

# Create issue with description
jira issues create --project ABC --type Bug --summary "Login fails" --description "Users cannot log in"

# Update issue
jira issues update ABC-123 --summary "Updated summary"

# Add comment
jira issues comment ABC-123 "This is a comment"

# Delete issue
jira issues delete ABC-123
```

### Projects

```bash
# List projects
jira projects list

# Get project details
jira projects get ABC
```

### Boards

```bash
# List boards
jira boards list

# List boards for project
jira boards list --project ABC

# Get board details
jira boards get 1
```

### Sprints

```bash
# List sprints
jira sprints list --board-id 1

# List active sprints
jira sprints list --board-id 1 --state active

# Get sprint details
jira sprints get 123

# Get issues in sprint
jira sprints issues 123
```

## JSON Output

All commands support `--json` flag for machine-readable output:

```bash
jira issues list --project ABC --json
jira projects list --json
jira sprints list --board-id 1 --json
```

## Examples

### AI Agent Use Case

```bash
# Create issue and extract key
RESULT=$(jira issues create --project ABC --type Task --summary "Automated task" --json)
ISSUE_KEY=$(echo $RESULT | jq -r '.key')

# Add comment to created issue
jira issues comment $ISSUE_KEY "Created by automation"

# Get current sprint issues
jira sprints list --board-id 1 --state active --json | \
  jq -r '.values[0].id' | \
  xargs -I {} jira sprints issues {} --json
```

### Automation Scripts

```bash
#!/bin/bash
# Create daily standup issues
PROJECT="ABC"
DATE=$(date +%Y-%m-%d)
jira issues create \
  --project $PROJECT \
  --type Task \
  --summary "Daily Standup - $DATE" \
  --json
```

## Error Handling

The CLI provides clear error messages:

```bash
$ jira issues list
Error: Base URL not configured. Run: jira config set baseURL https://your-domain.atlassian.net

$ jira issues get INVALID-123
Error: Jira API Error: 404 - Issue not found
```

## Development

```bash
# Clone the repository
git clone https://github.com/ktmcp-cli/jira.git
cd jira

# Install dependencies
npm install

# Run locally
node bin/jira.js --help

# Test commands
node bin/jira.js config set email test@example.com
node bin/jira.js config set apiToken test_token
node bin/jira.js config set baseURL https://test.atlassian.net
node bin/jira.js projects list
```

## License

MIT License - see LICENSE file for details.

## Links

- **Website**: https://killthemcp.com/jira-cli
- **GitHub**: https://github.com/ktmcp-cli/jira
- **npm**: https://www.npmjs.com/package/@ktmcp-cli/jira
- **Jira API Docs**: https://developer.atlassian.com/cloud/jira/platform/rest/v3/


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
