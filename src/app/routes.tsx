import { createBrowserRouter } from "react-router";
import { Root } from "./pages/Root";
import { Home } from "./pages/Home";
import { NewsDetail } from "./pages/NewsDetail";
import { Admin } from "./pages/Admin";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Favorites } from "./pages/Favorites";
import { NotFound } from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "news/:id", Component: NewsDetail },
      { path: "admin", Component: Admin },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "favorites", Component: Favorites },
      { path: "*", Component: NotFound },
    ],
  },
]);