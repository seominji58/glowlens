import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const SHOPPING_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/shopping/v1/categories';
const SEARCH_TREND_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search-trend/v1/search';
const BLOG_SEARCH_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search/v1/blog';
const IMAGE_SEARCH_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search/v1/image';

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
    .slice(0, 48);
}

function stripHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatNaverPostDate(raw: unknown): string {
  const s = String(raw ?? '');
  if (s.length !== 8) return s;
  return `${s.slice(0, 4)}.${s.slice(4, 6)}.${s.slice(6, 8)}`;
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

        const authHeaders = {
          'X-NCP-APIGW-API-KEY-ID': keyId,
          'X-NCP-APIGW-API-KEY': keySecret,
        };

        try {
          if (mode === 'categories') {
            const upstream = await fetch(SHOPPING_ENDPOINT, {
              method: 'POST',
              headers: { ...authHeaders, 'Content-Type': 'application/json' },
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
              res.end(JSON.stringify({ ok: false, configured: true, status: upstream.status, source: 'fallback' }));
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
              headers: { ...authHeaders, 'Content-Type': 'application/json' },
              body: JSON.stringify({
                startDate,
                endDate,
                timeUnit: 'week',
                keywordGroups: [
                  { groupName: brand || name, keywords: productKeywords },
                  categoryBaseline,
                ],
                gender: 'f',
                ages: ['3', '4', '5', '6'],
              }),
            });

            if (!upstream.ok) {
              res.statusCode = 200;
              res.end(JSON.stringify({ ok: false, configured: true, status: upstream.status, source: 'fallback' }));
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

          if (mode === 'reviews') {
            const brand = cleanKeyword(url.searchParams.get('brand'));
            const name = cleanKeyword(url.searchParams.get('name'));
            const topic = url.searchParams.get('topic') ?? 'all';
            const shortName = name.split(' ').slice(0, 3).join(' ');
            const topicSuffix =
              topic === 'real'
                ? '내돈내산 솔직 후기'
                : topic === 'sensitive'
                  ? '민감성 피부 트러블 후기'
                  : topic === 'wear'
                    ? '발색 지속력 후기'
                    : '후기 리뷰';

            const query = `${brand} ${shortName} ${topicSuffix}`.trim();
            const upstream = await fetch(
              `${BLOG_SEARCH_ENDPOINT}?query=${encodeURIComponent(query)}&display=6&sort=sim`,
              { headers: authHeaders },
            );

            if (!upstream.ok) {
              res.statusCode = 200;
              res.end(JSON.stringify({ ok: false, configured: true, status: upstream.status, items: [] }));
              return;
            }

            const data = (await upstream.json()) as {
              items?: Array<{
                title?: string;
                description?: string;
                link?: string;
                bloggername?: string;
                postdate?: string;
              }>;
            };
            const items = (data.items ?? [])
              .map((item) => ({
                title: stripHtml(item.title),
                description: stripHtml(item.description),
                link: String(item.link ?? ''),
                bloggerName: stripHtml(item.bloggername ?? '네이버 블로거'),
                postDate: formatNaverPostDate(item.postdate),
              }))
              .filter((item) => item.title && item.link.startsWith('http'))
              .slice(0, 4);

            res.statusCode = 200;
            res.end(
              JSON.stringify({
                ok: true,
                configured: true,
                source: 'naver-blog-search',
                query,
                items,
              }),
            );
            return;
          }

          if (mode === 'discover') {
            const rawQuery = cleanKeyword(url.searchParams.get('query'));
            if (!rawQuery) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: 'Missing query' }));
              return;
            }

            const searchQuery = /화장품|크림|세럼|토너|틴트|쿠션|블러셔|선크림|립|파운데이션|앰플|패드|로션/.test(
              rawQuery,
            )
              ? rawQuery
              : `${rawQuery} 화장품`;

            const upstream = await fetch(
              `${IMAGE_SEARCH_ENDPOINT}?query=${encodeURIComponent(searchQuery)}&display=20&sort=sim`,
              { headers: authHeaders },
            );

            if (!upstream.ok) {
              res.statusCode = 200;
              res.end(JSON.stringify({ ok: false, configured: true, status: upstream.status, items: [] }));
              return;
            }

            const data = (await upstream.json()) as {
              items?: Array<{
                title?: string;
                thumbnail?: string;
                sizewidth?: string;
                sizeheight?: string;
              }>;
            };
            const seen = new Set<string>();
            const candidates: Array<{
              priority: number;
              item: {
                id: string;
                title: string;
                thumbnail: string;
                naverShoppingUrl: string;
                blogReviewUrl: string;
                reviewQuery: string;
              };
            }> = [];

            const blockedTitleRe =
              /#|더쿠|인스티즈|디시인사이드|네이트판|블로그|포스트|보고서|논문|특허|감지기|기술개발|학회|연구|뉴스|기자/;
            const blockedThumbRe =
              /theqoo|post-phinf|blogfiles|kisti\.re\.kr|koreascience|dbpia|riss\.kr/i;
            const shoppingMallThumbRe =
              /shopping\.phinf\.naver\.net|shop-phinf\.pstatic\.net|shop\d*\.phinf\.naver\.net|oliveyoung|lottedfs|halfclub|msscdn|ssgcdn|coupangcdn|lotteon|kurly/i;
            const beautyKeywordRe =
              /화장품|크림|세럼|토너|틴트|쿠션|블러셔|선크림|선스틱|립|파운데이션|앰플|패드|로션|에센스|클렌징|클렌저|마스크|미스트|파우더|프라이머|컨실러|치크|섀도우|글로스|스틱|밤|젤|오일|뷰티|코스메틱|스킨/i;

            for (const item of data.items ?? []) {
              const title = stripHtml(item.title)
                .replace(/\|.*$/, '')
                .replace(/\[[^\]]*무료배송[^\]]*\]/g, '')
                .replace(/\s+/g, ' ')
                .trim();
              const thumb = String(item.thumbnail ?? '');
              const w = Number(item.sizewidth ?? 0);
              const h = Number(item.sizeheight ?? 0);

              if (!title || title.length < 4 || !thumb.startsWith('https://')) continue;
              if (blockedTitleRe.test(title) || blockedThumbRe.test(thumb)) continue;
              if (w > 0 && h > 0 && (w < 180 || h < 180 || w / h > 2.0 || h / w > 2.0)) continue;

              const isMallThumb = shoppingMallThumbRe.test(thumb);
              const hasBeautySignal = beautyKeywordRe.test(title);
              if (!isMallThumb && !hasBeautySignal) continue;

              const key = title.toLowerCase().slice(0, 22);
              if (seen.has(key)) continue;
              seen.add(key);

              const cleanQueryForMall = title.slice(0, 42);
              candidates.push({
                priority: isMallThumb ? 0 : 1,
                item: {
                  id: `naver-${candidates.length + 1}-${encodeURIComponent(key).slice(0, 16)}`,
                  title: title.slice(0, 68),
                  thumbnail: thumb,
                  naverShoppingUrl: `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(cleanQueryForMall)}`,
                  blogReviewUrl: `https://search.naver.com/search.naver?where=blog&query=${encodeURIComponent(`${cleanQueryForMall} 후기`)}`,
                  reviewQuery: cleanQueryForMall,
                },
              });
            }

            const items = candidates
              .sort((a, b) => a.priority - b.priority)
              .slice(0, 8)
              .map((entry) => entry.item);

            res.statusCode = 200;
            res.end(
              JSON.stringify({
                ok: true,
                configured: true,
                source: 'naver-image-discover',
                query: rawQuery,
                items,
              }),
            );
            return;
          }

          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: 'Unsupported mode' }));
        } catch {
          res.statusCode = 200;
          res.end(JSON.stringify({ ok: false, configured: true, source: 'fallback', items: [] }));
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
