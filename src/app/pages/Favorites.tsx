import { useState, useEffect } from "react";
import { NewsCard } from "../components/NewsCard";
import { Skeleton } from "../components/ui/skeleton";
import { useAuth } from "../../contexts/AuthContext";
import { getUserFavorites, FavoriteNews } from "../../services/firestoreService";
import { getNewsById, NewsArticle } from "../../services/newsService";
import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Heart } from "lucide-react";

export function Favorites() {
  const { currentUser } = useAuth();
  const [favoriteNews, setFavoriteNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      fetchFavorites();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const fetchFavorites = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const favorites = await getUserFavorites(currentUser.uid);
      
      // Получаем полную информацию о каждой новости
      const newsPromises = favorites.map((fav) => getNewsById(fav.newsId));
      const newsResults = await Promise.all(newsPromises);
      
      // Фильтруем null значения (если новость была удалена)
      const validNews = newsResults.filter((news) => news !== null) as NewsArticle[];
      
      setFavoriteNews(validNews);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      setFavoriteNews([]);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Избранные новости
          </h2>
          <p className="text-gray-600 mb-6">
            Войдите в систему, чтобы просматривать избранные новости
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/login">
              <Button>Войти</Button>
            </Link>
            <Link to="/register">
              <Button variant="outline">Регистрация</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Heart className="w-8 h-8 text-red-500" />
          <h1 className="text-4xl font-bold text-gray-900">Избранные новости</h1>
        </div>
        <p className="text-lg text-gray-600">Ваши сохраненные статьи</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-48 w-full rounded-lg" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : favoriteNews.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-6">
            У вас пока нет избранных новостей
          </p>
          <Link to="/">
            <Button>Перейти к новостям</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteNews.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
