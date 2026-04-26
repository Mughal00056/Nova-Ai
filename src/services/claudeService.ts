export async function askClaude(prompt: string, context: string = '', apiKey: string) {
  if (!apiKey) throw new Error("Claude API key not found in settings.");

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'dangerously-allow-browser': 'true'
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20240620",
        max_tokens: 4096,
        messages: [
          { 
            role: "user", 
            content: `Context:\n${context}\n\nQuestion/Task: ${prompt}` 
          }
        ]
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || "Claude API error");
    }

    const data = await response.json();
    return data.content[0].text;
  } catch (error: any) {
    console.error("Claude Error:", error);
    throw error;
  }
}
