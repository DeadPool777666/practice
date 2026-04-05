import { RouterProvider } from "react-router";
import { router } from "./routes";
import { AuthProvider } from "../contexts/AuthContext";
import { useEffect } from "react";
import { startAutoNewsUpdate } from "../services/newsService";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  useEffect(() => {
    // Запускаем автоматическое обновление новостей
    const cleanup = startAutoNewsUpdate();
    
    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster />
    </AuthProvider>
  );
}