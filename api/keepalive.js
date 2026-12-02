// 모든 Supabase 프로젝트 자동 정지 방지 (3일마다 실행)
// careWay / shotWay+farmGuide / pingWay / itNe(SUPABASE_URL) — 각 프로젝트에 실제 있는 테이블을 읽어야 함
const TARGETS = [
  {
    name: 'careWay',
    url: 'https://dnnidnqwkjmbssxixpjg.supabase.co',
    key: process.env.SUPABASE_KEY_CAREWAY,
    table: 'care_resources',
  },
  {
    name: 'shotWay/farmGuide',
    url: 'https://desxkxfhoyoslnmjrtoj.supabase.co',
    key: process.env.SUPABASE_KEY_SHOTWAY,
    table: 'crops',
  },
  {
    name: 'pingWay',
    url: 'https://xxkqyoduesuzvhuqxvnl.supabase.co',
    key: process.env.SUPABASE_KEY_PINGWAY,
    table: 'gmail_sync_state',
  },
  {
    name: 'itNe(shared)',
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_ANON_KEY,
    table: 'itne_material_index',
  },
];

async function ping(target) {
  if (!target.url || !target.key) return { name: target.name, ok: false, error: 'Not configured' };
  try {
    const r = await fetch(
      `${target.url}/rest/v1/${target.table}?select=*&limit=1`,
      { headers: { apikey: target.key, Authorization: `Bearer ${target.key}` } }
    );
    // 200이어야 실제 DB 조회가 일어난 것 — 404(없는 테이블)는 DB를 안 건드려 Supabase가 '안 쓰는 프로젝트'로 보고 멈춤
    // (2026-12-02 farmGuide 일시정지 원인: *_keepalive 테이블이 없어 404만 받고 있었음)
    return { name: target.name, ok: r.status === 200, status: r.status };
  } catch (e) {
    return { name: target.name, ok: false, error: e.message };
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const results = await Promise.all(TARGETS.map(ping));
  const allOk = results.every(r => r.ok);
  return res.status(allOk ? 200 : 207).json({ results, ts: new Date().toISOString() });
}
