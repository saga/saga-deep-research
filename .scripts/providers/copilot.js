const os = require('node:os');
const path = require('node:path');
const { CopilotClient, RuntimeConnection } = require('@microsoft/copilot-sdk');
const { appendCotEvent } = require('../lib/cot-capture');

class CopilotProvider {
  constructor(options = {}) {
    this.model = options.model || process.env.COPILOT_MODEL || 'auto';
    this.reasoningEffort = options.reasoningEffort || '';
    this.systemPrompt = options.systemPrompt || '';
    const defaultHome = path.join(os.homedir(), '.saga-deep-research', 'copilot');
    this.client = new CopilotClient({
      mode: 'empty',
      runtime: RuntimeConnection.forSpawnedStdio({
        baseDirectory: path.resolve(process.env.COPILOT_HOME || defaultHome),
      }),
      github: (options.githubToken || process.env.COPILOT_GITHUB_TOKEN || process.env.GITHUB_TOKEN)
        ? { token: options.githubToken || process.env.COPILOT_GITHUB_TOKEN || process.env.GITHUB_TOKEN }
        : undefined,
      observability: { logLevel: 'error' },
    });
    this.session = null;
    this.started = false;
  }

  async start() {
    if (this.started) return;
    await this.client.start();
    this.started = true;
    try {
      this.session = await this.client.createSession({
        model: this.model,
        ...(this.reasoningEffort ? { inference: { reasoningEffort: this.reasoningEffort } } : {}),
        ...(this.systemPrompt ? { systemMessage: { mode: 'replace', content: this.systemPrompt } } : {}),
        tools: { availableTools: [] },
      });
    } catch (error) {
      await this.close();
      throw error;
    }
  }

  async complete(prompt, options = {}) {
    if (!this.session) await this.start();
    let captureQueue = Promise.resolve();
    const unsubscribe = options.cotCapturePath
      ? this.session.on((event) => {
        if (event?.type === 'assistant.reasoning' || event?.type === 'assistant.reasoning_delta') {
          captureQueue = captureQueue.then(() => appendCotEvent(options.cotCapturePath, 'copilot', event));
        }
      })
      : null;
    let result;
    try {
      result = await this.session.sendAndWait({
        prompt,
        ...(options.attachments?.length ? { attachments: options.attachments } : {}),
      }, options.timeoutMs || 120000);
    } finally {
      unsubscribe?.();
      await captureQueue;
    }
    const content = result && result.data && result.data.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('Microsoft Copilot SDK returned an empty response');
    }
    return content;
  }

  async close() {
    const session = this.session;
    this.session = null;
    try {
      if (session) await session.disconnect();
    } finally {
      if (this.started) {
        this.started = false;
        await this.client.stop();
      }
    }
  }
}

module.exports = { CopilotProvider };
