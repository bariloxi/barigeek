import { useTrendingNews } from "@/hooks/useNews";
import { TrendingUp, Loader2 } from "lucide-react";

const TrendingSidebar = () => {
  const { data: trending, isLoading } = useTrendingNews();

  return (
    <aside className="rounded-lg border border-border bg-card p-4">
      <h2 className="mb-4 flex items-center gap-2 font-orbitron text-sm font-bold uppercase tracking-widest text-primary">
        <TrendingUp size={16} className="animate-neon-pulse" />
        Em Alta
      </h2>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="animate-spin text-primary" size={24} />
        </div>
      ) : (
        <div className="space-y-4">
          {trending?.map((news, i) => (
            <a
              key={news.id}
              href={news.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
            >
              <span className="font-orbitron text-2xl font-black text-primary/30 transition-colors group-hover:text-primary">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h3 className="line-clamp-2 text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                  {news.title}
                </h3>
                <span className="font-mono-tech text-xs text-muted-foreground">
                  via {news.source}
                </span>
              </div>
            </a>
          ))}
          {(!trending || trending.length === 0) && (
            <p className="text-sm text-muted-foreground">Carregando notícias...</p>
          )}
        </div>
      )}
    </aside>
  );
};

export default TrendingSidebar;
