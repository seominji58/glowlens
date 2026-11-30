/**
 * Vercel Serverless Function: /api/naver-insight
 * NAVER Cloud Platform - NAVER API HUB 프록시
 * - mode=categories : 쇼핑인사이트 (화장품 스킨케어 / 색조메이크업 / 선케어 8주 추이)
 * - mode=product    : 검색어트렌드 (선택한 브랜드·제품의 최근 8주 한국 검색 관심도)
 *
 * 보안 원칙: Client ID / Client Secret 은 서버 환경변수(NCP_API_KEY_ID, NCP_API_KEY)에서만 읽으며
 * 브라우저 번들이나 GitHub 저장소에 절대 노출하지 않습니다.
 */

const SHOPPING_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/shopping/v1/categories';
const SEARCH_TREND_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search-trend/v1/search';

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getEightWeekRange() {
  const end = new Date();
  end.setDate(end.getDate() - 1);
  const start = new Date(end);
  start.setDate(start.getDate() - 56);
  return { startDate: formatDate(start), endDate: formatDate(end) };
}

function cleanKeyword(raw) {
  return String(raw || '')
    .replace(/[()[\]{}<>|/\\'"`~!?@#$%^&*+=_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

function buildProductKeywords(brand, name) {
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

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=7200');

  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  const keyId = process.env.NCP_API_KEY_ID;
  const keySecret = process.env.NCP_API_KEY;

  if (!keyId || !keySecret) {
    res.status(200).json({ ok: false, configured: false, source: 'fallback' });
    return;
  }

  const mode = String(req.query?.mode || 'categories');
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
        res.status(200).json({
          ok: false,
          configured: true,
          status: upstream.status,
          source: 'fallback',
        });
        return;
      }

      const data = await upstream.json();
      res.status(200).json({
        ok: true,
        configured: true,
        source: 'naver-shopping-insight',
        startDate: data.startDate,
        endDate: data.endDate,
        results: Array.isArray(data.results) ? data.results : [],
      });
      return;
    }

    if (mode === 'product') {
      const brand = cleanKeyword(req.query?.brand);
      const name = cleanKeyword(req.query?.name);
      const line = String(req.query?.line || 'skincare');

      if (!brand && !name) {
        res.status(400).json({ ok: false, error: 'Missing brand or name' });
        return;
      }

      const productKeywords = buildProductKeywords(brand, name);
      const categoryBaseline =
        line === 'makeup'
          ? { groupName: '색조 뷰티 기준', keywords: ['립틴트 추천', '블러셔 추천', '파운데이션 추천'] }
          : { groupName: '스킨케어 기준', keywords: ['수분크림 추천', '세럼 추천', '토너 추천'] };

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
        res.status(200).json({
          ok: false,
          configured: true,
          status: upstream.status,
          source: 'fallback',
        });
        return;
      }

      const data = await upstream.json();
      res.status(200).json({
        ok: true,
        configured: true,
        source: 'naver-search-trend',
        startDate: data.startDate,
        endDate: data.endDate,
        results: Array.isArray(data.results) ? data.results : [],
      });
      return;
    }

    res.status(400).json({ ok: false, error: 'Unsupported mode' });
  } catch {
    res.status(200).json({ ok: false, configured: true, source: 'fallback' });
  }
}
