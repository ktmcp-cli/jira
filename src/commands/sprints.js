import { api } from '../lib/api.js';
import chalk from 'chalk';
import ora from 'ora';

export function registerSprintCommands(program) {
  const sprints = program
    .command('sprints')
    .alias('s')
    .description('Manage Jira sprints (Agile)');

  sprints
    .command('list')
    .description('List sprints')
    .requiredOption('--board-id <id>', 'Board ID')
    .option('--state <state>', 'Filter by state (active, closed, future)')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      const spinner = ora('Fetching sprints...').start();
      try {
        const params = {};
        if (options.state) params.state = options.state;

        const result = await api.listSprints(options.boardId, params);
        spinner.succeed('Sprints fetched');

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(chalk.cyan(`\nTotal sprints: ${result.values?.length || 0}\n`));
          result.values?.forEach(sprint => {
            console.log(chalk.bold(sprint.name));
            console.log(`  ID: ${sprint.id}`);
            console.log(`  State: ${sprint.state}`);
            console.log(`  Start: ${sprint.startDate || 'Not started'}`);
            console.log(`  End: ${sprint.endDate || 'No end date'}`);
            console.log('');
          });
        }
      } catch (error) {
        spinner.fail('Failed to fetch sprints');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  sprints
    .command('get <sprintId>')
    .description('Get sprint details')
    .option('--json', 'Output as JSON')
    .action(async (sprintId, options) => {
      const spinner = ora('Fetching sprint...').start();
      try {
        const sprint = await api.getSprint(sprintId);
        spinner.succeed('Sprint fetched');

        if (options.json) {
          console.log(JSON.stringify(sprint, null, 2));
        } else {
          console.log(chalk.cyan('\nSprint Details:\n'));
          console.log(chalk.bold(sprint.name));
          console.log(`  ID: ${sprint.id}`);
          console.log(`  State: ${sprint.state}`);
          console.log(`  Start: ${sprint.startDate || 'Not started'}`);
          console.log(`  End: ${sprint.endDate || 'No end date'}`);
          console.log(`  Goal: ${sprint.goal || 'No goal set'}`);
        }
      } catch (error) {
        spinner.fail('Failed to fetch sprint');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  sprints
    .command('issues <sprintId>')
    .description('Get issues in sprint')
    .option('--max <n>', 'Maximum results', '50')
    .option('--json', 'Output as JSON')
    .action(async (sprintId, options) => {
      const spinner = ora('Fetching sprint issues...').start();
      try {
        const result = await api.getSprintIssues(sprintId, {
          maxResults: options.max
        });
        spinner.succeed('Sprint issues fetched');

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(chalk.cyan(`\nTotal issues: ${result.total || result.issues?.length}\n`));
          result.issues?.forEach(issue => {
            console.log(chalk.bold(`${issue.key}: ${issue.fields.summary}`));
            console.log(`  Status: ${issue.fields.status?.name}`);
            console.log(`  Assignee: ${issue.fields.assignee?.displayName || 'Unassigned'}`);
            console.log('');
          });
        }
      } catch (error) {
        spinner.fail('Failed to fetch sprint issues');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });
}
