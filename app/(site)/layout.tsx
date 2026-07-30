import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BreakingTicker from "@/components/BreakingTicker";
import LanguageProvider from "@/components/LanguageProvider";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings, hasBreaking] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    getSettings(),
    // BreakingTicker renders nothing when there's no breaking article - the
    // spacer below needs to know that too, so it can reserve exactly the
    // header's height (not the header+ticker height) in that case.
    db.article.count({ where: { published: true, isBreaking: true } }).then((n) => n > 0),
  ]);

  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col">
        <div className="fixed top-0 inset-x-0 z-40">
          <Header categories={categories} siteName={settings.siteName} />
          <BreakingTicker />
        </div>
        {/* Spacer reserving the fixed bar's height (h-16 header, +h-10 ticker
            when present) so page content doesn't start underneath it. */}
        <div className={hasBreaking ? "h-[104px]" : "h-16"} />
        <div className="max-w-content mx-auto px-4 flex-1 w-full">{children}</div>
        <Footer categories={categories} siteName={settings.siteName} footerNote={settings.footerNote} />
      </div>
    </LanguageProvider>
  );
}
