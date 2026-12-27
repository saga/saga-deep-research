const { CopilotClient } = require('@github/copilot-sdk');

class CopilotProvider {
  constructor(options = {}) {
    this.model = options.model || process.env.COPILOT_MODEL || 'gpt-5';
    this.client = new CopilotClient({
      githubToken: process.env.GITHUB_TOKEN,
      logLevel: 'error',
    });
    this.session = null;
  }

  async start() {
    await this.client.start();
    this.session = await this.client.createSession({
      model: this.model,
      streaming: false,
      tools: [],
    });
  }

  async complete(prompt, options = {}) {
    if (!this.session) await this.start();
    const result = await this.session.sendAndWait({ prompt }, options.timeoutMs || 120000);
    const content = result && result.data && result.data.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('Copilot returned an empty response');
    }
    return content;
  }

  async close() {
    this.session = null;
    await this.client.stop();
  }
}

module.exports = { CopilotProvider };
