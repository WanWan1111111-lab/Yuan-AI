const API_KEY = import.meta.env.VITE_BAILIAN_API_KEY;
const API_URL = "/api/bailian/chat/completions"; // 走 Vite 代理，避免 CORS
const MODEL = "qwen-turbo";

/**
 * 发送消息并处理流式响应
 * @param {Array} messages - 完整的消息历史数组
 *   格式：[{ role: "user"|"assistant", content: "..." }]
 * @param {Function} onChunk - 每收到一段内容时的回调
 * @returns {Promise<string>} 完整的 AI 回复文本
 */
export async function sendMessageStream(messages, onChunk) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      stream: true, // 开启流式响应
    }),
  });

  if (!response.ok) {
    throw new Error(`API 请求失败: ${response.status}`);
  }

  // 用 ReadableStream 逐行读取 SSE 数据
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const lines = decoder.decode(value).split("\n");
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") break;

      try {
        const chunk = JSON.parse(data);
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) {
          fullText += text;
          onChunk(text);
        }
      } catch {
        // 忽略解析失败的行
      }
    }
  }

  return fullText;
}

/**
 * 带重试的发送
 */
export async function sendMessageWithRetry(messages, onChunk, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await sendMessageStream(messages, onChunk);
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((res) => setTimeout(res, 5000));
    }
  }
}
