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
          res.end(JSON.stringify({ error: '검색할 브랜드명이나 카테고리를 입력해 주세요.', items: [] }));
          return;
        }

        const q = rawQuery.toLowerCase().slice(0, 60);
        const PRODUCT_TYPES = new Set(['lipstick', 'lip_liner', 'foundation', 'blush', 'bronzer']);
        const endpoint = PRODUCT_TYPES.has(q)
          ? `https://makeup-api.herokuapp.com/api/v1/products.json?product_type=${encodeURIComponent(q)}`
          : `https://makeup-api.herokuapp.com/api/v1/products.json?brand=${encodeURIComponent(q)}`;

        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 11000);
          const upstream = await fetch(endpoint, {
            signal: controller.signal,
            headers: { Accept: 'application/json' },
          });
          clearTimeout(timer);

          if (!upstream.ok) {
            res.statusCode = 502;
            res.end(
              JSON.stringify({
                error: 'Makeup API 서버 응답이 지연되고 있습니다.',
                items: [],
              }),
            );
            return;
          }

          const rawList = (await upstream.json()) as Array<Record<string, unknown>>;
          const arr = Array.isArray(rawList) ? rawList : [];

          const items = arr
            .filter((p) => {
              const img = typeof p.image_link === 'string' ? p.image_link.trim() : '';
              const name = typeof p.name === 'string' ? p.name.trim() : '';
              return name.length > 2 && img.startsWith('https://d3t32hsnjxo7q6.cloudfront.net/');
            })
            .slice(0, 12)
            .map((p) => {
              const usd = Number(p.price) || 0;
              const krw = usd > 0 ? Math.round((usd * 1350) / 1000) * 1000 : 0;
              const rawColors = Array.isArray(p.product_colors)
                ? (p.product_colors as Array<Record<string, unknown>>)
                : [];
              const colors = rawColors
                .filter(
                  (c) =>
                    typeof c.hex_value === 'string' && /^#[0-9a-f]{3,6}$/i.test(c.hex_value),
                )
                .slice(0, 8)
                .map((c) => ({
                  hex: String(c.hex_value),
                  name: typeof c.colour_name === 'string' ? c.colour_name.trim() : String(c.hex_value),
                }));
              const brand =
                typeof p.brand === 'string' && p.brand.trim()
                  ? p.brand.trim().toUpperCase()
                  : 'MAKEUP';
              const name = String(p.name ?? '').trim();
              const link =
                typeof p.product_link === 'string' && p.product_link.startsWith('http')
                  ? p.product_link
                  : `https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query=${encodeURIComponent(`${brand} ${name}`)}`;
              return {
                code: `makeup-${String(p.id ?? '')}`,
                name,
                brand,
                imageUrl: String(p.image_link),
                quantity: p.product_type ? String(p.product_type).toUpperCase() : 'MAKEUP',
                priceLabel: krw > 0 ? `약 ${krw.toLocaleString('ko-KR')}원 ($${usd.toFixed(2)})` : '',
                ingredientsText:
                  typeof p.description === 'string'
                    ? p.description.replace(/\s+/g, ' ').trim().slice(0, 220)
                    : '',
                categories: Array.isArray(p.tag_list)
                  ? (p.tag_list as string[]).slice(0, 3).join(', ')
                  : '',
                colors,
                sourceUrl: link,
                storeSearchUrl: `https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query=${encodeURIComponent(`${brand} ${name}`)}`,
              };
            });

          res.statusCode = 200;
          res.end(
            JSON.stringify({
              query: rawQuery,
              total: arr.length,
              source: 'Makeup API (Official Studio CDN)',
              items,
            }),
          );
        } catch {
          res.statusCode = 504;
          res.end(
            JSON.stringify({
              error: '실시간 Makeup API 조회 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.',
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
