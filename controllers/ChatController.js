const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'llama3.2';
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

async function chat(req, res) {
  const { message, model = DEFAULT_MODEL, systemPrompt = 'You are a helpful assistant for the UMS platform.' } = req.body || {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ message: 'A message is required.' });
  }

  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt: `${systemPrompt}\n\nUser: ${message.trim()}`,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({
        message: 'Ollama returned an error.',
        details: errorText,
      });
    }

    const data = await response.json();
    return res.json({
      reply: data.response || '',
      model,
      source: 'ollama',
    });
  } catch (error) {
    return res.status(503).json({
      message: 'Unable to reach the local Ollama server at http://localhost:11434.',
      details: error.message,
    });
  }
}

async function health(req, res) {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    if (!response.ok) {
      return res.status(response.status).json({ status: 'unavailable' });
    }

    const data = await response.json();
    return res.json({ status: 'ok', models: data.models || [] });
  } catch (error) {
    return res.status(503).json({ status: 'unavailable', message: error.message });
  }
}

module.exports = { chat, health };
