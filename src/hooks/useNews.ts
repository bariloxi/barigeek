import { useQuery } from "@tanstack/react-query";
import { fetchAllNews, fetchNewsByCategory, fetchFeaturedNews, fetchTrendingNews, type Category } from "@/data/news";

export function useAllNews() {
  return useQuery({
    queryKey: ["news"],
    queryFn: fetchAllNews,
    refetchInterval: 5 * 60 * 1000, // refetch every 5 min
  });
}

export function useNewsByCategory(category: Category) {
  return useQuery({
    queryKey: ["news", category],
    queryFn: () => fetchNewsByCategory(category),
    refetchInterval: 5 * 60 * 1000,
  });
}

export function useFeaturedNews() {
  return useQuery({
    queryKey: ["news", "featured"],
    queryFn: fetchFeaturedNews,
    refetchInterval: 5 * 60 * 1000,
  });
}

export function useTrendingNews() {
  return useQuery({
    queryKey: ["news", "trending"],
    queryFn: fetchTrendingNews,
    refetchInterval: 5 * 60 * 1000,
  });
}
