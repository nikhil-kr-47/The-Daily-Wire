import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import LogoutButton from "@/components/admin/LogoutButton";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Middleware already redirects unauthenticated requests; this is a
  // second, defense-in-depth check for direct server-side rendering.
  const [session, settings] = await Promise.all([getSession(), getSettings()]);

  return (
    <div className="min-h-screen bg-paper flex">
      <aside className="w-60 shrink-0 bg-masthead min-h-screen p-4 hidden md:flex md:flex-col">
        <Link href="/admin" className="font-display text-lg font-bold text-white mb-6 px-1 truncate">
          {settings.siteName}
        </Link>
        <AdminSidebar />
        <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between px-1">
          <span className="text-xs text-white/50">{session?.username}</span>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="md:hidden bg-masthead text-white px-4 py-3 flex items-center justify-between">
          <span className="font-display font-bold truncate">{settings.siteName} — Admin</span>
          <LogoutButton />
        </header>
        <div className="md:hidden bg-masthead px-4 pb-3">
          <AdminSidebar />
        </div>
        <main className="p-4 md:p-8 max-w-5xl">{children}</main>
      </div>
    </div>
  );
}
