import { absoluteUrl } from "@/lib/site-data";

export const dynamic = "force-static";

/**
 * robots.txt отдаём обработчиком, а не через MetadataRoute.Robots: у Next нет
 * поля для директивы Яндекса Clean-param.
 *
 * Явно разрешаем индексировать сайт основным поисковым роботам (Google, Bing,
 * Yandex, Mail.ru, DuckDuckGo) и LLM-краулерам. API и HTML-рассылку закрываем.
 * Host: Яндекс не учитывает с 2018 года (зеркало — через 301), поэтому не выводим.
 *
 * Clean-param (21.10.2026): YandexBot тратил обход на 22 варианта
 * /contact?intent=… — это одна страница с предзаполненной целью формы.
 * Canonical у них верный, но Яндексу нужна отдельная директива. Директива
 * межсекционная, Яндекс читает её из любой группы. utm_*, ysclid и yrclid
 * Яндекс удаляет сам (справка Вебмастера), отдельная строка для них не нужна.
 */
const llmAndSearchBots = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "Claude-Web",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "YandexBot",
  "YandexAdditional",
  "Bingbot",
  "DuckDuckBot",
  "Mail.RU_Bot",
];

export async function GET() {
  const text = `User-Agent: *
Allow: /
Disallow: /api/
Disallow: /email/

${llmAndSearchBots.map((ua) => `User-Agent: ${ua}`).join("\n")}
Allow: /
Allow: /llms.txt
Allow: /llms-full.txt
Disallow: /api/
Disallow: /email/

Clean-param: intent /contact

Sitemap: ${absoluteUrl("/sitemap.xml")}
`;

  return new Response(text, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
