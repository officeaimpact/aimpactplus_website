import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { PageHero } from "@/components/ui/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { JsonLd } from "@/components/ui/JsonLd";
import { ArticleShell } from "@/components/guides/ArticleShell";
import { AuthorBio } from "@/components/blog/AuthorBio";
import { ArticleMeta } from "@/components/blog/ArticleMeta";
import {
  ChtoTakoeAiTurmenedzher,
  chtoTakoeAiTurmenedzherToc,
} from "@/components/blog/ChtoTakoeAiTurmenedzher";
import {
  IiAssistentVsChatBot,
  iiAssistentVsChatBotFaq,
  iiAssistentVsChatBotToc,
} from "@/components/blog/IiAssistentVsChatBot";
import {
  IiDlyaTuragentstva7Scenariev,
  iiDlyaTuragentstva7ScenarievFaq,
  iiDlyaTuragentstva7ScenarievToc,
} from "@/components/blog/IiDlyaTuragentstva7Scenariev";
import {
  IiDlyaTuroperatora,
  iiDlyaTuroperatoraFaq,
  iiDlyaTuroperatoraToc,
} from "@/components/blog/IiDlyaTuroperatora";
import {
  IiDlyaOtelya,
  iiDlyaOtelyaFaq,
  iiDlyaOtelyaToc,
} from "@/components/blog/IiDlyaOtelya";
import {
  SravnenieResheniy,
  sravnenieResheniyFaq,
  sravnenieResheniyToc,
} from "@/components/blog/SravnenieResheniy";
import {
  SvoyPoiskTurovNaApi,
  svoyPoiskTurovNaApiFaq,
  svoyPoiskTurovNaApiToc,
} from "@/components/blog/SvoyPoiskTurovNaApi";
import {
  IiAssistentMessendzhery152fz,
  iiAssistentMessendzhery152fzFaq,
  iiAssistentMessendzhery152fzToc,
} from "@/components/blog/IiAssistentMessendzhery152fz";
import {
  ZayavkiVNerabocheeVremya,
  zayavkiVNerabocheeVremyaFaq,
  zayavkiVNerabocheeVremyaToc,
} from "@/components/blog/ZayavkiVNerabocheeVremya";
import { articleJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import { blogPosts, getBlogPost } from "@/lib/blog-data";

type Params = { slug: string };

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    ogType: "article",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const isStarter = slug === "chto-takoe-ai-turmenedzher";
  const isVsChatBot = slug === "ii-assistent-vs-chat-bot";
  const isAgency7 = slug === "ii-dlya-turagentstva-7-scenariev";
  const isOperator = slug === "ii-dlya-turoperatora";
  const isHotel = slug === "ii-dlya-otelya";
  const isCompare = slug === "ii-dlya-turagentstva-sravnenie-resheniy";
  const isApiSearch = slug === "svoy-poisk-turov-na-api";
  const isMessengers = slug === "ii-assistent-v-messendzherah-152-fz";
  const isAfterHours = slug === "zayavki-v-nerabochee-vremya";

  return (
    <PageShell>
      <JsonLd
        data={articleJsonLd({
          title: post.title,
          description: post.description,
          url: `/blog/${post.slug}`,
          dateModifiedISO: post.updatedISO ?? post.publishedISO,
          datePublishedISO: post.publishedISO,
          articleSection: post.category,
          authorIsFounder: true,
          keywords: post.keywords,
        })}
      />
      {isVsChatBot && (
        <JsonLd data={faqJsonLd([...iiAssistentVsChatBotFaq])} />
      )}
      {isAgency7 && (
        <JsonLd data={faqJsonLd([...iiDlyaTuragentstva7ScenarievFaq])} />
      )}
      {isOperator && (
        <JsonLd data={faqJsonLd([...iiDlyaTuroperatoraFaq])} />
      )}
      {isHotel && <JsonLd data={faqJsonLd([...iiDlyaOtelyaFaq])} />}
      {isCompare && (
        <JsonLd data={faqJsonLd([...sravnenieResheniyFaq])} />
      )}
      {isApiSearch && (
        <JsonLd data={faqJsonLd([...svoyPoiskTurovNaApiFaq])} />
      )}
      {isMessengers && (
        <JsonLd data={faqJsonLd([...iiAssistentMessendzhery152fzFaq])} />
      )}
      {isAfterHours && (
        <JsonLd data={faqJsonLd([...zayavkiVNerabocheeVremyaFaq])} />
      )}

      <PageHero
        eyebrow="Блог"
        title={post.title}
        description={post.description}
        primaryCta="Получить ИИ-аудит"
        primaryHref="/contact?intent=Получить%20аудит%20ИИ-возможностей"
        secondaryCta="Смотреть Навылет! AI"
        secondaryHref="/navilet-ai"
        crumbs={[
          { name: "Главная", href: "/" },
          { name: "Блог", href: "/blog" },
          { name: post.title, href: `/blog/${post.slug}` },
        ]}
      />

      <ArticleMeta
        publishedDisplay={post.publishedDisplay}
        publishedISO={post.publishedISO}
        readingTime={post.readingTime}
      />

      {isStarter && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...chtoTakoeAiTurmenedzherToc]}
          cta={{
            href: "/contact?intent=Запросить%20демо%20Навылет%21%20AI",
            label: "Запросить демо Навылет! AI",
          }}
        >
          <ChtoTakoeAiTurmenedzher />
        </ArticleShell>
      )}

      {isVsChatBot && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...iiAssistentVsChatBotToc]}
          faq={[...iiAssistentVsChatBotFaq]}
          cta={{
            href: "/contact?intent=Получить%20ИИ-аудит",
            label: "Получить ИИ-аудит",
          }}
        >
          <IiAssistentVsChatBot />
        </ArticleShell>
      )}

      {isAgency7 && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...iiDlyaTuragentstva7ScenarievToc]}
          faq={[...iiDlyaTuragentstva7ScenarievFaq]}
          cta={{
            href: "/contact?intent=Пилот%20ИИ%20для%20турагентства",
            label: "Запросить пилот за 2 недели",
          }}
        >
          <IiDlyaTuragentstva7Scenariev />
        </ArticleShell>
      )}

      {isOperator && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...iiDlyaTuroperatoraToc]}
          faq={[...iiDlyaTuroperatoraFaq]}
          cta={{
            href: "/contact?intent=ИИ%20для%20туроператора",
            label: "Получить ИИ-аудит туроператора",
          }}
        >
          <IiDlyaTuroperatora />
        </ArticleShell>
      )}

      {isHotel && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...iiDlyaOtelyaToc]}
          faq={[...iiDlyaOtelyaFaq]}
          cta={{
            href: "/contact?intent=ИИ%20для%20отеля",
            label: "Запросить пилот для отеля",
          }}
        >
          <IiDlyaOtelya />
        </ArticleShell>
      )}

      {isCompare && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...sravnenieResheniyToc]}
          faq={[...sravnenieResheniyFaq]}
          cta={{
            href: "/contact?intent=Подобрать%20ИИ-решение%20для%20турагентства",
            label: "Помочь выбрать решение",
          }}
        >
          <SravnenieResheniy />
        </ArticleShell>
      )}

      {isApiSearch && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...svoyPoiskTurovNaApiToc]}
          faq={[...svoyPoiskTurovNaApiFaq]}
          cta={{
            href: "/contact?intent=Поиск%20туров%20на%20API",
            label: "Обсудить свой поиск туров",
          }}
        >
          <SvoyPoiskTurovNaApi />
        </ArticleShell>
      )}

      {isMessengers && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...iiAssistentMessendzhery152fzToc]}
          faq={[...iiAssistentMessendzhery152fzFaq]}
          cta={{
            href: "/contact?intent=ИИ-ассистент%20в%20мессенджерах",
            label: "Обсудить ассистента и каналы",
          }}
        >
          <IiAssistentMessendzhery152fz />
        </ArticleShell>
      )}

      {isAfterHours && (
        <ArticleShell
          updated={post.publishedDisplay}
          readingTime={post.readingTime}
          toc={[...zayavkiVNerabocheeVremyaToc]}
          faq={[...zayavkiVNerabocheeVremyaFaq]}
          cta={{
            href: "/contact?intent=Заявки%20в%20нерабочее%20время",
            label: "Закрыть ночные заявки",
          }}
        >
          <ZayavkiVNerabocheeVremya />
        </ArticleShell>
      )}

      <AuthorBio />

      <CtaBand
        title="Хотите увидеть ИИ-турменеджер «вживую»?"
        text="За 10 минут покажем демо, обсудим сценарии под ваш бренд и оценим срок пилота."
        cta="Запросить демо"
      />
    </PageShell>
  );
}
