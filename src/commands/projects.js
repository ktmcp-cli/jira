import { api } from '../lib/api.js';
import chalk from 'chalk';
import ora from 'ora';

export function registerProjectCommands(program) {
  const projects = program
    .command('projects')
    .alias('p')
    .description('Manage Jira projects');

  projects
    .command('list')
    .description('List all projects')
    .option('--max <n>', 'Maximum results', '50')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      const spinner = ora('Fetching projects...').start();
      try {
        const result = await api.listProjects({ maxResults: options.max });
        spinner.succeed('Projects fetched');

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(chalk.cyan(`\nTotal projects: ${result.total}\n`));
          result.values?.forEach(project => {
            console.log(chalk.bold(`${project.key}: ${project.name}`));
            console.log(`  ID: ${project.id}`);
            console.log(`  Type: ${project.projectTypeKey}`);
            console.log(`  Lead: ${project.lead?.displayName || 'N/A'}`);
            console.log('');
          });
        }
      } catch (error) {
        spinner.fail('Failed to fetch projects');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });

  projects
    .command('get <projectKey>')
    .description('Get project details')
    .option('--json', 'Output as JSON')
    .action(async (projectKey, options) => {
      const spinner = ora('Fetching project...').start();
      try {
        const project = await api.getProject(projectKey);
        spinner.succeed('Project fetched');

        if (options.json) {
          console.log(JSON.stringify(project, null, 2));
        } else {
          console.log(chalk.cyan('\nProject Details:\n'));
          console.log(chalk.bold(`${project.key}: ${project.name}`));
          console.log(`  ID: ${project.id}`);
          console.log(`  Description: ${project.description || 'None'}`);
          console.log(`  Type: ${project.projectTypeKey}`);
          console.log(`  Lead: ${project.lead?.displayName}`);
          console.log(`  URL: ${chalk.blue(project.self)}`);
        }
      } catch (error) {
        spinner.fail('Failed to fetch project');
        console.error(chalk.red(error.message));
        process.exit(1);
      }
    });
}
