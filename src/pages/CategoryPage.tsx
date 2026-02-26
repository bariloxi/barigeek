import { useParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NewsCard from "@/components/NewsCard";
import TrendingSidebar from "@/components/TrendingSidebar";
import { useNewsByCategory } from "@/hooks/useNews";
import { categoryLabels, categoryIcons, type Category } from "@/data/news";
import { Loader2 } from "lucide-react";

const CategoryPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const category = slug as Category;

  const validCategories: Category[] = ["games", "hardware", "software", "mobile"];
  if (!validCategories.includes(category)) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="container mx-auto flex flex-1 items-center justify-center px-4">
          <div className="text-center">
            <h1 className="font-orbitron text-4xl font-bold text-primary neon-text">404</h1>
            <p className="mt-2 text-muted-foreground">Categoria não encontrada</p>
            <Link to="/" className="mt-4 inline-block font-mono-tech text-sm text-primary hover:underline">
              ← Voltar ao início
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const { data: news, isLoading } = useNewsByCategory(category);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link to="/" className="font-mono-tech text-xs text-muted-foreground hover:text-primary">
            ← Início
          </Link>
          <h1 className="mt-2 font-orbitron text-2xl font-bold uppercase tracking-widest text-primary md:text-3xl">
            {categoryIcons[category]} {categoryLabels[category]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Últimas notícias de {categoryLabels[category]}
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            <div className="grid gap-4 sm:grid-cols-2">
              {news?.map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
              {(!news || news.length === 0) && (
                <p className="col-span-2 text-center text-muted-foreground">
                  Nenhuma notícia encontrada nesta categoria.
                </p>
              )}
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

export default CategoryPage;
