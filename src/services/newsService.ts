// Экспортируем интерфейсы и функции из firestoreService
export type { NewsArticle, Comment } from "./firestoreService";

import {
  createComment as createCommentFirestore,
  getCommentsByNewsId as getCommentsByNewsIdFirestore,
  getAllComments as getAllCommentsFirestore,
  deleteComment as deleteCommentFirestore,
  createNews as createNewsFirestore,
  getAllNews as getAllNewsFirestore,
  getNewsByCategory as getNewsByCategoryFirestore,
  getNewsById as getNewsByIdFirestore,
  updateNews as updateNewsFirestore,
  deleteNews as deleteNewsFirestore,
  newsExistsByExternalId,
  NewsArticle,
  Comment,
} from "./firestoreService";

// ============= НОВОСТИ =============

export async function getAllNews(): Promise<NewsArticle[]> {
  return getAllNewsFirestore();
}

export async function getNewsByCategory(category: string): Promise<NewsArticle[]> {
  return getNewsByCategoryFirestore(category);
}

export async function getNewsById(id: string): Promise<NewsArticle | null> {
  return getNewsByIdFirestore(id);
}

export async function createNews(news: NewsArticle): Promise<string> {
  return createNewsFirestore(news);
}

export async function updateNews(id: string, news: Partial<NewsArticle>): Promise<void> {
  return updateNewsFirestore(id, news);
}

export async function deleteNews(id: string): Promise<void> {
  return deleteNewsFirestore(id);
}

// ============= КОММЕНТАРИИ =============

export async function getCommentsByNewsId(newsId: string): Promise<Comment[]> {
  return getCommentsByNewsIdFirestore(newsId);
}

export async function getAllComments(): Promise<Comment[]> {
  return getAllCommentsFirestore();
}

export async function createComment(comment: Comment): Promise<string> {
  return createCommentFirestore(comment);
}

export async function deleteComment(id: string): Promise<void> {
  return deleteCommentFirestore(id);
}

// ============= КАТЕГОРИИ =============

const CATEGORY_MAP: Record<string, string> = {
  technology: "technology",
  tech: "technology",
  business: "business",
  economy: "business",
  finance: "business",
  sports: "sports",
  sport: "sports",
  entertainment: "entertainment",
  lifestyle: "entertainment",
  science: "science",
  health: "science",
  environment: "science",
  top: "general",
  world: "general",
  politics: "general",
  other: "general",
};

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  technology: [
    "AI", "artificial intelligence", "tech", "software", "hardware", "app", "digital",
    "computer", "internet", "cyber", "robot", "smartphone", "technology", "innovation",
    "startup", "programming", "code", "data", "algorithm",
    "технологи", "искусственный интеллект", "ИИ", "программ", "приложени", "цифров",
  ],
  business: [
    "business", "economy", "market", "stock", "trade", "company", "CEO", "finance",
    "investment", "profit", "revenue", "entrepreneur", "corporate",
    "бизнес", "экономик", "рынок", "компани", "финанс", "инвестиц", "стартап",
  ],
  sports: [
    "sport", "football", "basketball", "tennis", "soccer", "championship", "olympic",
    "athlete", "match", "tournament", "league", "player", "team",
    "спорт", "футбол", "баскетбол", "теннис", "чемпионат", "олимп", "команд", "матч",
  ],
  science: [
    "science", "research", "study", "university", "professor", "scientist", "medicine",
    "health", "disease", "treatment", "vaccine", "climate", "space", "NASA",
    "наука", "исследовани", "ученый", "медицин", "здоровь", "клима", "космос",
  ],
  entertainment: [
    "movie", "film", "music", "celebrity", "actor", "singer", "concert", "show",
    "hollywood", "Netflix", "streaming", "album", "artist", "fashion",
    "фильм", "кино", "музык", "актер", "певец", "концерт", "шоу", "знаменит",
  ],
};

function detectCategory(title: string, description: string, apiCategory?: string[]): string {
  const text = `${title} ${description}`.toLowerCase();

  if (apiCategory && apiCategory.length > 0) {
    const mappedCategory = CATEGORY_MAP[apiCategory[0].toLowerCase()];
    if (mappedCategory && mappedCategory !== "general") {
      return mappedCategory;
    }
  }

  const scores: Record<string, number> = {
    technology: 0, business: 0, sports: 0, science: 0, entertainment: 0,
  };

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (text.includes(keyword.toLowerCase())) {
        scores[category]++;
      }
    }
  }

  const maxScore = Math.max(...Object.values(scores));
  if (maxScore > 0) {
    const detected = Object.entries(scores).find(([_, score]) => score === maxScore)?.[0];
    if (detected) return detected;
  }

  return "general";
}

// ============= ПРЯМОЕ ПОЛУЧЕНИЕ НОВОСТЕЙ ИЗ NewsData.io =============

function getApiKey(): string | null {
  return (import.meta as any).env?.VITE_NEWSDATA_API_KEY || null;
}

/**
 * Загрузить новости напрямую с NewsData.io и сохранить в Firebase
 */
export async function fetchNewsFromAPI(): Promise<{ success: boolean; saved: number; message: string }> {
  const apiKey = getApiKey();

  if (!apiKey) {
    console.warn("⚠️ VITE_NEWSDATA_API_KEY не задан. Добавьте его в файл .env");
    return { success: false, saved: 0, message: "API ключ не настроен. Добавьте VITE_NEWSDATA_API_KEY в .env файл." };
  }

  try {
    console.log("📡 Запрос новостей из NewsData.io...");

    const url = `https://newsdata.io/api/1/news?apikey=${apiKey}&language=en,ru&prioritydomain=top&size=10`;
    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ NewsData.io API ошибка:", errorText);
      return { success: false, saved: 0, message: `Ошибка API: ${response.status}` };
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      return { success: true, saved: 0, message: "Новых статей нет" };
    }

    console.log(`📰 Получено ${data.results.length} статей`);
    let savedCount = 0;

    for (const article of data.results) {
      if (!article.title || !article.description) continue;

      const externalId =
        article.article_id ||
        `newsdata_${article.title.substring(0, 50).replace(/[^a-zA-Z0-9]/g, "_")}`;

      const alreadyExists = await newsExistsByExternalId(externalId);
      if (alreadyExists) continue;

      const category = detectCategory(
        article.title,
        article.description || "",
        article.category
      );

      const newsArticle: NewsArticle = {
        externalId,
        title: article.title,
        description: article.description || article.title,
        content: article.content || article.description || article.title,
        imageUrl: article.image_url || "https://images.unsplash.com/photo-1504711434969-e33886168f5c",
        publishedAt: article.pubDate || new Date().toISOString(),
        category,
        source: article.source_name || article.source_id || "NewsData.io",
        author: article.creator && article.creator.length > 0 ? article.creator[0] : "Unknown",
        createdAt: new Date().toISOString(),
      };

      await createNewsFirestore(newsArticle);
      savedCount++;
      console.log(`✅ Сохранено [${category.toUpperCase()}]: ${newsArticle.title.substring(0, 60)}...`);
    }

    console.log(`🎉 Итого сохранено ${savedCount} новых статей в Firebase`);
    return { success: true, saved: savedCount, message: `Сохранено ${savedCount} новых статей` };

  } catch (error: any) {
    console.error("❌ Ошибка при получении новостей:", error);
    return { success: false, saved: 0, message: error.message || "Неизвестная ошибка" };
  }
}

/**
 * Запустить автоматическое обновление новостей каждые 10 минут.
 * Возвращает функцию очистки.
 */
export function startAutoNewsUpdate(): () => void {
  const initialTimeout = setTimeout(() => {
    fetchNewsFromAPI().catch(console.error);
  }, 5000);

  const interval = setInterval(() => {
    fetchNewsFromAPI().catch(console.error);
  }, 10 * 60 * 1000);

  console.log("🔄 Авто-обновление новостей запущено (каждые 10 минут)");

  return () => {
    clearTimeout(initialTimeout);
    clearInterval(interval);
  };
}

/**
 * Создать демо-новости для начального заполнения
 */
export async function createDemoNews(): Promise<void> {
  const demoNews: NewsArticle[] = [
    {
      title: "Добро пожаловать в NewsHub!",
      description: "Это новостной сайт с авторизацией, комментариями и автоматическим обновлением новостей.",
      content: "NewsHub — современный новостной портал с Firebase авторизацией и автообновлением новостей каждые 10 минут из NewsData.io.",
      imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168f5c",
      publishedAt: new Date().toISOString(),
      category: "general",
      source: "NewsHub",
      author: "Команда NewsHub",
    },
    {
      title: "Технологии будущего: что нас ждет в 2026 году",
      description: "Обзор самых перспективных технологических трендов наступающего года.",
      content: "Искусственный интеллект, квантовые вычисления и биотехнологии продолжают революционизировать нашу жизнь.",
      imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475",
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      category: "technology",
      source: "NewsHub",
      author: "Иван Петров",
    },
  ];

  for (const news of demoNews) {
    await createNews(news);
  }
  console.log("✅ Демо-новости созданы");
}

// Алиас для обратной совместимости
export const fetchNewsFromBackend = fetchNewsFromAPI;
