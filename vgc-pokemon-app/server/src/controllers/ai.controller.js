const { GoogleGenerativeAI } = require('@google/generative-ai');

const KANTO_SAMPLE = [
  'Pikachu','Raichu','Charizard','Blastoise','Venusaur','Snorlax','Alakazam','Gengar',
  'Dragonite','Gyarados','Arcanine','Jolteon','Vaporeon','Flareon','Machamp','Nidoking'
];

/*
  ❗ Jika GEMINI_API_KEY kosong → fallback mock agar dev/test tetap jalan.
  💡 Output 1–3 rekomendasi + alasan singkat (Indonesia).
*/
async function suggest(req, res, next) {
  try {
    const members = Array.isArray(req.body.members) ? req.body.members : [];
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Mock sederhana berbasis anggota
      const pool = KANTO_SAMPLE.filter(p => !members.includes(p));
      const count = Math.max(1, Math.min(3, 4 - members.length));
      const picks = [];
      for (let i=0; i<count; i++) {
        picks.push(pool[i % pool.length] || 'Snorlax');
      }
      return res.json({ suggestions: picks.map(p => ({ pokemon: p, reason: `Sinergi baik dengan anggota saat ini; ${p} memberi coverage tambahan.` })) });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Anda adalah asisten VGC. Anggota tim saat ini: ${members.join(', ') || '(kosong)'}.
Sarankan 1-3 Pokémon dari generasi Kanto (151 pertama) dengan alasan singkat (Indonesia).
Format JSON: {"suggestions":[{"pokemon":"Nama","reason":"alasan singkat"}]}`;
    const out = await model.generateContent(prompt);
    let text = out.response.text();
    try {
      // coba parse langsung JSON
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start >= 0 && end > start) {
        text = text.slice(start, end + 1);
      }
      const parsed = JSON.parse(text);
      return res.json(parsed);
    } catch {
      // fallback minimal jika JSON gagal
      return res.json({ suggestions: [{ pokemon: 'Snorlax', reason: 'Bulky dan serbaguna untuk banyak matchup.' }] });
    }
  } catch (err) { next(err); }
}

module.exports = { suggest };
