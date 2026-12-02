/**
 * Vercel Serverless Function: /api/naver-insight
 * NAVER Cloud Platform - NAVER API HUB 통합 프록시 (4종 API 연동)
 * 1) mode=categories : 쇼핑인사이트 (화장품 스킨케어 / 색조메이크업 / 선케어 8주 추이)
 * 2) mode=product    : 검색어트렌드 (선택한 브랜드·제품의 최근 8주 한국 검색 관심도)
 * 3) mode=reviews    : NAVER 블로그 검색 (제품별 실제 한국 내돈내산·민감성·발색 후기)
 * 4) mode=discover   : NAVER 이미지 검색 (한국 네이버 판매 인기 화장품 실시간 탐색)
 *
 * 보안 원칙: Client ID / Client Secret 은 서버 환경변수(NCP_API_KEY_ID, NCP_API_KEY)에서만 읽습니다.
 */

const SHOPPING_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/shopping/v1/categories';
const SEARCH_TREND_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search-trend/v1/search';
const BLOG_SEARCH_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search/v1/blog';
const IMAGE_SEARCH_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search/v1/image';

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
    .slice(0, 48);
}

function stripHtml(raw) {
  return String(raw || '')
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

function formatNaverPostDate(raw) {
  const s = String(raw || '');
  if (s.length !== 8) return s;
  return `${s.slice(0, 4)}.${s.slice(4, 6)}.${s.slice(6, 8)}`;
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
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');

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
        res.status(200).json({ ok: false, configured: true, status: upstream.status, source: 'fallback' });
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
        res.status(200).json({ ok: false, configured: true, status: upstream.status, source: 'fallback' });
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

    if (mode === 'reviews') {
      const brand = cleanKeyword(req.query?.brand);
      const name = cleanKeyword(req.query?.name);
      const topic = String(req.query?.topic || 'all');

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
      const url = `${BLOG_SEARCH_ENDPOINT}?query=${encodeURIComponent(query)}&display=6&sort=sim`;
      const upstream = await fetch(url, { headers: authHeaders });

      if (!upstream.ok) {
        res.status(200).json({ ok: false, configured: true, status: upstream.status, items: [] });
        return;
      }

      const data = await upstream.json();
      const rawItems = Array.isArray(data.items) ? data.items : [];
      const items = rawItems
        .map((item) => ({
          title: stripHtml(item.title),
          description: stripHtml(item.description),
          link: String(item.link || ''),
          bloggerName: stripHtml(item.bloggername || '네이버 블로거'),
          postDate: formatNaverPostDate(item.postdate),
        }))
        .filter((item) => item.title && item.link.startsWith('http'))
        .slice(0, 4);

      res.status(200).json({
        ok: true,
        configured: true,
        source: 'naver-blog-search',
        query,
        items,
      });
      return;
    }

    if (mode === 'discover') {
      const rawQuery = cleanKeyword(req.query?.query);
      if (!rawQuery) {
        res.status(400).json({ ok: false, error: 'Missing query' });
        return;
      }

      const searchQuery = /화장품|크림|세럼|토너|틴트|쿠션|블러셔|선크림|립|파운데이션|앰플|패드|로션/.test(
        rawQuery,
      )
        ? rawQuery
        : `${rawQuery} 화장품`;

      const url = `${IMAGE_SEARCH_ENDPOINT}?query=${encodeURIComponent(searchQuery)}&display=20&sort=sim`;
      const upstream = await fetch(url, { headers: authHeaders });

      if (!upstream.ok) {
        res.status(200).json({ ok: false, configured: true, status: upstream.status, items: [] });
        return;
      }

      const data = await upstream.json();
      const rawItems = Array.isArray(data.items) ? data.items : [];
      const seen = new Set();
      const candidates = [];

      const blockedTitleRe =
        /#|더쿠|인스티즈|디시인사이드|네이트판|블로그|포스트|보고서|논문|특허|감지기|기술개발|학회|연구|뉴스|기자/;
      const blockedThumbRe =
        /theqoo|post-phinf|blogfiles|kisti\.re\.kr|koreascience|dbpia|riss\.kr/i;
      const shoppingMallThumbRe =
        /shopping\.phinf\.naver\.net|shop-phinf\.pstatic\.net|shop\d*\.phinf\.naver\.net|oliveyoung|lottedfs|halfclub|msscdn|ssgcdn|coupangcdn|lotteon|kurly/i;
      const beautyKeywordRe =
        /화장품|크림|세럼|토너|틴트|쿠션|블러셔|선크림|선스틱|립|파운데이션|앰플|패드|로션|에센스|클렌징|클렌저|마스크|미스트|파우더|프라이머|컨실러|치크|섀도우|글로스|스틱|밤|젤|오일|뷰티|코스메틱|스킨/i;

      for (const item of rawItems) {
        const title = stripHtml(item.title)
          .replace(/\|.*$/, '')
          .replace(/\[[^\]]*무료배송[^\]]*\]/g, '')
          .replace(/\s+/g, ' ')
          .trim();
        const thumb = String(item.thumbnail || '');
        const w = Number(item.sizewidth || 0);
        const h = Number(item.sizeheight || 0);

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

      res.status(200).json({
        ok: true,
        configured: true,
        source: 'naver-image-discover',
        query: rawQuery,
        items,
      });
      return;
    }

    res.status(400).json({ ok: false, error: 'Unsupported mode' });
  } catch {
    res.status(200).json({ ok: false, configured: true, source: 'fallback', items: [] });
  }
}
