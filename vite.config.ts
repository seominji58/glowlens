import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function localBeautySearchPlugin(): Plugin {
  return {
    name: 'local-beauty-search-api',
    configureServer(server) {
      server.middlewares.use('/api/beauty-search', async (req, res) => {
        const rawUrl = (req as { url?: string }).url ?? '';
        const reqUrl = new URL(rawUrl, 'http://localhost');
        const rawQuery = (reqUrl.searchParams.get('q') ?? '').trim();

        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        if (!rawQuery) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: '검색어를 입력해 주세요.', items: [] }));
          return;
        }

        const sanitizedQuery = rawQuery.slice(0, 80);
        const endpoint =
          `https://world.openbeautyfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(sanitizedQuery)}` +
          `&search_simple=1&action=process&json=1&page_size=24` +
          `&fields=code,product_name,brands,image_front_url,image_front_small_url,ingredients_text,quantity,categories`;

        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 9000);
          const upstream = await fetch(endpoint, {
            signal: controller.signal,
            headers: {
              'User-Agent': 'GlowLens/1.0 (local-dev)',
              Accept: 'application/json',
            },
          });
          clearTimeout(timer);

          if (!upstream.ok) {
            res.statusCode = 502;
            res.end(
              JSON.stringify({
                error: 'Open Beauty Facts 서버 응답이 지연되고 있습니다.',
                items: [],
              }),
            );
            return;
          }

          const data = (await upstream.json()) as {
            count?: number;
            products?: Array<Record<string, unknown>>;
          };
          const rawProducts = Array.isArray(data.products) ? data.products : [];

          const items = rawProducts
            .filter((p) => {
              const name = typeof p.product_name === 'string' ? p.product_name.trim() : '';
              const img =
                (typeof p.image_front_url === 'string' && p.image_front_url.startsWith('http')) ||
                (typeof p.image_front_small_url === 'string' &&
                  p.image_front_small_url.startsWith('http'));
              return name.length > 1 && img;
            })
            .slice(0, 12)
            .map((p) => {
              const name = String(p.product_name ?? '').trim();
              const rawBrands = typeof p.brands === 'string' ? p.brands.trim() : '';
              const brand = rawBrands ? rawBrands.split(',')[0].trim() : 'Global Beauty';
              const code = String(p.code ?? '');
              const imgUrl =
                (typeof p.image_front_url === 'string' && p.image_front_url) ||
                (typeof p.image_front_small_url === 'string' && p.image_front_small_url) ||
                '';
              return {
                code,
                name,
                brand,
                imageUrl: imgUrl,
                quantity: typeof p.quantity === 'string' ? p.quantity.trim() : '',
                ingredientsText:
                  typeof p.ingredients_text === 'string'
                    ? p.ingredients_text.trim().slice(0, 420)
                    : '',
                categories:
                  typeof p.categories === 'string'
                    ? p.categories.split(',').slice(0, 2).join(', ')
                    : '',
                sourceUrl: `https://world.openbeautyfacts.org/product/${encodeURIComponent(code)}`,
                storeSearchUrl: `https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query=${encodeURIComponent(`${brand} ${name}`)}`,
              };
            });

          res.statusCode = 200;
          res.end(
            JSON.stringify({
              query: sanitizedQuery,
              total: Number(data.count ?? items.length),
              source: 'Open Beauty Facts',
              items,
            }),
          );
        } catch {
          res.statusCode = 504;
          res.end(
            JSON.stringify({
              error: '실시간 화장품 DB 조회 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.',
              items: [],
            }),
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localBeautySearchPlugin()],
});
