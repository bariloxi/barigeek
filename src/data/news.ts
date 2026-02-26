import { supabase } from "@/integrations/supabase/client";

export type Category = "games" | "hardware" | "software" | "mobile";

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  source: string;
  source_url: string;
  category: Category;
  featured: boolean;
  trending: boolean;
  published_at: string;
}

export const categoryLabels: Record<Category, string> = {
  games: "Games",
  hardware: "Hardware",
  software: "Software",
  mobile: "Mobile",
};

export const categoryIcons: Record<Category, string> = {
  games: "🎮",
  hardware: "🖥️",
  software: "💻",
  mobile: "📱",
};

// Fallback placeholder image
const PLACEHOLDER = "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&h=400&fit=crop";

export function getImageUrl(news: NewsItem): string {
  return news.image_url || PLACEHOLDER;
}

export async function fetchAllNews(): Promise<NewsItem[]> {
  const { data, error } = await supabase
    .from("news")
    .select("*")
    .order("published_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Error fetching news:", error);
    return [];
  }
  return (data as NewsItem[]) || [];
}

export async function fetchNewsByCategory(category: Category): Promise<NewsItem[]> {
  const { data, error } = await supabase
    .from("news")
    .select("*")
    .eq("category", category)
    .order("published_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Error fetching news:", error);
    return [];
  }
  return (data as NewsItem[]) || [];
}

export async function fetchFeaturedNews(): Promise<NewsItem[]> {
  const { data, error } = await supabase
    .from("news")
    .select("*")
    .eq("featured", true)
    .order("published_at", { ascending: false })
    .limit(5);

  if (error) {
    console.error("Error fetching featured:", error);
    return [];
  }
  return (data as NewsItem[]) || [];
}

export async function fetchTrendingNews(): Promise<NewsItem[]> {
  const { data, error } = await supabase
    .from("news")
    .select("*")
    .eq("trending", true)
    .order("published_at", { ascending: false })
    .limit(8);

  if (error) {
    console.error("Error fetching trending:", error);
    return [];
  }
  return (data as NewsItem[]) || [];
}

// Trigger a manual news refresh
export async function triggerNewsRefresh(): Promise<boolean> {
  const { data, error } = await supabase.functions.invoke("fetch-news");
  if (error) {
    console.error("Error triggering refresh:", error);
    return false;
  }
  return data?.success ?? false;
}
