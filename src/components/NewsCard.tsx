import { type NewsItem, categoryLabels, getImageUrl } from "@/data/news";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

interface NewsCardProps {
  news: NewsItem;
  size?: "default" | "large";
}

const NewsCard = ({ news, size = "default" }: NewsCardProps) => {
  const isLarge = size === "large";

  return (
    <a
      href={news.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 hover:border-primary hover:neon-glow-sm"
    >
      <div className={`relative overflow-hidden ${isLarge ? "h-64 md:h-80" : "h-44"}`}>
        <img
          src={getImageUrl(news)}
          alt={news.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
        <Badge className="absolute left-3 top-3 border-primary bg-primary/20 font-mono-tech text-xs text-primary backdrop-blur-sm">
          {categoryLabels[news.category]}
        </Badge>
      </div>

      <div className="p-4">
        <h3 className={`font-rajdhani font-bold leading-tight text-foreground transition-colors group-hover:text-primary ${isLarge ? "text-xl md:text-2xl" : "text-base"}`}>
          {news.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {news.description}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-mono-tech text-xs text-muted-foreground">
            via <span className="text-primary">{news.source}</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono-tech text-xs text-muted-foreground">
              {new Date(news.published_at).toLocaleDateString("pt-BR")}
            </span>
            <ExternalLink size={12} className="text-muted-foreground transition-colors group-hover:text-primary" />
          </div>
        </div>
      </div>
    </a>
  );
};

export default NewsCard;
