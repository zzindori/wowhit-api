// 12/18 찐도리: 선불 크레딧은 menuWay만 쓰게 — 허용 목록(GEMINI_ALLOW_APPS, 쉼표, '*' = 전부) 밖의 앱은 우리 키를 안 줌
const DEFAULT_ALLOW = 'MENUWAYANDROID,MENUWAYIOS,MENUWAYALL';
function allowedApp(appId) {
  const allow = (process.env.GEMINI_ALLOW_APPS || DEFAULT_ALLOW).split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  return allow.includes('*') || allow.includes(appId);
}

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secret = req.headers['x-proxy-secret'];
  if (!secret || secret !== process.env.PROXY_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const appId = (req.headers['x-app-id'] || '').toUpperCase();
  if (!allowedApp(appId)) {
    return res.status(403).json({ error: 'APP_PAUSED', message: '이 앱의 AI 기능은 잠시 멈춰 있어요' });
  }
  const apiKey = process.env[`GEMINI_API_KEY_${appId}`] || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(400).json({ error: `No API key for app: ${appId}` });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash';

  return res.status(200).json({ apiKey, model });
}
