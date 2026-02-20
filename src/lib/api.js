import axios from 'axios';
import Conf from 'conf';

const config = new Conf({ projectName: 'ktmcp-jira' });

export class JiraAPI {
  constructor() {
    this.baseURL = config.get('baseURL') || process.env.JIRA_BASE_URL;
    this.email = config.get('email') || process.env.JIRA_EMAIL;
    this.apiToken = config.get('apiToken') || process.env.JIRA_API_TOKEN;
  }

  getHeaders() {
    if (!this.baseURL) {
      throw new Error('Base URL not configured. Run: jira config set baseURL https://your-domain.atlassian.net');
    }
    if (!this.email || !this.apiToken) {
      throw new Error('Credentials not configured. Run: jira config set email YOUR_EMAIL && jira config set apiToken YOUR_TOKEN');
    }

    const auth = Buffer.from(`${this.email}:${this.apiToken}`).toString('base64');
    return {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  async request(method, endpoint, data = null, params = null) {
    try {
      const response = await axios({
        method,
        url: `${this.baseURL}/rest/api/3${endpoint}`,
        headers: this.getHeaders(),
        data,
        params
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`Jira API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  // Issues
  async searchIssues(jql, fields = [], maxResults = 50) {
    return this.request('POST', '/search', {
      jql,
      fields,
      maxResults
    });
  }

  async getIssue(issueKey) {
    return this.request('GET', `/issue/${issueKey}`);
  }

  async createIssue(issueData) {
    return this.request('POST', '/issue', issueData);
  }

  async updateIssue(issueKey, issueData) {
    return this.request('PUT', `/issue/${issueKey}`, issueData);
  }

  async deleteIssue(issueKey) {
    return this.request('DELETE', `/issue/${issueKey}`);
  }

  async transitionIssue(issueKey, transitionId) {
    return this.request('POST', `/issue/${issueKey}/transitions`, {
      transition: { id: transitionId }
    });
  }

  async addComment(issueKey, comment) {
    return this.request('POST', `/issue/${issueKey}/comment`, {
      body: {
        type: 'doc',
        version: 1,
        content: [{
          type: 'paragraph',
          content: [{ type: 'text', text: comment }]
        }]
      }
    });
  }

  // Projects
  async listProjects(params = {}) {
    return this.request('GET', '/project/search', null, params);
  }

  async getProject(projectKey) {
    return this.request('GET', `/project/${projectKey}`);
  }

  async createProject(projectData) {
    return this.request('POST', '/project', projectData);
  }

  // Boards (Agile)
  async listBoards(params = {}) {
    try {
      const response = await axios({
        method: 'GET',
        url: `${this.baseURL}/rest/agile/1.0/board`,
        headers: this.getHeaders(),
        params
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`Jira API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  async getBoard(boardId) {
    try {
      const response = await axios({
        method: 'GET',
        url: `${this.baseURL}/rest/agile/1.0/board/${boardId}`,
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`Jira API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  // Sprints
  async listSprints(boardId, params = {}) {
    try {
      const response = await axios({
        method: 'GET',
        url: `${this.baseURL}/rest/agile/1.0/board/${boardId}/sprint`,
        headers: this.getHeaders(),
        params
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`Jira API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  async getSprint(sprintId) {
    try {
      const response = await axios({
        method: 'GET',
        url: `${this.baseURL}/rest/agile/1.0/sprint/${sprintId}`,
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`Jira API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  async getSprintIssues(sprintId, params = {}) {
    try {
      const response = await axios({
        method: 'GET',
        url: `${this.baseURL}/rest/agile/1.0/sprint/${sprintId}/issue`,
        headers: this.getHeaders(),
        params
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`Jira API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }
}

export const api = new JiraAPI();
