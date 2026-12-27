class WebResearchProvider {
  constructor(options = {}) {
    this.apiKey = options.apiKey || process.env.TAVILY_API_KEY;
    this.reader = options.reader || 'https://r.jina.ai/';
  }

  async search(query, signal) {
    if (!this.apiKey) throw new Error('TAVILY_API_KEY is required for web search');
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        api_key: this.apiKey,
        query,
        search_depth: 'advanced',
        max_results: 5,
        include_answer: false,
      }),
      signal,
    });
    if (!response.ok) throw new Error('Tavily search failed: HTTP ' + response.status);
    const data = await response.json();
    return (data.results || []).map((item) => ({
      title: item.title || item.url,
      url: item.url,
      snippet: item.content || '',
      publishedAt: item.published_date || null,
    })).filter((item) => item.url);
  }

  async read(url, signal) {
    const target = this.reader + url;
    const response = await fetch(target, { signal, headers: { accept: 'text/plain' } });
    if (!response.ok) throw new Error('Source extraction failed: HTTP ' + response.status);
    const text = (await response.text()).slice(0, 24000);
    return text;
  }
}

module.exports = { WebResearchProvider };
