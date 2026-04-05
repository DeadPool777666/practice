import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export interface Comment {
  id?: string;
  newsId: string;
  author: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface FavoriteNews {
  id?: string;
  userId: string;
  newsId: string;
  addedAt: string;
}

export interface NewsArticle {
  id?: string;
  title: string;
  description: string;
  content: string;
  imageUrl: string;
  publishedAt: string;
  category: string;
  source: string;
  author?: string;
  createdAt?: string;
  updatedAt?: string;
  externalId?: string; // ID из внешнего API для избежания дубликатов
}

// ============= НОВОСТИ =============

/**
 * Создать новую новость
 */
export async function createNews(news: NewsArticle): Promise<string> {
  try {
    const newsRef = collection(db, "news");
    const docRef = await addDoc(newsRef, {
      ...news,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    
    console.log("News created with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error creating news:", error);
    throw error;
  }
}

/**
 * Получить все новости
 */
export async function getAllNews(): Promise<NewsArticle[]> {
  try {
    const newsRef = collection(db, "news");
    const q = query(newsRef, orderBy("publishedAt", "desc"));
    
    const querySnapshot = await getDocs(q);
    const newsList: NewsArticle[] = [];
    
    querySnapshot.forEach((doc) => {
      newsList.push({
        id: doc.id,
        ...doc.data(),
      } as NewsArticle);
    });
    
    return newsList;
  } catch (error) {
    console.error("Error getting all news:", error);
    return [];
  }
}

/**
 * Получить новости по категории
 */
export async function getNewsByCategory(category: string): Promise<NewsArticle[]> {
  try {
    const newsRef = collection(db, "news");
    const q = query(
      newsRef,
      where("category", "==", category),
      orderBy("publishedAt", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    const newsList: NewsArticle[] = [];
    
    querySnapshot.forEach((doc) => {
      newsList.push({
        id: doc.id,
        ...doc.data(),
      } as NewsArticle);
    });
    
    return newsList;
  } catch (error) {
    console.error("Error getting news by category:", error);
    return [];
  }
}

/**
 * Получить новость по ID
 */
export async function getNewsById(id: string): Promise<NewsArticle | null> {
  try {
    const newsRef = doc(db, "news", id);
    const docSnap = await getDoc(newsRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
      } as NewsArticle;
    }
    
    return null;
  } catch (error) {
    console.error("Error getting news by ID:", error);
    return null;
  }
}

/**
 * Обновить новость
 */
export async function updateNews(id: string, news: Partial<NewsArticle>): Promise<void> {
  try {
    const newsRef = doc(db, "news", id);
    await updateDoc(newsRef, {
      ...news,
      updatedAt: new Date().toISOString(),
    });
    
    console.log("News updated:", id);
  } catch (error) {
    console.error("Error updating news:", error);
    throw error;
  }
}

/**
 * Удалить новость
 */
export async function deleteNews(id: string): Promise<void> {
  try {
    const newsRef = doc(db, "news", id);
    await deleteDoc(newsRef);
    
    // Удаляем все комментарии к этой новости
    await deleteCommentsByNewsId(id);
    
    console.log("News deleted:", id);
  } catch (error) {
    console.error("Error deleting news:", error);
    throw error;
  }
}

/**
 * Проверить, существует ли новость с данным externalId
 */
export async function newsExistsByExternalId(externalId: string): Promise<boolean> {
  try {
    const newsRef = collection(db, "news");
    const q = query(newsRef, where("externalId", "==", externalId));
    
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error checking news existence:", error);
    return false;
  }
}

// ============= КОММЕНТАРИИ =============

/**
 * Создать новый комментарий
 */
export async function createComment(comment: Comment): Promise<string> {
  try {
    const commentsRef = collection(db, "comments");
    const docRef = await addDoc(commentsRef, {
      ...comment,
      createdAt: new Date().toISOString(),
    });
    
    console.log("Comment created with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error creating comment:", error);
    throw error;
  }
}

/**
 * Получить все комментарии для конкретной новости
 */
export async function getCommentsByNewsId(newsId: string): Promise<Comment[]> {
  try {
    const commentsRef = collection(db, "comments");
    const q = query(
      commentsRef,
      where("newsId", "==", newsId),
      orderBy("createdAt", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    const comments: Comment[] = [];
    
    querySnapshot.forEach((doc) => {
      comments.push({
        id: doc.id,
        ...doc.data(),
      } as Comment);
    });
    
    return comments;
  } catch (error) {
    console.error("Error getting comments by news ID:", error);
    return [];
  }
}

/**
 * Получить все комментарии
 */
export async function getAllComments(): Promise<Comment[]> {
  try {
    const commentsRef = collection(db, "comments");
    const q = query(commentsRef, orderBy("createdAt", "desc"));
    
    const querySnapshot = await getDocs(q);
    const comments: Comment[] = [];
    
    querySnapshot.forEach((doc) => {
      comments.push({
        id: doc.id,
        ...doc.data(),
      } as Comment);
    });
    
    return comments;
  } catch (error) {
    console.error("Error getting all comments:", error);
    return [];
  }
}

/**
 * Удалить комментарий
 */
export async function deleteComment(commentId: string): Promise<void> {
  try {
    const commentRef = doc(db, "comments", commentId);
    await deleteDoc(commentRef);
    console.log("Comment deleted:", commentId);
  } catch (error) {
    console.error("Error deleting comment:", error);
    throw error;
  }
}

/**
 * Удалить все комментарии для конкретной новости
 */
export async function deleteCommentsByNewsId(newsId: string): Promise<void> {
  try {
    const commentsRef = collection(db, "comments");
    const q = query(commentsRef, where("newsId", "==", newsId));
    
    const querySnapshot = await getDocs(q);
    
    const deletePromises = querySnapshot.docs.map((doc) => 
      deleteDoc(doc.ref)
    );
    
    await Promise.all(deletePromises);
    console.log(`Deleted ${querySnapshot.size} comments for news:`, newsId);
  } catch (error) {
    console.error("Error deleting comments by news ID:", error);
    throw error;
  }
}

// ============= ИЗБРАННЫЕ НОВОСТИ =============

/**
 * Добавить новость в избранное
 */
export async function addToFavorites(userId: string, newsId: string): Promise<string> {
  try {
    // Проверяем, не добавлена ли уже эта новость в избранное
    const existingFavorite = await getFavoriteByUserAndNews(userId, newsId);
    
    if (existingFavorite) {
      console.log("News already in favorites");
      return existingFavorite.id!;
    }
    
    const favoritesRef = collection(db, "favorites");
    const docRef = await addDoc(favoritesRef, {
      userId,
      newsId,
      addedAt: new Date().toISOString(),
    });
    
    console.log("Added to favorites with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding to favorites:", error);
    throw error;
  }
}

/**
 * Удалить новость из избранного
 */
export async function removeFromFavorites(userId: string, newsId: string): Promise<void> {
  try {
    const favorite = await getFavoriteByUserAndNews(userId, newsId);
    
    if (favorite && favorite.id) {
      const favoriteRef = doc(db, "favorites", favorite.id);
      await deleteDoc(favoriteRef);
      console.log("Removed from favorites");
    }
  } catch (error) {
    console.error("Error removing from favorites:", error);
    throw error;
  }
}

/**
 * Получить все избранные новости пользователя
 */
export async function getUserFavorites(userId: string): Promise<FavoriteNews[]> {
  try {
    const favoritesRef = collection(db, "favorites");
    const q = query(
      favoritesRef,
      where("userId", "==", userId),
      orderBy("addedAt", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    const favorites: FavoriteNews[] = [];
    
    querySnapshot.forEach((doc) => {
      favorites.push({
        id: doc.id,
        ...doc.data(),
      } as FavoriteNews);
    });
    
    return favorites;
  } catch (error) {
    console.error("Error getting user favorites:", error);
    return [];
  }
}

/**
 * Проверить, находится ли новость в избранном
 */
export async function isNewsFavorite(userId: string, newsId: string): Promise<boolean> {
  try {
    const favorite = await getFavoriteByUserAndNews(userId, newsId);
    return favorite !== null;
  } catch (error) {
    console.error("Error checking if news is favorite:", error);
    return false;
  }
}

/**
 * Получить конкретную запись избранного по userId и newsId
 */
async function getFavoriteByUserAndNews(
  userId: string,
  newsId: string
): Promise<FavoriteNews | null> {
  try {
    const favoritesRef = collection(db, "favorites");
    const q = query(
      favoritesRef,
      where("userId", "==", userId),
      where("newsId", "==", newsId)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const docSnap = querySnapshot.docs[0];
      return {
        id: docSnap.id,
        ...docSnap.data(),
      } as FavoriteNews;
    }
    
    return null;
  } catch (error) {
    console.error("Error getting favorite by user and news:", error);
    return null;
  }
}