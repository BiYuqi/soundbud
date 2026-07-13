import { config } from "../../config.js";
import type { Stars } from "./stars.js";

// 本地兜底模板：按星级写死 4 档，0 星只鼓励不否定（S12 铁律）。
const LOCAL_TEMPLATES: Record<Stars, string> = {
  0: "没关系，再听一次原音试试！",
  1: "有点感觉了，再来一次！",
  2: "很棒，越来越像啦！",
  3: "太棒了，跟原音一模一样！",
};

/**
 * 生成儿童化中文鼓励语。有 DeepSeek key 时尝试云端生成（2s 超时），
 * 任何失败（超时/非 2xx/格式异常/异常抛出）均静默回退本地模板，绝不阻塞、绝不抛错。
 */
export async function generateComment(
  word: string,
  phonemeSymbol: string,
  score: number,
  stars: Stars
): Promise<string> {
  const fallback = LOCAL_TEMPLATES[stars];

  if (!config.deepseekApiKey) {
    return fallback;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);

  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.deepseekApiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content:
              "你是一个儿童英语学习 App 的助手。请根据孩子跟读单词的评分，生成一句不超过20个汉字的中文鼓励语，语气温暖、适合6-12岁儿童，不要出现负面评价。只输出这一句话，不要任何解释或标点以外的内容。",
          },
          {
            role: "user",
            content: `单词: ${word}，目标音标: ${phonemeSymbol}，得分: ${score}（满分100），星级: ${stars}星（满分3星）`,
          },
        ],
        max_tokens: 60,
        temperature: 0.7,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return fallback;
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim();

    if (!text || text.length === 0 || text.length > 20) {
      return fallback;
    }

    return text;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
}
