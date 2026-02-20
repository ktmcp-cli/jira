import { api } from '../lib/api.js';
import chalk from 'chalk';
import ora from 'ora';

export function registerBoardCommands(program) {
  const boards = program
    .command('boards')
    .alias('b')
    .description('Manage Jira boards (Agile)');

  boards
    .command('list')
    .description('List all boards')
    .option('--project <key>', 'Filter by project key')
    .option('--type <type>', 'Filter by type (scrum, kanban)')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      const spinner = ora('Fetching boards...').start();
      try {
        const params = {};
        if (options.project) params.projectKeyOrId = options.project;
        if (options.type) params.type = options.type;

        const result = await api.listBoards(params);
        spinner.succeed('Boards fetched');

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(chalk.cyan(`\nTotal boards: ${result.total || result.values?.length}\n`));
          result.values?.forEach(board => {
            console.log(chalk.bold(board.name));
            console.log(`  ID: ${board.id}`);
            console.log(`  Type: ${board.type}`);
            console.log('');
          });
        }
      } catch (error) {
        spinner.fail('Failed to fetch boards');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  boards
    .command('get <boardId>')
    .description('Get board details')
    .option('--json', 'Output as JSON')
    .action(async (boardId, options) => {
      const spinner = ora('Fetching board...').start();
      try {
        const board = await api.getBoard(boardId);
        spinner.succeed('Board fetched');

        if (options.json) {
          console.log(JSON.stringify(board, null, 2));
        } else {
          console.log(chalk.cyan('\nBoard Details:\n'));
          console.log(chalk.bold(board.name));
          console.log(`  ID: ${board.id}`);
          console.log(`  Type: ${board.type}`);
          console.log(`  Location: ${board.location?.displayName || 'N/A'}`);
        }
      } catch (error) {
        spinner.fail('Failed to fetch board');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });
}
