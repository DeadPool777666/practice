import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Calendar, MessageSquare, Heart } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getCommentsByNewsId } from "../../services/newsService";
import {
  addToFavorites,
  removeFromFavorites,
  isNewsFavorite,
} from "../../services/firestoreService";
import { useAuth } from "../../contexts/AuthContext";
import { toast } from "sonner";

interface NewsCardProps {
  article: {
    id?: string;
    title: string;
    description: string;
    imageUrl: string;
    publishedAt: string;
    category: string;
    source: string;
  };
}

export function NewsCard({ article }: NewsCardProps) {
  const { currentUser } = useAuth();
  const [commentsCount, setCommentsCount] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    if (article.id) {
      loadCommentsCount();
      if (currentUser) {
        checkIfFavorite();
      }
    }
  }, [article.id, currentUser]);

  const loadCommentsCount = async () => {
    if (!article.id) return;
    try {
      const comments = await getCommentsByNewsId(article.id);
      setCommentsCount(comments.length);
    } catch (error) {
      console.error("Error loading comments count:", error);
    }
  };

  const checkIfFavorite = async () => {
    if (!article.id || !currentUser) return;
    try {
      const favorite = await isNewsFavorite(currentUser.uid, article.id);
      setIsFavorite(favorite);
    } catch (error) {
      console.error("Error checking favorite status:", error);
    }
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault(); // Предотвращаем переход по ссылке
    
    if (!currentUser) {
      toast.error("Войдите в систему, чтобы добавить в избранное");
      return;
    }

    if (!article.id) return;

    setIsLoading(true);
    try {
      if (isFavorite) {
        await removeFromFavorites(currentUser.uid, article.id);
        setIsFavorite(false);
        toast.success("Удалено из избранного");
      } else {
        await addToFavorites(currentUser.uid, article.id);
        setIsFavorite(true);
        toast.success("Добавлено в избранное");
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error("Ошибка при работе с изб��нным");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getCategoryLabel = (category: string) => {
    const categories: Record<string, string> = {
      technology: "Технологии",
      business: "Бизнес",
      sports: "Спорт",
      entertainment: "Развлечения",
      science: "Наука",
      general: "Общее",
    };
    return categories[category] || category;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      technology: "bg-blue-100 text-blue-800 border-blue-200",
      business: "bg-green-100 text-green-800 border-green-200",
      sports: "bg-orange-100 text-orange-800 border-orange-200",
      entertainment: "bg-pink-100 text-pink-800 border-pink-200",
      science: "bg-purple-100 text-purple-800 border-purple-200",
      general: "bg-gray-100 text-gray-800 border-gray-200",
    };
    return colors[category] || colors.general;
  };

  return (
    <Link to={`/news/${article.id}`}>
      <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden group relative">
        <div className="aspect-video overflow-hidden relative">
          <ImageWithFallback
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Категория поверх изображения */}
          <div className="absolute top-2 left-2">
            <Badge className={`${getCategoryColor(article.category)} font-semibold shadow-md`}>
              {getCategoryLabel(article.category)}
            </Badge>
          </div>
          {currentUser && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 bg-white/80 hover:bg-white backdrop-blur-sm"
              onClick={handleToggleFavorite}
              disabled={isLoading}
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorite ? "fill-red-500 text-red-500" : "text-gray-700"
                }`}
              />
            </Button>
          )}
        </div>
        <CardHeader>
          <h3 className="text-xl font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition">
            {article.title}
          </h3>
          <span className="text-xs text-gray-500 mt-1">{article.source}</span>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 line-clamp-3 text-sm">
            {article.description}
          </p>
        </CardContent>
        <CardFooter className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(article.publishedAt)}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="w-4 h-4" />
            <span>{commentsCount}</span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}