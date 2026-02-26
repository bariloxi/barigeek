import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroBanner from "@/components/HeroBanner";
import NewsCard from "@/components/NewsCard";
import TrendingSidebar from "@/components/TrendingSidebar";
import { useAllNews } from "@/hooks/useNews";
import { categoryLabels, type Category } from "@/data/news";
import { Link } from "react-router-dom";
import { Loader2, RefreshCw } from "lucide-react";
import { triggerNewsRefresh } from "@/data/news";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

const categories: Category[] = ["games", "hardware", "software", "mobile"];

const Index = () => {
  const { data: allNews, isLoading } = useAllNews();
  const [refreshing, setRefreshing] = useState(false);
  const queryClient = useQueryClient();

  // Auto-trigger a refresh on first load if no news
  useEffect(() => {
    if (!isLoading && (!allNews || allNews.length === 0)) {
      handleRefresh();
    }
  }, [isLoading, allNews]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await triggerNewsRefresh();
    // Wait a moment for DB to update, then refetch
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
      setRefreshing(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Refresh button */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-md border border-border px-3 py-1.5 font-mono-tech text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {refreshing ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RefreshCw size={14} />
            )}
            {refreshing ? "Atualizando..." : "Atualizar Notícias"}
          </button>
        </div>

        {/* Hero */}
        <section className="mb-10">
          <HeroBanner />
        </section>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            <div className="space-y-12">
              {categories.map((cat) => {
                const catNews = allNews?.filter((n) => n.category === cat).slice(0, 4) || [];
                if (catNews.length === 0) return null;
                return (
                  <section key={cat}>
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="font-orbitron text-lg font-bold uppercase tracking-widest text-primary">
                        {categoryLabels[cat]}
                      </h2>
                      <Link
                        to={`/category/${cat}`}
                        className="font-mono-tech text-xs text-muted-foreground transition-colors hover:text-primary"
                      >
                        Ver todas →
                      </Link>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {catNews.map((news) => (
                        <NewsCard key={news.id} news={news} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>

            <div className="hidden lg:block">
              <div className="sticky top-24">
                <TrendingSidebar />
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Index;
