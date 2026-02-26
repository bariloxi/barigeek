
-- Create news table for storing fetched articles
CREATE TABLE public.news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  source TEXT NOT NULL,
  source_url TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('games', 'hardware', 'software', 'mobile')),
  featured BOOLEAN DEFAULT false,
  trending BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

-- Public read access (it's a blog, everyone can read)
CREATE POLICY "Anyone can read news" ON public.news
  FOR SELECT USING (true);

-- Create index for category filtering and ordering
CREATE INDEX idx_news_category ON public.news (category);
CREATE INDEX idx_news_published_at ON public.news (published_at DESC);
CREATE INDEX idx_news_source_url ON public.news (source_url);

-- Enable pg_cron and pg_net for scheduled fetching
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
