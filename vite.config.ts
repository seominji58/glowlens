import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const SHOPPING_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/shopping/v1/categories';
const SEARCH_TREND_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search-trend/v1/search';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getEightWeekRange(): { startDate: string; endDate: string } {
  const end = new Date();
  end.setDate(end.getDate() - 1);
  const start = new Date(end);
  start.setDate(start.getDate() - 56);
  return { startDate: formatDate(start), endDate: formatDate(end) };
}

function cleanKeyword(raw: string | null): string {
  return String(raw ?? '')
    .replace(/[()[\]{}<>|/\\'"`~!?@#$%^&*+=_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

function buildProductKeywords(brand: string, name: string): string[] {
  const safeBrand = cleanKeyword(brand);
  const safeName = cleanKeyword(name);
  const shortTokens = safeName.split(' ').slice(0, 2).join(' ');
  const list = [
    safeBrand,
    shortTokens ? `${safeBrand} ${shortTokens}`.trim() : '',
    safeName,
  ].filter((item) => item.length >= 2);
  return Array.from(new Set(list)).slice(0, 5);
}

function naverInsightDevPlugin(keyId: string, keySecret: string): Plugin {
  return {
    name: 'glowlens-naver-insight-dev',
    configureServer(server) {
      server.middlewares.use('/api/naver-insight', async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        if (!keyId || !keySecret) {
          res.statusCode = 200;
          res.end(JSON.stringify({ ok: false, configured: false, source: 'fallback' }));
          return;
        }

        const reqUrl = (req as { url?: string }).url ?? '';
        const url = new URL(reqUrl, 'http://127.0.0.1');
        const mode = url.searchParams.get('mode') ?? 'categories';
        const { startDate, endDate } = getEightWeekRange();

        const headers = {
          'X-NCP-APIGW-API-KEY-ID': keyId,
          'X-NCP-APIGW-API-KEY': keySecret,
          'Content-Type': 'application/json',
        };

        try {
          if (mode === 'categories') {
            const upstream = await fetch(SHOPPING_ENDPOINT, {
              method: 'POST',
              headers,
              body: JSON.stringify({
                startDate,
                endDate,
                timeUnit: 'week',
                category: [
                  { name: '스킨케어', param: ['50000190'] },
                  { name: '색조메이크업', param: ['50000195'] },
                  { name: '선케어', param: ['50000191'] },
                ],
                gender: 'f',
                ages: ['20', '30'],
              }),
            });

            if (!upstream.ok) {
              res.statusCode = 200;
              res.end(
                JSON.stringify({
                  ok: false,
                  configured: true,
                  status: upstream.status,
                  source: 'fallback',
                }),
              );
              return;
            }

            const data = (await upstream.json()) as {
              startDate?: string;
              endDate?: string;
              results?: unknown[];
            };
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                ok: true,
                configured: true,
                source: 'naver-shopping-insight',
                startDate: data.startDate,
                endDate: data.endDate,
                results: Array.isArray(data.results) ? data.results : [],
              }),
            );
            return;
          }

          if (mode === 'product') {
            const brand = cleanKeyword(url.searchParams.get('brand'));
            const name = cleanKeyword(url.searchParams.get('name'));
            const line = url.searchParams.get('line') ?? 'skincare';

            const productKeywords = buildProductKeywords(brand, name);
            const categoryBaseline =
              line === 'makeup'
                ? {
                    groupName: '색조 뷰티 기준',
                    keywords: ['립틴트 추천', '블러셔 추천', '파운데이션 추천'],
                  }
                : {
                    groupName: '스킨케어 기준',
                    keywords: ['수분크림 추천', '세럼 추천', '토너 추천'],
                  };

            const upstream = await fetch(SEARCH_TREND_ENDPOINT, {
              method: 'POST',
              headers,
              body: JSON.stringify({
                startDate,
                endDate,
                timeUnit: 'week',
                keywordGroups: [
                  {
                    groupName: brand || name,
                    keywords: productKeywords,
                  },
                  categoryBaseline,
                ],
                gender: 'f',
                ages: ['3', '4', '5', '6'],
              }),
            });

            if (!upstream.ok) {
              res.statusCode = 200;
              res.end(
                JSON.stringify({
                  ok: false,
                  configured: true,
                  status: upstream.status,
                  source: 'fallback',
                }),
              );
              return;
            }

            const data = (await upstream.json()) as {
              startDate?: string;
              endDate?: string;
              results?: unknown[];
            };
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                ok: true,
                configured: true,
                source: 'naver-search-trend',
                startDate: data.startDate,
                endDate: data.endDate,
                results: Array.isArray(data.results) ? data.results : [],
              }),
            );
            return;
          }

          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: 'Unsupported mode' }));
        } catch {
          res.statusCode = 200;
          res.end(JSON.stringify({ ok: false, configured: true, source: 'fallback' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(),
      naverInsightDevPlugin(env.NCP_API_KEY_ID ?? '', env.NCP_API_KEY ?? ''),
    ],
  };
});
