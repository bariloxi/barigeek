import { useFeaturedNews } from "@/hooks/useNews";
import { Badge } from "@/components/ui/badge";
import { categoryLabels, getImageUrl } from "@/data/news";
import { ExternalLink } from "lucide-react";

const HeroBanner = () => {
  const { data: featured } = useFeaturedNews();
  const hero = featured?.[0];

  if (!hero) return null;

  return (
    <a
      href={hero.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block overflow-hidden rounded-lg border border-border transition-all duration-300 hover:border-primary hover:neon-glow-sm"
    >
      <div className="relative h-72 md:h-[420px]">
        <img
          src={getImageUrl(hero)}
          alt={hero.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="scanline pointer-events-none absolute inset-0" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <Badge className="mb-3 border-primary bg-primary/20 font-mono-tech text-xs text-primary backdrop-blur-sm">
            🔥 DESTAQUE — {categoryLabels[hero.category]}
          </Badge>
          <h1 className="font-orbitron text-xl font-bold leading-tight text-foreground md:text-3xl lg:text-4xl">
            {hero.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
            {hero.description}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <span className="font-mono-tech text-xs text-muted-foreground">
              via <span className="text-primary">{hero.source}</span>
            </span>
            <span className="font-mono-tech text-xs text-muted-foreground">
              {new Date(hero.published_at).toLocaleDateString("pt-BR")}
            </span>
            <ExternalLink size={14} className="text-primary" />
          </div>
        </div>
      </div>
    </a>
  );
};

export default HeroBanner;
