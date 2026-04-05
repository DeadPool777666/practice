import { Outlet } from "react-router";
import { Header } from "../components/Header";
import { Toaster } from "../components/ui/sonner";

export function Root() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Outlet />
      <Toaster />
    </div>
  );
}
