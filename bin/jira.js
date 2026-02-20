#!/usr/bin/env node

/**
 * Jira CLI - Main Entry Point
 *
 * Production-ready CLI for Jira API
 * Project management and issue tracking
 */

import { Command } from 'commander';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import chalk from 'chalk';

// Import command modules
import { registerIssueCommands } from '../src/commands/issues.js';
import { registerProjectCommands } from '../src/commands/projects.js';
import { registerSprintCommands } from '../src/commands/sprints.js';
import { registerBoardCommands } from '../src/commands/boards.js';
import { registerConfigCommands } from '../src/commands/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load package.json
const packageJson = JSON.parse(
  readFileSync(join(__dirname, '../package.json'), 'utf-8')
);

const program = new Command();

// Configure main program
program
  .name('jira')
  .description(chalk.cyan('Jira API CLI - Project management and issue tracking'))
  .version(packageJson.version, '-v, --version', 'output the current version')
  .addHelpText('after', `
${chalk.bold('Examples:')}
  $ jira config set email <your-email>
  $ jira config set apiToken <your-token>
  $ jira config set baseURL https://your-domain.atlassian.net
  $ jira issues list --project ABC
  $ jira issues create --project ABC --type Task --summary "Fix bug"
  $ jira projects list
  $ jira sprints list --board-id 1

${chalk.bold('API Documentation:')}
  ${chalk.blue('https://developer.atlassian.com/cloud/jira/platform/rest/v3/')}

${chalk.bold('Get API Token:')}
  ${chalk.blue('https://id.atlassian.com/manage-profile/security/api-tokens')}
`);

// Register all command modules
registerConfigCommands(program);
registerIssueCommands(program);
registerProjectCommands(program);
registerBoardCommands(program);
registerSprintCommands(program);

// Global error handler
process.on('unhandledRejection', (error) => {
  console.error(chalk.red('Unhandled error:'), error);
  process.exit(1);
});

// Parse command line arguments
program.parse(process.argv);
