import { api } from '../lib/api.js';
import chalk from 'chalk';
import ora from 'ora';

export function registerIssueCommands(program) {
  const issues = program
    .command('issues')
    .alias('i')
    .description('Manage Jira issues');

  issues
    .command('list')
    .description('List issues')
    .option('--project <key>', 'Filter by project key')
    .option('--assignee <user>', 'Filter by assignee')
    .option('--status <status>', 'Filter by status')
    .option('--max <n>', 'Maximum results', '50')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      const spinner = ora('Fetching issues...').start();
      try {
        let jql = '';
        const filters = [];

        if (options.project) filters.push(`project = ${options.project}`);
        if (options.assignee) filters.push(`assignee = ${options.assignee}`);
        if (options.status) filters.push(`status = "${options.status}"`);

        jql = filters.length > 0 ? filters.join(' AND ') : 'ORDER BY created DESC';

        const result = await api.searchIssues(jql, ['summary', 'status', 'assignee', 'created'], parseInt(options.max));
        spinner.succeed('Issues fetched');

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(chalk.cyan(`\nTotal issues: ${result.total}\n`));
          result.issues?.forEach(issue => {
            console.log(chalk.bold(`${issue.key}: ${issue.fields.summary}`));
            console.log(`  Status: ${issue.fields.status?.name || 'N/A'}`);
            console.log(`  Assignee: ${issue.fields.assignee?.displayName || 'Unassigned'}`);
            console.log(`  Created: ${issue.fields.created}`);
            console.log('');
          });
        }
      } catch (error) {
        spinner.fail('Failed to fetch issues');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  issues
    .command('get <issueKey>')
    .description('Get issue details')
    .option('--json', 'Output as JSON')
    .action(async (issueKey, options) => {
      const spinner = ora('Fetching issue...').start();
      try {
        const issue = await api.getIssue(issueKey);
        spinner.succeed('Issue fetched');

        if (options.json) {
          console.log(JSON.stringify(issue, null, 2));
        } else {
          console.log(chalk.cyan('\nIssue Details:\n'));
          console.log(chalk.bold(`${issue.key}: ${issue.fields.summary}`));
          console.log(`  Type: ${issue.fields.issuetype?.name}`);
          console.log(`  Status: ${issue.fields.status?.name}`);
          console.log(`  Priority: ${issue.fields.priority?.name || 'None'}`);
          console.log(`  Assignee: ${issue.fields.assignee?.displayName || 'Unassigned'}`);
          console.log(`  Reporter: ${issue.fields.reporter?.displayName}`);
          console.log(`  Created: ${issue.fields.created}`);
          console.log(`  Updated: ${issue.fields.updated}`);
          console.log(`\n  Description:`);
          console.log(`  ${issue.fields.description?.content?.[0]?.content?.[0]?.text || 'No description'}`);
        }
      } catch (error) {
        spinner.fail('Failed to fetch issue');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  issues
    .command('create')
    .description('Create a new issue')
    .requiredOption('--project <key>', 'Project key')
    .requiredOption('--type <type>', 'Issue type (e.g., Task, Bug, Story)')
    .requiredOption('--summary <text>', 'Issue summary')
    .option('--description <text>', 'Issue description')
    .option('--priority <name>', 'Priority (e.g., High, Medium, Low)')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      const spinner = ora('Creating issue...').start();
      try {
        const issueData = {
          fields: {
            project: { key: options.project },
            summary: options.summary,
            issuetype: { name: options.type }
          }
        };

        if (options.description) {
          issueData.fields.description = {
            type: 'doc',
            version: 1,
            content: [{
              type: 'paragraph',
              content: [{ type: 'text', text: options.description }]
            }]
          };
        }

        if (options.priority) {
          issueData.fields.priority = { name: options.priority };
        }

        const issue = await api.createIssue(issueData);
        spinner.succeed('Issue created');

        if (options.json) {
          console.log(JSON.stringify(issue, null, 2));
        } else {
          console.log(chalk.green('\n✓ Issue created successfully!\n'));
          console.log(chalk.bold(`${issue.key}`));
          console.log(`  URL: ${chalk.blue(`${api.baseURL}/browse/${issue.key}`)}`);
        }
      } catch (error) {
        spinner.fail('Failed to create issue');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  issues
    .command('update <issueKey>')
    .description('Update an issue')
    .option('--summary <text>', 'New summary')
    .option('--description <text>', 'New description')
    .option('--json', 'Output as JSON')
    .action(async (issueKey, options) => {
      const spinner = ora('Updating issue...').start();
      try {
        const updateData = { fields: {} };

        if (options.summary) {
          updateData.fields.summary = options.summary;
        }

        if (options.description) {
          updateData.fields.description = {
            type: 'doc',
            version: 1,
            content: [{
              type: 'paragraph',
              content: [{ type: 'text', text: options.description }]
            }]
          };
        }

        await api.updateIssue(issueKey, updateData);
        spinner.succeed('Issue updated');

        if (!options.json) {
          console.log(chalk.green(`\n✓ Issue ${issueKey} updated successfully!`));
        }
      } catch (error) {
        spinner.fail('Failed to update issue');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  issues
    .command('comment <issueKey> <text>')
    .description('Add comment to issue')
    .action(async (issueKey, text) => {
      const spinner = ora('Adding comment...').start();
      try {
        await api.addComment(issueKey, text);
        spinner.succeed(chalk.green(`✓ Comment added to ${issueKey}`));
      } catch (error) {
        spinner.fail('Failed to add comment');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  issues
    .command('delete <issueKey>')
    .description('Delete an issue')
    .action(async (issueKey) => {
      const spinner = ora('Deleting issue...').start();
      try {
        await api.deleteIssue(issueKey);
        spinner.succeed(chalk.green(`✓ Issue ${issueKey} deleted`));
      } catch (error) {
        spinner.fail('Failed to delete issue');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });
}
