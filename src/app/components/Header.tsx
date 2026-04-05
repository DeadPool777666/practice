import { Link, useLocation } from "react-router";
import { Newspaper, Shield, LogIn, LogOut, User, Heart } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useAuth } from "../../contexts/AuthContext";
import { toast } from "sonner";

export function Header() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  const isFavorites = location.pathname === "/favorites";
  const { currentUser, userData, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Вы вышли из системы");
    } catch (error) {
      toast.error("Ошибка при выходе");
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition">
            <Newspaper className="w-8 h-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">NewsHub</span>
          </Link>
          
          <nav className="flex items-center gap-4">
            <Link 
              to="/" 
              className={`text-base hover:text-blue-600 transition ${
                !isAdmin && !isFavorites ? 'text-blue-600' : 'text-gray-600'
              }`}
            >
              Главная
            </Link>

            {currentUser && (
              <Link 
                to="/favorites" 
                className={`text-base hover:text-blue-600 transition flex items-center gap-1 ${
                  isFavorites ? 'text-blue-600' : 'text-gray-600'
                }`}
              >
                <Heart className="w-4 h-4" />
                Избранное
              </Link>
            )}

            {userData?.role === "admin" && (
              <Link to="/admin">
                <Button 
                  variant={isAdmin ? "default" : "outline"} 
                  size="sm"
                  className="gap-2"
                >
                  <Shield className="w-4 h-4" />
                  Админ панель
                </Button>
              </Link>
            )}

            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {getInitials(userData?.displayName || "User")}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{userData?.displayName}</p>
                      <p className="text-xs text-gray-500">{currentUser.email}</p>
                      {userData?.role === "admin" && (
                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full w-fit">
                          Администратор
                        </span>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Выйти</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <LogIn className="w-4 h-4" />
                    Войти
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="gap-2">
                    <User className="w-4 h-4" />
                    Регистрация
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}