import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { Calendar, ArrowLeft, User, Trash2, Heart } from "lucide-react";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import {
  getNewsById,
  getCommentsByNewsId,
  createComment,
  deleteComment,
  NewsArticle,
  Comment,
} from "../../services/newsService";
import { useAuth } from "../../contexts/AuthContext";
import { toast } from "sonner";
import {
  addToFavorites,
  removeFromFavorites,
  isNewsFavorite,
} from "../../services/firestoreService";

export function NewsDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, userData } = useAuth();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadArticleAndComments();
      if (currentUser) {
        checkIfFavorite();
      }
    }
  }, [id, currentUser]);

  const loadArticleAndComments = async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      const [articleData, commentsData] = await Promise.all([
        getNewsById(id),
        getCommentsByNewsId(id),
      ]);
      
      setArticle(articleData);
      setComments(commentsData);
    } catch (error) {
      console.error("Error loading article:", error);
      toast.error("Ошибка загрузки новости");
    } finally {
      setLoading(false);
    }
  };

  const checkIfFavorite = async () => {
    if (!id || !currentUser) return;
    try {
      const favorite = await isNewsFavorite(currentUser.uid, id);
      setIsFavorite(favorite);
    } catch (error) {
      console.error("Error checking favorite status:", error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!currentUser) {
      toast.error("Войдите в систему, чтобы добавить в избранное");
      navigate("/login");
      return;
    }

    if (!id) return;

    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await removeFromFavorites(currentUser.uid, id);
        setIsFavorite(false);
        toast.success("Удалено из избранного");
      } else {
        await addToFavorites(currentUser.uid, id);
        setIsFavorite(true);
        toast.success("Добавлено в избранное");
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error("Ошибка при работе с избранным");
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast.error("Войдите в систему, чтобы оставить комментарий");
      navigate("/login");
      return;
    }

    if (!newCommentText.trim()) {
      toast.error("Комментарий не может быть пустым");
      return;
    }

    if (!id) return;

    try {
      setSubmitting(true);
      
      const comment: Comment = {
        newsId: id,
        author: userData?.displayName || "Anonymous",
        authorId: currentUser.uid,
        text: newCommentText,
        createdAt: new Date().toISOString(),
      };

      await createComment(comment);
      setNewCommentText("");
      toast.success("Комментарий добавлен");
      
      // Перезагружаем комментарии
      const updatedComments = await getCommentsByNewsId(id);
      setComments(updatedComments);
    } catch (error) {
      console.error("Error submitting comment:", error);
      toast.error("Ошибка при добавлении комментария");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!commentId) return;
    
    try {
      await deleteComment(commentId);
      toast.success("Комментарий удален");
      
      // Обновляем список комментариев
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.error("Ошибка при удалении комментария");
    }
  };

  const canDeleteComment = (comment: Comment) => {
    return currentUser && (
      comment.authorId === currentUser.uid || 
      userData?.role === "admin"
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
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

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <p className="text-center text-gray-600">Загрузка...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-lg text-gray-600">Новость не найдена</p>
          <Link to="/">
            <Button className="mt-4">Вернуться на главную</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <Link to="/">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Назад к новостям
            </Button>
          </Link>
          
          {currentUser && (
            <Button
              variant={isFavorite ? "default" : "outline"}
              onClick={handleToggleFavorite}
              disabled={favoriteLoading}
              className="gap-2"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFavorite ? "fill-white" : ""
                }`}
              />
              {isFavorite ? "В избранном" : "Добавить в избранное"}
            </Button>
          )}
        </div>

        <article>
          <div className="mb-6">
            <Badge variant="secondary" className="mb-4">
              {getCategoryLabel(article.category)}
            </Badge>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {article.title}
            </h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {formatDate(article.publishedAt)}
              </span>
              <span>•</span>
              <span>{article.source}</span>
              {article.author && (
                <>
                  <span>•</span>
                  <span>{article.author}</span>
                </>
              )}
            </div>
          </div>

          <div className="aspect-video overflow-hidden rounded-lg mb-8">
            <ImageWithFallback
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="prose prose-lg max-w-none mb-12">
            <p className="text-xl text-gray-700 leading-relaxed mb-6">
              {article.description}
            </p>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {article.content}
            </p>
          </div>

          <Separator className="my-12" />

          {/* Секция комментариев */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Комментарии ({comments.length})
            </h2>

            {/* Форма добавления комментария */}
            {currentUser ? (
              <Card className="mb-8">
                <CardHeader>
                  <h3 className="text-lg font-semibold">Оставить комментарий</h3>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmitComment} className="space-y-4">
                    <div>
                      <Textarea
                        placeholder="Ваш комментарий..."
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        className="w-full min-h-[100px]"
                        disabled={submitting}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={submitting}>
                      {submitting ? "Отправка..." : "Отправить комментарий"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <Card className="mb-8">
                <CardContent className="pt-6">
                  <p className="text-center text-gray-600 mb-4">
                    Войдите в систему, чтобы оставить комментарий
                  </p>
                  <div className="flex justify-center gap-4">
                    <Link to="/login">
                      <Button>Войти</Button>
                    </Link>
                    <Link to="/register">
                      <Button variant="outline">Регистрация</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Список комментариев */}
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Комментариев пока нет. Будьте первым!
                </p>
              ) : (
                comments.map((comment) => (
                  <Card key={comment.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {comment.author}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatDate(comment.createdAt)}
                            </p>
                          </div>
                        </div>
                        {canDeleteComment(comment) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteComment(comment.id!)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      <p className="text-gray-700 ml-12">{comment.text}</p>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}