// =============================================================
// ALONE PATEL API CLONE - SINGLE FILE PROXY
// =============================================================
// 👤 Owner: @FizzaGirl
// 🔗 Original: api-src.alonepatel.workers.dev
// =============================================================

const ORIGINAL_BASE = 'https://api-src.alonepatel.workers.dev/api';
const ORIGINAL_KEY = 'ALONE_PATEL-21A966A862D65B4A';

// ---------- CLEAN FUNCTIONS ----------
function cleanText(text) {
  const lines = text.split('\n');
  const blocked = [
    /ALONE_PATEL/i,
    /DM NOW/i,
    /t\.me\/\+/,
    /channel/i,
    /powered by/i,
    /api-src\.alonepatel\.workers\.dev/i,
    /@ALONE_PATEL/i,
    /ALONE PATEL API/i,
    /✈️ 𝗗𝗠 𝗡𝗢𝗪/i,
    /New Channel Join Karo/i,
    /Kisi ko api exchange karni hai/i
  ];
  const cleaned = lines.filter(line => {
    if (line.trim() === '') return false;
    for (const pattern of blocked) {
      if (pattern.test(line)) return false;
    }
    return true;
  });
  return cleaned.join('\n').trim() || 'No data found.';
}

function cleanObject(obj) {
  if (Array.isArray(obj)) {
    return obj.map(item => cleanObject(item));
  }
  if (obj && typeof obj === 'object') {
    const newObj = {};
    const blocked = [
      'username','user','name','fullname','displayname','handle',
      'channel','channelname','social','socialmedia','author',
      'creator','owner','admin','moderator','branding','promo',
      'promotional','sponsor','instagram','twitter','facebook',
      'youtube','tiktok','profile','avatar','picture','photo',
      'contact','email','phone','mobile','credits','credit',
      'attribution','source','copyright','license','terms','policy',
      'api_name','api_info','rack','yeuiin','kihoerack',
      'developer','dev','bittu','ayush','invalidayushh',
      'alonepatel','alone_patel','ALONE_PATEL'
    ];
    for (const [key, value] of Object.entries(obj)) {
      const lower = key.toLowerCase();
      if (blocked.some(b => lower.includes(b))) continue;
      newObj[key] = cleanObject(value);
    }
    return newObj;
  }
  return obj;
}

// ---------- MAIN HANDLER ----------
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Forward all query params with fixed key
  const params = new URLSearchParams({
    key: ORIGINAL_KEY,
    ...req.query
  });

  const originalUrl = `${ORIGINAL_BASE}?${params.toString()}`;

  try {
    const response = await fetch(originalUrl);
    const contentType = response.headers.get('content-type') || '';

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Upstream error: ${response.status}`,
        owner: '@FizzaGirl'
      });
    }

    // ---- JSON RESPONSE ----
    if (contentType.includes('application/json')) {
      const data = await response.json();
      const cleaned = cleanObject(data);
      cleaned.owner = '@FizzaGirl';
      return res.status(200).json(cleaned);
    }

    // ---- TEXT RESPONSE ----
    const text = await response.text();
    const cleanedText = cleanText(text);
    const finalText = cleanedText + '\n\n@FizzaGirl';
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(200).send(finalText);

  } catch (err) {
    return res.status(500).json({
      error: 'Internal server error: ' + err.message,
      owner: '@FizzaGirl'
    });
  }
}
