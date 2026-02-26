const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface RSSFeed {
  url: string;
  source: string;
  category: string;
  lang: 'pt' | 'en';
}

const RSS_FEEDS: RSSFeed[] = [
  // Games
  { url: "https://www.tecmundo.com.br/rss/jogos.xml", source: "TecMundo", category: "games", lang: "pt" },
  { url: "https://www.theenemy.com.br/feed", source: "The Enemy", category: "games", lang: "pt" },
  { url: "https://www.gamespot.com/feeds/mashup/", source: "GameSpot", category: "games", lang: "en" },
  // Hardware
  { url: "https://www.tecmundo.com.br/rss/hardware.xml", source: "TecMundo", category: "hardware", lang: "pt" },
  { url: "https://www.tomshardware.com/feeds/all", source: "Tom's Hardware", category: "hardware", lang: "en" },
  { url: "https://canaltech.com.br/rss/hardware/", source: "Canaltech", category: "hardware", lang: "pt" },
  // Software
  { url: "https://www.tecmundo.com.br/rss/software.xml", source: "TecMundo", category: "software", lang: "pt" },
  { url: "https://canaltech.com.br/rss/software/", source: "Canaltech", category: "software", lang: "pt" },
  { url: "https://techcrunch.com/feed/", source: "TechCrunch", category: "software", lang: "en" },
  // Mobile
  { url: "https://9to5google.com/feed/", source: "9to5Google", category: "mobile", lang: "en" },
  { url: "https://9to5mac.com/feed/", source: "9to5Mac", category: "mobile", lang: "en" },
  { url: "https://www.androidauthority.com/feed/", source: "Android Authority", category: "mobile", lang: "en" },
  { url: "https://phandroid.com/feed/", source: "Phandroid", category: "mobile", lang: "en" },
];

function extractFromXML(xml: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?</${tag}>`, 's');
  const match = xml.match(regex);
  return match ? match[1].trim() : '';
}

function extractItems(xml: string): string[] {
  const items: string[] = [];
  const itemRegex = /<item[\s>](.*?)<\/item>/gs;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    items.push(match[1]);
  }
  if (items.length === 0) {
    const entryRegex = /<entry[\s>](.*?)<\/entry>/gs;
    while ((match = entryRegex.exec(xml)) !== null) {
      items.push(match[1]);
    }
  }
  return items;
}

function extractLink(itemXml: string): string {
  let link = extractFromXML(itemXml, 'link');
  if (link) return link;
  const atomLink = itemXml.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/);
  if (atomLink) return atomLink[1];
  return '';
}

function extractImage(itemXml: string): string {
  const media = itemXml.match(/<media:content[^>]*url=["']([^"']+)["']/);
  if (media) return media[1];
  const thumb = itemXml.match(/<media:thumbnail[^>]*url=["']([^"']+)["']/);
  if (thumb) return thumb[1];
  const enclosure = itemXml.match(/<enclosure[^>]*url=["']([^"']+)["']/);
  if (enclosure) return enclosure[1];
  const imgUrl = extractFromXML(itemXml, 'url');
  if (imgUrl && imgUrl.startsWith('http')) return imgUrl;
  const content = extractFromXML(itemXml, 'content:encoded') || extractFromXML(itemXml, 'description');
  const imgTag = content.match(/<img[^>]*src=["']([^"']+)["']/);
  if (imgTag) return imgTag[1];
  return '';
}

function extractDate(itemXml: string): string {
  const pubDate = extractFromXML(itemXml, 'pubDate');
  if (pubDate) return new Date(pubDate).toISOString();
  const updated = extractFromXML(itemXml, 'updated');
  if (updated) return new Date(updated).toISOString();
  const dcDate = extractFromXML(itemXml, 'dc:date');
  if (dcDate) return new Date(dcDate).toISOString();
  return new Date().toISOString();
}

async function translateTexts(items: { title: string; description: string }[]): Promise<{ title: string; description: string }[]> {
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  if (!LOVABLE_API_KEY || items.length === 0) return items;

  try {
    const prompt = `Traduza os seguintes títulos e descrições de notícias de tecnologia do inglês para o português brasileiro. Mantenha termos técnicos e nomes próprios como estão. Responda APENAS com um JSON array no mesmo formato.

${JSON.stringify(items.map((it, i) => ({ i, title: it.title, description: it.description })))}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-lite',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      console.error('Translation API error:', response.status);
      return items;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    // Extract JSON from response (may be wrapped in markdown code block)
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return items;

    const translated = JSON.parse(jsonMatch[0]);
    return items.map((original, idx) => {
      const t = translated.find((x: any) => x.i === idx);
      return t ? { title: t.title || original.title, description: t.description || original.description } : original;
    });
  } catch (error) {
    console.error('Translation error:', error);
    return items;
  }
}

async function fetchFeed(feed: RSSFeed): Promise<any[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(feed.url, {
      headers: { 'User-Agent': 'BARIGEEK/1.0 RSS Reader' },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      console.error(`Failed to fetch ${feed.source}: ${response.status}`);
      return [];
    }

    const xml = await response.text();
    const rawItems = extractItems(xml).slice(0, 5);

    const parsedItems = rawItems.map((itemXml) => {
      const title = extractFromXML(itemXml, 'title');
      const description = extractFromXML(itemXml, 'description') || extractFromXML(itemXml, 'summary') || '';
      const link = extractLink(itemXml);
      const imageUrl = extractImage(itemXml);
      const publishedAt = extractDate(itemXml);
      const cleanDesc = description.replace(/<[^>]*>/g, '').substring(0, 300);

      return {
        title: title.substring(0, 500),
        description: cleanDesc,
        image_url: imageUrl || null,
        source: feed.source,
        source_url: link,
        category: feed.category,
        published_at: publishedAt,
        featured: false,
        trending: false,
      };
    }).filter(item => item.title && item.source_url);

    // Translate English feeds to PT-BR
    if (feed.lang === 'en' && parsedItems.length > 0) {
      const translated = await translateTexts(parsedItems.map(it => ({ title: it.title, description: it.description })));
      for (let i = 0; i < parsedItems.length; i++) {
        parsedItems[i].title = translated[i].title;
        parsedItems[i].description = translated[i].description;
      }
    }

    return parsedItems;
  } catch (error) {
    console.error(`Error fetching ${feed.source}:`, error);
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    console.log('Starting RSS feed fetch...');

    const results = await Promise.allSettled(
      RSS_FEEDS.map(feed => fetchFeed(feed))
    );

    const allArticles = results
      .filter((r): r is PromiseFulfilledResult<any[]> => r.status === 'fulfilled')
      .flatMap(r => r.value);

    console.log(`Fetched ${allArticles.length} articles total`);

    if (allArticles.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: 'No new articles found', inserted: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const seenCategories = new Set<string>();
    for (const article of allArticles) {
      if (!seenCategories.has(article.category)) {
        article.trending = true;
        seenCategories.add(article.category);
      }
    }
    if (allArticles.length > 0) {
      allArticles[0].featured = true;
    }

    const response = await fetch(`${SUPABASE_URL}/rest/v1/news?on_conflict=source_url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        'apikey': SUPABASE_SERVICE_ROLE_KEY,
        'Prefer': 'resolution=merge-duplicates',
      },
      body: JSON.stringify(allArticles),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DB insert error:', errorText);
      return new Response(
        JSON.stringify({ success: false, error: errorText }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    await response.text();
    console.log(`Successfully upserted ${allArticles.length} articles`);

    return new Response(
      JSON.stringify({ success: true, inserted: allArticles.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in fetch-news:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
