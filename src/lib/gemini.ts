const MISTRAL_URL = 'https://api.mistral.ai/v1/chat/completions';
const MODEL_ID = 'mistral-small-latest';

export function sanitizeJSON(text: string): string {
  if (!text) return '';

  let cleaned = text.trim();

  // Remove opening ```json (optionally with trailing whitespace/newline)
  cleaned = cleaned.replace(/^```json\s*/i, '');

  // Remove opening ``` if present without json
  cleaned = cleaned.replace(/^```\s*/, '');

  // Remove closing ``` (optionally with leading whitespace/newline)
  cleaned = cleaned.replace(/\s*```$/i, '');

  return cleaned.trim();
}

function getApiKey(): string {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    throw new Error('MISTRAL_API_KEY is not set');
  }
  return apiKey;
}

function buildMessages(prompt: string, systemPrompt?: string) {
  const messages: { role: 'system' | 'user'; content: string }[] = [];

  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }

  messages.push({ role: 'user', content: prompt });

  return messages;
}

export async function callGemini(
  prompt: string,
  systemPrompt?: string,
): Promise<string> {
  const apiKey = getApiKey();

  const response = await fetch(MISTRAL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL_ID,
      messages: buildMessages(prompt, systemPrompt),
      stream: false,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(
      `Mistral call failed with status ${response.status}: ${text}`,
    );
  }

  const json = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const content = json.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('OpenRouter response did not contain any content');
  }

  return content;
}

export async function streamGemini(
  prompt: string,
  systemPrompt: string,
  onChunk: (chunk: string) => void,
): Promise<void> {
  const apiKey = getApiKey();

  const response = await fetch(MISTRAL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL_ID,
      messages: buildMessages(prompt, systemPrompt),
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    const text = await response.text().catch(() => '');
    throw new Error(
      `Mistral streaming call failed with status ${response.status}: ${text}`,
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  // Read SSE stream line-by-line
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    let newlineIndex: number;
    while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, newlineIndex).trim();
      buffer = buffer.slice(newlineIndex + 1);

      if (!line) continue;
      if (line === 'data: [DONE]') continue;
      if (!line.startsWith('data:')) continue;

      const dataStr = line.replace(/^data:\s*/, '');

      try {
        const parsed = JSON.parse(dataStr) as {
          choices?: { delta?: { content?: string } }[];
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) {
          onChunk(delta);
        }
      } catch {
        // Swallow JSON parse errors for malformed lines
      }
    }
  }

  // Flush any remaining buffer (in case the last chunk lacked a trailing newline)
  const remaining = buffer.trim();
  if (remaining && remaining !== 'data: [DONE]' && remaining.startsWith('data:')) {
    const dataStr = remaining.replace(/^data:\s*/, '');
    try {
      const parsed = JSON.parse(dataStr) as {
        choices?: { delta?: { content?: string } }[];
      };
      const delta = parsed.choices?.[0]?.delta?.content;
      if (delta) {
        onChunk(delta);
      }
    } catch {
      // ignore
    }
  }
}

