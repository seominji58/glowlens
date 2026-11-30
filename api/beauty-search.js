export default async function handler(req, res) {
  const rawQuery = typeof req.query?.q === 'string' ? req.query.q.trim() : '';

  if (!rawQuery) {
    res.status(400).json({ error: '검색어를 입력해 주세요.', items: [] });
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
        'User-Agent': 'GlowLens/1.0 (https://glowlens-phi.vercel.app)',
        Accept: 'application/json',
      },
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      res.status(502).json({
        error: 'Open Beauty Facts 서버 응답이 지연되고 있습니다.',
        items: [],
      });
      return;
    }

    const data = await upstream.json();
    const rawProducts = Array.isArray(data?.products) ? data.products : [];

    const items = rawProducts
      .filter((p) => {
        const hasName = typeof p?.product_name === 'string' && p.product_name.trim().length > 1;
        const hasImage =
          (typeof p?.image_front_url === 'string' && p.image_front_url.startsWith('http')) ||
          (typeof p?.image_front_small_url === 'string' && p.image_front_small_url.startsWith('http'));
        return hasName && hasImage;
      })
      .slice(0, 12)
      .map((p) => {
        const name = p.product_name.trim();
        const brand =
          typeof p.brands === 'string' && p.brands.trim().length > 0
            ? p.brands.split(',')[0].trim()
            : 'Global Beauty';
        const code = String(p.code ?? '');
        return {
          code,
          name,
          brand,
          imageUrl: p.image_front_url || p.image_front_small_url,
          quantity: typeof p.quantity === 'string' ? p.quantity.trim() : '',
          ingredientsText:
            typeof p.ingredients_text === 'string' ? p.ingredients_text.trim().slice(0, 420) : '',
          categories: typeof p.categories === 'string' ? p.categories.split(',').slice(0, 2).join(', ') : '',
          sourceUrl: `https://world.openbeautyfacts.org/product/${encodeURIComponent(code)}`,
          storeSearchUrl: `https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query=${encodeURIComponent(`${brand} ${name}`)}`,
        };
      });

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json({
      query: sanitizedQuery,
      total: Number(data?.count ?? items.length),
      source: 'Open Beauty Facts',
      items,
    });
  } catch {
    res.status(504).json({
      error: '실시간 화장품 DB 조회 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.',
      items: [],
    });
  }
}
