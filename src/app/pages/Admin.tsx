import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Shield, Trash2, MessageSquare, FileText, Plus, Edit, X, AlertCircle, CheckCircle2, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  getAllNews,
  getAllComments,
  createNews,
  updateNews,
  deleteNews,
  deleteComment,
  fetchNewsFromAPI,
  NewsArticle,
  Comment,
} from "../../services/newsService";
import { useAuth } from "../../contexts/AuthContext";
import { toast } from "sonner";

export function Admin() {
  const { userData, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [allComments, setAllComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsArticle | null>(null);
  const [apiStatus, setApiStatus] = useState<"checking" | "configured" | "not_configured">("checking");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content: "",
    imageUrl: "",
    category: "general",
    source: "NewsHub",
    author: "",
  });

  useEffect(() => {
    if (!isAdmin()) {
      toast.error("У вас нет прав доступа к админ панели");
      navigate("/");
      return;
    }
    
    loadData();
    checkApiStatus();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [newsData, commentsData] = await Promise.all([
        getAllNews(),
        getAllComments(),
      ]);
      
      setNews(newsData);
      setAllComments(commentsData);
    } catch (error) {
      console.error("Error loading admin data:", error);
      toast.error("Ошибка загрузки данных");
    } finally {
      setLoading(false);
    }
  };

  const checkApiStatus = async () => {
    const apiKey = (import.meta as any).env?.VITE_NEWSDATA_API_KEY;
    if (apiKey) {
      setApiStatus("configured");
    } else {
      setApiStatus("not_configured");
    }
  };

  const handleOpenDialog = (article?: NewsArticle) => {
    if (article) {
      setEditingNews(article);
      setFormData({
        title: article.title,
        description: article.description,
        content: article.content,
        imageUrl: article.imageUrl,
        category: article.category,
        source: article.source,
        author: article.author || "",
      });
    } else {
      setEditingNews(null);
      setFormData({
        title: "",
        description: "",
        content: "",
        imageUrl: "",
        category: "general",
        source: "NewsHub",
        author: userData?.displayName || "",
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingNews(null);
  };

  const handleSubmitNews = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.content) {
      toast.error("Заполните все обязательные поля");
      return;
    }

    try {
      const newsData: NewsArticle = {
        ...formData,
        publishedAt: new Date().toISOString(),
        imageUrl: formData.imageUrl || "https://images.unsplash.com/photo-1504711434969-e33886168f5c",
      };

      if (editingNews && editingNews.id) {
        await updateNews(editingNews.id, newsData);
        toast.success("Новость обновлена");
      } else {
        await createNews(newsData);
        toast.success("Новость создана");
      }

      handleCloseDialog();
      loadData();
    } catch (error) {
      console.error("Error saving news:", error);
      toast.error("Ошибка сохранения новости");
    }
  };

  const handleDeleteNews = async (id: string) => {
    if (!window.confirm("Вы уверены, что хотите удалить эту новость?")) {
      return;
    }

    try {
      await deleteNews(id);
      toast.success("Новость удалена");
      loadData();
    } catch (error) {
      console.error("Error deleting news:", error);
      toast.error("Ошибка удаления новости");
    }
  };

  const handleDeleteComment = async (id: string) => {
    try {
      await deleteComment(id);
      toast.success("Комментарий удален");
      loadData();
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.error("Ошибка удаления комментария");
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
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
      <div className="container mx-auto px-4 py-8">
        <p className="text-center">Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Админ панель</h1>
        </div>
        <p className="text-gray-600">Управление новостями и комментариями</p>
      </div>

      {/* API Status Alert */}
      {apiStatus === "not_configured" && (
        <Alert className="mb-6 bg-amber-50 border-amber-200">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-900">Автоматическое обновление новостей не настроено</AlertTitle>
          <AlertDescription className="text-amber-800">
            <p className="mb-2">
              NewsData.io API ключ не настроен. Приложение работает с демо-новостями и новостями, созданными вручную.
            </p>
            <p className="mb-3">
              Чтобы включить автоматическое обновление новостей каждые 10 минут:
            </p>
            <ol className="list-decimal ml-5 space-y-1 mb-3">
              <li>Получите бесплатный API ключ на <a href="https://newsdata.io" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-amber-900">NewsData.io</a> (200 запросов/день)</li>
              <li>Создайте файл <code className="bg-amber-100 px-2 py-0.5 rounded">.env</code> в корне проекта</li>
              <li>Добавьте строку: <code className="bg-amber-100 px-2 py-0.5 rounded">VITE_NEWSDATA_API_KEY=ваш_ключ</code></li>
              <li>Перезапустите dev-сервер (<code className="bg-amber-100 px-2 py-0.5 rounded">npm run dev</code>)</li>
            </ol>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 border-amber-300 hover:bg-amber-100"
              onClick={() => window.open("/NEWSDATA_API_SETUP.md", "_blank")}
            >
              <ExternalLink className="w-4 h-4" />
              Подробная инструкция
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {apiStatus === "configured" && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-900">Автоматическое обновление новостей включено</AlertTitle>
          <AlertDescription className="text-green-800">
            <p className="mb-2">
              NewsData.io API на��троен. Новости автоматически обновляются <strong>каждые 10 минут</strong>.
            </p>
            <div className="text-sm space-y-1">
              <p>📊 <strong>Использование API:</strong> ~144 запроса/день из 200 доступных</p>
              <p>🔄 <strong>Частота:</strong> 6 раз в час = свежие новости постоянно!</p>
              <p>🎯 <strong>Категоризация:</strong> Автоматическая по ключевым словам</p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего новостей</CardTitle>
            <FileText className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{news.length}</div>
            <p className="text-xs text-gray-500 mt-1">Опубликованных статей</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего комментариев</CardTitle>
            <MessageSquare className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allComments.length}</div>
            <p className="text-xs text-gray-500 mt-1">От пользователей</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Категории</CardTitle>
            <Badge variant="secondary">
              {new Set(news.map((n) => n.category)).size}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {Array.from(new Set(news.map((n) => n.category))).map((category) => (
                <div key={category} className="flex justify-between text-sm">
                  <span className="text-gray-600">{getCategoryLabel(category)}</span>
                  <span className="font-semibold">
                    {news.filter((n) => n.category === category).length}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-8" />

      {/* Управление новостями */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Новости ({news.length})</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} className="gap-2">
                <Plus className="w-4 h-4" />
                Добавить новость
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingNews ? "Редактировать новость" : "Создать новость"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmitNews} className="space-y-4">
                <div>
                  <Label htmlFor="title">Заголовок *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Введите заголовок"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Краткое описание *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Краткое описание новости"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="content">Полный текст *</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Полный текст новости"
                    rows={8}
                  />
                </div>

                <div>
                  <Label htmlFor="imageUrl">URL изображения</Label>
                  <Input
                    id="imageUrl"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Категория *</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">Общее</SelectItem>
                        <SelectItem value="technology">Технологии</SelectItem>
                        <SelectItem value="business">Бизнес</SelectItem>
                        <SelectItem value="sports">Спорт</SelectItem>
                        <SelectItem value="entertainment">Развлечения</SelectItem>
                        <SelectItem value="science">Наука</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="source">Источник</Label>
                    <Input
                      id="source"
                      value={formData.source}
                      onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                      placeholder="NewsHub"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="author">Автор</Label>
                  <Input
                    id="author"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="Имя автора"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={handleCloseDialog}>
                    Отмена
                  </Button>
                  <Button type="submit">
                    {editingNews ? "Сохранить" : "Создать"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {news.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <p className="text-center text-gray-500">
                Новостей пока нет. Создайте первую новость!
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Заголовок</TableHead>
                  <TableHead>Категория</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {news.map((article) => (
                  <TableRow key={article.id}>
                    <TableCell className="font-medium max-w-md">
                      <p className="truncate">{article.title}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{getCategoryLabel(article.category)}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {formatDate(article.publishedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(article)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteNews(article.id!)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      <Separator className="my-8" />

      {/* Управление комментариями */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Все комментарии ({allComments.length})
          </h2>
        </div>

        {allComments.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <p className="text-center text-gray-500">Комментариев пока нет</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Автор</TableHead>
                  <TableHead>Комментарий</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allComments.map((comment) => (
                  <TableRow key={comment.id}>
                    <TableCell className="font-medium">{comment.author}</TableCell>
                    <TableCell className="max-w-md">
                      <p className="truncate">{comment.text}</p>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {formatDate(comment.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteComment(comment.id!)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </div>
  );
}