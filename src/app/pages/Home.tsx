import { useState, useEffect } from "react";
import { NewsCard } from "../components/NewsCard";
import { Skeleton } from "../components/ui/skeleton";
import { Badge } from "../components/ui/badge";
import { getAllNews, getNewsByCategory, createDemoNews, NewsArticle } from "../../services/newsService";

const categories = [
  { id: "all", label: "Все новости" },
  { id: "technology", label: "Технологии" },
  { id: "business", label: "Бизнес" },
  { id: "sports", label: "Спорт" },
  { id: "entertainment", label: "Развлечения" },
  { id: "science", label: "Наука" },
  { id: "general", label: "Общее" },
];

export function Home() {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    initializeAndFetchNews();
  }, [selectedCategory]);

  const initializeAndFetchNews = async () => {
    setLoading(true);
    
    try {
      let articles: NewsArticle[];
      
      if (selectedCategory === "all") {
        articles = await getAllNews();
      } else {
        articles = await getNewsByCategory(selectedCategory);
      }
      
      // Если новостей нет, создаем демо-нов��сти
      if (articles.length === 0 && selectedCategory === "all") {
        console.log("No news found, creating demo news...");
        await createDemoNews();
        articles = await getAllNews();
      }
      
      setNews(articles);
    } catch (error) {
      console.error("Error fetching news:", error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Последние новости</h1>
        <p className="text-lg text-gray-600">Будьте в курсе главных событий</p>
      </div>

      {/* Категории */}
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((category) => (
          <Badge
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            className="cursor-pointer px-4 py-2 text-sm hover:bg-blue-100 transition"
            onClick={() => setSelectedCategory(category.id)}
          >
            {category.label}
          </Badge>
        ))}
      </div>

      {/* Новости */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-48 w-full rounded-lg" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {!loading && news.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            Новостей пока нет. Администратор может добавить новости в админ панели.
          </p>
        </div>
      )}
    </div>
  );
}