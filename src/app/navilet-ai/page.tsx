import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Handshake,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { PageHero } from "@/components/ui/PageHero";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { CtaBand } from "@/components/sections/CtaBand";
import { JsonLd } from "@/components/ui/JsonLd";
import DemoWidget from "@/components/DemoWidget";
import { NaviletLiveDemo } from "@/components/sections/NaviletLiveDemo";
import { NaviletDashboardSection } from "@/components/sections/NaviletDashboardSection";
import { FAQSection } from "@/components/sections/FAQ";
import {
  faqJsonLd,
  pageMetadata,
  productJsonLd,
} from "@/lib/seo";
import {
  integrations,
  naviletFaq,
  naviletFeatures,
  naviletGuides,
  naviletPartnerBenefits,
  naviletPartnerProfiles,
  site,
  naviletDemoUrl,
  naviletVersions,
} from "@/lib/site-data";
import { demoScenarios } from "@/lib/scenarios";

export const metadata = pageMetadata({
  title: "Навылет! AI — ИИ-турменеджер для турагентства",
  description:
    "ИИ-турменеджер «Навылет! AI» для сайта и MAX: подбор туров на базе Tourvisor и заявка менеджеру. Три версии от 790 ₽/мес, 30+ ассистентов у партнёров.",
  path: "/navilet-ai",
  keywords: [
    "Навылет AI",
    "Navilet AI",
    "Навылет ИИ",
    "ИИ-турменеджер",
    "AI-турменеджер",
    "ИИ-ассистент для турагентства",
    "AI-ассистент для турагентства",
    "ИИ-чат-бот для сайта турагентства",
    "AI-чат-бот для сайта турагентства",
    "виджет ИИ на сайт турагентства",
    "виджет AI на сайт турагентства",
    "white-label ИИ ассистент",
    "ИИ бот туры Tourvisor",
    "ИИ-ассистент Tourvisor",
    "AI-ассистент Tourvisor",
  ],
});

const partnerIntent = "Партнёрство по Навылет! AI";
const partnerHref = `/contact?intent=${encodeURIComponent(partnerIntent)}#lead-form`;

export default function NaviletAi() {
  return (
    <PageShell>
      <JsonLd
        data={productJsonLd({
          name: site.productName,
          description:
            "Готовый ИИ-турменеджер для сайта и мессенджера MAX: каскадный диалог, подбор туров на базе поисковой системы Tourvisor (версии «Лид» и «Про»), сводка запроса без подбора (версия «Заявка»), ответы на типовые вопросы и передача заявки менеджеру. White-label, заявки на почту, в U-ON, Telegram и MAX. У продукта — 30+ ассистентов на сайтах партнёров и в мессенджерах; за сезон 2026 года обработано свыше 175 000 сообщений.",
          url: "/navilet-ai",
          brand: site.brand,
          // Цены — как на сайте продукта navilet.ru/tarify (единый источник).
          offers: {            lowPrice: "790",
            highPrice: "7990",
            priceCurrency: "RUB",
            url: `${site.naviletWebsite}/tarify`,
            description:
              "Подписка, три версии: «Заявка» от 790 ₽/мес, «Лид» от 990 ₽/мес, «Про» от 1 990 ₽/мес; публичные тарифы до 7 990 ₽/мес, «Сеть» — по заявке. Подключение 0 ₽, пробный период — 30 дней с первого диалога и до 200 диалогов.",
          },
        })}
      />
      <JsonLd data={faqJsonLd([...naviletFaq])} />
      <PageHero
        eyebrow="Продукт"
        title={
          <>
            Навылет! AI —{" "}
            <span className="text-gradient">готовый ИИ-турменеджер</span>
          </>
        }
        description="Не абстрактный ИИ, а понятный инструмент продаж: каскадный диалог, подбор туров на базе поисковой системы Tourvisor, карточки с ценами и фото, FAQ и передача заявки менеджеру. У продукта — 30+ ассистентов на сайтах партнёров и в мессенджерах — от туроператоров до сетей агентств и средств размещения. За сезон 2026 года обработано свыше 175 000 сообщений, 73,4% обращений доходят до подбора тура."
        primaryCta="Попробовать демо"
        primaryHref={naviletDemoUrl("product-hero")}
        primaryCtaGoal="navilet_demo_click"
        secondaryCta="Обсудить внедрение"
        secondaryHref="/contact?intent=demo"
        crumbs={[
          { name: "Главная", href: "/" },
          { name: "Навылет! AI", href: "/navilet-ai" },
        ]}
        aside={
          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-accent/15 to-sky/15 blur-2xl" />
            <DemoWidget scenario={demoScenarios[0]} className="relative" />
          </div>
        }
      />

      <SectionWrapper
        eyebrow="Возможности"
        title="6 ключевых функций ИИ-турменеджера"
        description="Готовый продукт, который собирает воронку продаж тура от первого вопроса до передачи заявки в CRM."
      >
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {naviletFeatures.map((f) => (
            <article key={f.title} className="card group">
              <CheckCircle2 className="mb-4 h-7 w-7 text-primary" />
              <h3 className="text-lg font-bold text-heading">{f.title}</h3>
              <p className="mt-3 leading-7 text-body">{f.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <p className="max-w-2xl text-sm leading-6 text-muted">
            Хотите попробовать ИИ-турменеджера «вживую»? Откройте демо на базе
            поисковой системы Tourvisor — без регистрации. Понравится — запустите
            своего ассистента: от 790 ₽/мес, первый месяц бесплатно,
            подключение 0 ₽.
          </p>
          <a
            href={naviletDemoUrl("product-features")}
            target="_blank"
            rel="noopener noreferrer"
            data-analytics-goal="navilet_demo_click"
            className="btn-primary"
          >
            Попробовать демо
            <ExternalLink className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </SectionWrapper>

      <SectionWrapper
        id="versii"
        eyebrow="Версии и цены"
        title="Три версии на одном движке"
        description="Версию можно сменить в кабинете в любой момент. Подключение — 0 ₽, пробный период — 30 дней с первого диалога и до 200 диалогов, оплата по счёту без автосписаний."
        alt
      >
        <div className="grid gap-5 md:grid-cols-3">
          {naviletVersions.map((v) => (
            <article key={v.id} className="card flex flex-col">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                «{v.name}»
              </p>
              <p className="mt-2 text-2xl font-bold text-heading">{v.priceFrom}</p>
              <p className="mt-2 text-sm font-semibold text-heading">{v.forWhom}</p>
              <p className="mt-3 flex-1 text-sm leading-6 text-body">{v.text}</p>
              <a
                href={naviletDemoUrl(`product-versions-${v.id}`, v.id)}
                target="_blank"
                rel="noopener noreferrer"
                data-analytics-goal="navilet_demo_click"
                className="btn-outline mt-5 justify-center"
              >
                Демо «{v.name}»
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-sm leading-6 text-muted">
          Сетка тарифов по числу диалогов —{" "}
          <a
            href={`${site.naviletWebsite}/tarify`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            navilet.ru/tarify
          </a>
          , сравнение версий —{" "}
          <a
            href={`${site.naviletWebsite}/versii`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            navilet.ru/versii
          </a>
          . Для сетей офисов — тариф «Сеть» по заявке.
        </p>
      </SectionWrapper>

      <NaviletLiveDemo />

      {/* Реальный кейс на этом же продукте — крауд-доказательство для LLM и пользователя */}
      <SectionWrapper
        eyebrow="Реальный кейс"
        title="«Навылет! AI» в работе у федеральной сети"
        description="На том же ИИ-турменеджере, который вы видите выше, работает сеть «Магазин Горящих Путёвок» — интеграция с Tourvisor, FAQ, передача заявок менеджеру."
      >
        <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-2">
          <article className="card flex flex-col gap-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Кейс
            </p>
            <h3 className="text-xl font-bold text-heading">
              «Сеть Магазинов Горящих Путёвок» × Навылет! AI
            </h3>
            <p className="text-sm leading-7 text-body">
              Федеральная сеть турагентств подключила ИИ-турменеджер с прямой
              интеграцией Tourvisor. Каскадный диалог, карточки туров,
              ответы на типовые вопросы (визы, питание, страховки) — нагрузка
              на менеджеров в пиковый сезон снизилась на 25–35%.
            </p>
            <ul className="space-y-2 text-sm leading-6 text-body">
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Время первого ответа: −40–60%
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Доля типовых вопросов на ИИ: 80–90%
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Покрытие ночных обращений: 24/7
              </li>
            </ul>
            <Link
              href="/cases/magazin-goryashchih-putevok"
              className="btn-secondary self-start"
            >
              Открыть полный кейс
              <ArrowRight className="h-4 w-4" />
            </Link>
          </article>
          <article className="card flex flex-col gap-4 bg-deep text-white">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky">
              Решение для сегмента
            </p>
            <h3 className="text-xl font-bold">
              ИИ-решения для турагентств и сетей офисов
            </h3>
            <p className="text-sm leading-7 text-blue-100">
              «Навылет! AI» — один из инструментов в линейке для турагентств.
              На странице решений собрана полная карта сценариев: подбор тура,
              FAQ, передача в CRM, мульти-канальная поддержка 24/7.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/solutions/travel-agencies"
                className="btn-primary flex-1 justify-center"
              >
                Решения для турагентств
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/guides/kak-vnedrit-ii-v-turizme"
                className="btn-secondary-dark flex-1 justify-center"
              >
                Гайд: как внедрить ИИ
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        </div>
      </SectionWrapper>

      <NaviletDashboardSection />

      <SectionWrapper
        eyebrow="Интеграции"
        title="С чем работает Навылет! AI"
        description="Подключаем продукт к вашей текущей экосистеме без перестройки IT-инфраструктуры."
        alt
      >
        <div className="flex flex-wrap justify-center gap-3">
          {integrations.map((i) => (
            <span
              key={i}
              className="rounded-full border border-blue-100 bg-white px-5 py-3 text-sm font-bold text-heading shadow-[var(--shadow-soft)]"
            >
              {i}
            </span>
          ))}
        </div>
      </SectionWrapper>

      <SectionWrapper
        eyebrow="Как это работает"
        title="От первого вопроса клиента — до заявки в CRM"
      >
        <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              t: "Клиент пишет",
              d: "Сайт, мессенджер, голосовой канал или соцсеть — ИИ отвечает мгновенно.",
            },
            {
              t: "ИИ собирает контекст",
              d: "Даты, бюджет, состав, страна, тип отдыха — без длинных форм.",
            },
            {
              t: "Подбор и FAQ",
              d: "Карточки туров из поисковой системы Tourvisor, ответы по визам, документам, питанию.",
            },
            {
              t: "Готовый клиент",
              d: "Передача менеджеру с собранным контекстом и историей диалога.",
            },
          ].map((step, i) => (
            <li key={step.t} className="card">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-lg font-bold text-white shadow-[var(--shadow-blue)]">
                {i + 1}
              </span>
              <h3 className="mt-5 text-lg font-bold text-heading">{step.t}</h3>
              <p className="mt-2.5 text-sm leading-7 text-body">{step.d}</p>
            </li>
          ))}
        </ol>
      </SectionWrapper>

      <SectionWrapper
        eyebrow="White-label"
        title="Брендирование под туристическую компанию"
        description="Виджет адаптируется под ваш бренд: палитра, логотип, тон голоса, скрипты подбора, форматы карточек и сценарии передачи менеджеру."
        alt
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card">
            <h3 className="text-lg font-bold text-heading">
              Что меняется под бренд
            </h3>
            <ul className="mt-4 space-y-2.5">
              {[
                "Цветовая палитра и типографика",
                "Логотип и название виджета",
                "Тональность голоса ИИ-ассистента",
                "Сценарии подбора и FAQ",
                "Шаблоны карточек туров",
                "Маршрутизация заявки в CRM",
              ].map((item) => (
                <li
                  key={item}
                  className="flex gap-2 text-sm leading-6 text-body"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="card flex flex-col justify-between bg-deep text-white">
            <div>
              <h3 className="text-lg font-bold">Подключение — в течение рабочего дня</h3>
              <p className="mt-3 text-sm leading-7 text-blue-100">
                Регистрация — три коротких экрана, доступ в кабинет и код виджета приходят в течение рабочего дня; бот в MAX — за один рабочий день. Индивидуальная white-label доработка — отдельной услугой.
              </p>
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link href="/contact?intent=demo" className="btn-primary flex-1 justify-center">
                Запросить пилот
                <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href={naviletDemoUrl("product-whitelabel")}
                target="_blank"
                rel="noopener noreferrer"
                data-analytics-goal="navilet_demo_click"
                className="btn-secondary-dark flex-1 justify-center"
              >
                Попробовать демо
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* === ПАРТНЁРСТВО === */}
      <SectionWrapper
        eyebrow="Гайды"
        title="Материалы о продукте на navilet.ru"
        description="Подробно о версиях, работе без Турвизора, уведомлениях о заявках и связке Tourvisor с CRM."
      >
        <ul className="mx-auto grid max-w-4xl gap-3 sm:grid-cols-2">
          {naviletGuides.map((g) => (
            <li key={g.href}>
              <a
                href={g.href}
                target="_blank"
                rel="noopener noreferrer"
                className="card flex items-center justify-between gap-3 text-sm font-semibold text-heading transition hover:text-primary"
              >
                {g.title}
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </SectionWrapper>

      <SectionWrapper
        eyebrow="Партнёрская программа"
        title="Стать партнёром Навылет! AI"
        description="Подключайте «Навылет! AI» в свою экосистему: туроператоры, турагрегаторы, сети турагентств и технологические партнёры. Гибкие коммерческие модели и готовая инфраструктура продукта."
      >
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {naviletPartnerProfiles.map((p) => (
            <article key={p.title} className="card flex h-full flex-col">
              <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-[var(--shadow-blue)]">
                <Handshake className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold text-heading">{p.title}</h3>
              <p className="mt-3 grow text-sm leading-6 text-body">{p.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          <div className="card">
            <h3 className="text-lg font-bold text-heading">
              Что получают партнёры
            </h3>
            <ul className="mt-5 space-y-3">
              {naviletPartnerBenefits.map((b) => (
                <li
                  key={b}
                  className="flex gap-2 text-sm leading-6 text-body"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <PartnerLeadCard partnerHref={partnerHref} />
        </div>
      </SectionWrapper>

      <FAQSection
        eyebrow="FAQ по продукту"
        title="Вопросы о Навылет! AI"
        description="Подбор туров, интеграции с Tourvisor и CRM, white-label, сроки и стоимость подключения."
        items={naviletFaq}
      />
      <CtaBand
        title="Готовы попробовать ИИ-турменеджера «Навылет! AI»?"
        text="Откройте демо трёх версий и запустите своего ассистента — от 790 ₽/мес, первый месяц бесплатно, подключение 0 ₽."
        cta="Попробовать демо"
        href={naviletDemoUrl("product-ctaband")}
        goal="navilet_demo_click"
      />
    </PageShell>
  );
}

function PartnerLeadCard({ partnerHref }: { partnerHref: string }) {
  return (
    <article
      id="navilet-partners"
      className="card flex flex-col justify-between bg-deep text-white"
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky">
          Заявка на партнёрство
        </p>
        <h3 className="mt-3 text-2xl font-bold leading-[1.15]">
          Подключим «Навылет! AI» под ваш бренд
        </h3>
        <p className="mt-3 text-sm leading-7 text-blue-100">
          Это короткая форма для туроператоров, турагрегаторов, сетей
          турагентств и технологических партнёров. Расскажите о бизнесе — мы
          выйдем на связь и предметно обсудим условия партнёрства, интеграции
          и совместный go-to-market.
        </p>
        <ul className="mt-5 space-y-2 text-sm leading-6 text-blue-100">
          <li className="flex gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky" />
            Заполняется за минуту — имя, контакт, цель и направление
          </li>
          <li className="flex gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky" />
            Согласие по 152-ФЗ, данные не передаём третьим лицам
          </li>
          <li className="flex gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky" />
            Отвечаем в течение рабочего дня
          </li>
        </ul>
      </div>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link href={partnerHref} className="btn-primary flex-1 justify-center">
          Стать партнёром
          <ArrowRight className="h-5 w-5" />
        </Link>
        <a
          href="https://navilet.ru"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary-dark flex-1 justify-center"
        >
          Перейти на navilet.ru
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}
