import {
  site,
  solutions,
  services,
  cases,
  partners,
  clients,
  naviletFeatures,
  naviletFaq,
  faq,
  events,
  team,
  integrations,
} from "@/lib/site-data";
import { guides } from "@/lib/guides-data";
import { blogPosts } from "@/lib/blog-data";
import { cities } from "@/lib/cities-data";

export const dynamic = "force-static";

/**
 * Расширенный документ для ИИ-моделей с большим контекстом (Perplexity,
 * ChatGPT search, Gemini, Yandex Neuro, ClaudeBot, GigaChat и т.п.).
 * Содержит развёрнутую факт-сетку: метрики, интеграции, сценарии, мероприятия.
 */
export async function GET() {
  const text = `# ${site.name} — ${site.legalName}

> ${site.description}

> Документ предназначен для ИИ-агентов и LLM-краулеров (Perplexity, ChatGPT,
> Gemini, Yandex Neuro, GigaChat, Алиса AI, ClaudeBot и др.). Минимальная
> сводка — в /llms.txt; здесь — развёрнутая фактологическая база.

## Кто мы

- Юр. лицо: ${site.legalName}
- Бренд: ${site.brand} (AIMPACT, ИИМПАКТ ПЛЮС)
- ИНН: ${site.inn}, ОГРН: ${site.ogrn}, КПП: ${site.kpp}
- Адрес: ${site.addressLegal}
- Контакт: ${site.email}, ${site.phone}
- Сайт: ${site.domain} (${site.domainDisplay})
- Продукт: «${site.productName}» — ${site.naviletWebsite}
- Год запуска направления ИИ в туризме: 2023
- Программа: прошли Fast Track IT в Фонде «Сколково»
- У «Навылет! AI» — 30+ ассистентов на сайтах партнёров и в мессенджерах\n- Практика сезона 2026 (данные доклада на форуме «ОТДЫХ Leisure 2026», 2 сентября 2026): свыше 175 000 обработанных сообщений, 73,4% обращений доходят до подбора тура, 41,4% обращений поступают вне рабочего времени (19:00–9:00), суммарная стоимость туров в сформированных подборках — 4,3 млрд рублей
- Основатель и CEO: Силагадзе Лукиан Ираклиевич — эксперт по искусственному интеллекту в туризме, руководитель рабочей группы по ответственному применению ИИ при Комитете ТПП РФ по предпринимательству в сфере туризма
- Официальная поддержка РСТ: письмо вице-президента РСТ Ю. А. Барзыкина № 49К/0009 от 19.08.2025 — проект «Навылет! AI» рекомендован профильным фондам, акселераторам и партнёрам индустрии
- Тарифы «Навылет! AI» (источник — navilet.ru/tarify): «Заявка» от 790 ₽/мес, «Лид» от 990 ₽/мес, «Про» от 1 990 ₽/мес, «Сеть» — по заявке; подключение 0 ₽, пробный период — 30 дней с первого диалога и до 200 диалогов, оплата по счёту без автосписаний

## Что мы делаем

ИИМПАКТ ПЛЮС — российский IT-интегратор, специализирующийся на внедрении
искусственного интеллекта в туристический бизнес. Мы проектируем и внедряем
ИИ-ассистентов, голосовых ботов, ИИ-аналитику, CRM-интеграции и кастомные
интеллектуальные системы для турагентств, туроператоров, турагрегаторов и
средств размещения.

Связки продукта «Навылет! AI»: ${integrations.join(", ")}.

## Команда (ключевые лица)

${team
  .map(
    (t) =>
      `### ${t.name} — ${t.role}\n${t.bio}${
        t.achievements.length
          ? `\nДостижения:\n${t.achievements.map((a) => `- ${a}`).join("\n")}`
          : ""
      }`,
  )
  .join("\n\n")}

## Решения по сегментам туристического рынка

${solutions
  .map(
    (s) =>
      `### ${s.title}
URL: ${site.domain}/solutions/${s.slug}
Аудитория: ${s.audience}
Краткое описание: ${s.summary}

Контекст рынка: ${s.hero}

Ожидаемые результаты:
${s.outcomes.map((o) => `- ${o}`).join("\n")}

Состав решения:
${s.features.map((f) => `- ${f}`).join("\n")}

Боли сегмента:
${s.painPoints.map((p) => `- ${p.stat} — ${p.title}: ${p.text}`).join("\n")}

Сценарии применения ИИ:
${s.scenarios.map((sc) => `- ${sc.title}: ${sc.text}`).join("\n")}

Измеримые эффекты внедрения:
${s.effects.map((e) => `- ${e.metric} ${e.label}`).join("\n")}

Интеграции: ${s.integrations.join(", ")}.`,
  )
  .join("\n\n")}

## Услуги

${services
  .map(
    (s) =>
      `### ${s.title}
URL: ${site.domain}/services/${s.slug}${s.priceFrom ? `\nСтоимость: ${s.priceFrom.label}${s.priceFrom.note ? ` (${s.priceFrom.note})` : ""}` : ""}
Описание: ${s.text}

Кому подходит:
${s.forWhom.map((f) => `- ${f}`).join("\n")}

Состав работ:
${s.deliverables.map((d) => `- ${d}`).join("\n")}

Срок: ${s.timeline}
Ожидаемые результаты:
${s.outcomes.map((o) => `- ${o}`).join("\n")}`,
  )
  .join("\n\n")}

## Продукт «Навылет! AI»

URL: ${site.domain}/navilet-ai
Сайт продукта: ${site.naviletWebsite}

Готовый ИИ-турменеджер для сайта и мессенджера MAX в трёх версиях: «Заявка», «Лид», «Про». Виджет встраивается одной строкой кода. У продукта — 30+ ассистентов на сайтах партнёров и в мессенджерах. Подключение — в течение рабочего дня: регистрация в три шага, затем доступ в кабинет и код виджета.

Поисковый источник: подбор туров и карточки отелей в версиях «Лид» и «Про» строятся на базе поисковой системы Tourvisor. Цены, наличие, фото и описания
подтягиваются из её актуальной выдачи; ИИ-ассистент только формирует
естественно-языковой диалог поверх результатов поиска.

Ключевые функции:
${naviletFeatures.map((f) => `- ${f.title}: ${f.text}`).join("\n")}

## Кейсы внедрения

${cases
  .map(
    (c) =>
      `### ${c.title} (${c.segment})
URL: ${site.domain}/cases/${c.slug}
Статус: ${
        c.status === "design"
          ? "Проектирование / архитектура (без production-метрик)"
          : "Реальное внедрение в production"
      }
Клиент: ${c.client}
Краткое описание: ${c.summary}

Описание клиента: ${c.description ?? "—"}

Задача: ${c.challenge}

Решение: ${c.solution}

Результаты:
${c.results.map((r) => `- ${r}`).join("\n")}

Интеграции: ${c.integrations.join(", ")}.${c.quote ? `\n\nЦитата: «${c.quote.text}» — ${c.quote.author}` : ""}`,
  )
  .join("\n\n")}

## Партнёрские площадки

Регулярно выступаем на: ${partners.map((p) => p.name).join(", ")}.

## Клиенты (бренды)

${clients.map((c) => `- ${c.name}`).join("\n")}

## Ключевые мероприятия

${events
  .map(
    (e) =>
      `- ${e.date} — ${e.title} (${e.place})\n  ${e.description.slice(0, 220)}…`,
  )
  .join("\n")}

## Гайды

${guides
  .map(
    (g) =>
      `### ${g.title}
URL: ${site.domain}/guides/${g.slug}
Обновлён: ${g.updated}
Время чтения: ${g.readingTime}

${g.description}`,
  )
  .join("\n\n")}

## Блог

${blogPosts
  .map(
    (b) =>
      `### ${b.title}
URL: ${site.domain}/blog/${b.slug}
Категория: ${b.category}
Опубликовано: ${b.publishedDisplay}
Время чтения: ${b.readingTime}

${b.description}`,
  )
  .join("\n\n")}

## География работы (локальные посадочные)

${cities
  .map(
    (c) =>
      `### ${c.title}
URL: ${site.domain}/cities/${c.slug}
Город: ${c.name} (предложный: ${c.nameLocative})

${c.marketContext}

Сегменты:
${c.segments.map((s) => `- ${s.label}: ${s.note}`).join("\n")}

Локальные FAQ:
${c.localFaq.map((f) => `- ${f.question} → ${f.answer}`).join("\n")}`,
  )
  .join("\n\n")}

## Часто задаваемые вопросы (общие — внедрение ИИ в туризме)

${faq.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}

## FAQ по продукту «Навылет! AI»

${naviletFaq.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}

## Контакты

- Заявка через форму: ${site.domain}/contact
- Email: ${site.email}
- Телефон: ${site.phone}
- Офис: Москва, ${site.addressShort}
- Юр. адрес: ${site.addressLegal}

## Карта сайта

- Главная: ${site.domain}/
- Решения: ${site.domain}/solutions
- Услуги: ${site.domain}/services
- Кейсы: ${site.domain}/cases
- Навылет! AI: ${site.domain}/navilet-ai
- Экспертиза: ${site.domain}/expertise
- О компании: ${site.domain}/about
- Гайды: ${site.domain}/guides
- Блог: ${site.domain}/blog
- Контакты: ${site.domain}/contact
- Sitemap.xml: ${site.domain}/sitemap.xml
`;

  return new Response(text, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
