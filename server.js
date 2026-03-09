const express = require('express');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

const HEADERS = { 'User-Agent': 'Mozilla/5.0' };

app.get('/api/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Missing query' });

  try {
    const url = `https://services.surfline.com/search/site?q=${encodeURIComponent(q)}&querySize=10&spot=true`;
    const response = await fetch(url, { headers: HEADERS });
    const data = await response.json();

    const hits = data?.[0]?.hits?.hits ?? [];
    const results = hits.map(h => ({
      name: h._source?.name,
      spotId: h._source?._id ?? h._id
    })).filter(r => r.name && r.spotId);

    res.json(results);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Search failed' });
  }
});

app.get('/api/rating', async (req, res) => {
  const { spotId } = req.query;
  if (!spotId) return res.status(400).json({ error: 'Missing spotId' });

  try {
    const url = `https://services.surfline.com/kbyg/spots/forecasts/rating?spotId=${spotId}&days=1&intervalHours=1`;
    const response = await fetch(url, { headers: HEADERS });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error('Rating error:', err);
    res.status(500).json({ error: 'Rating fetch failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Surf Alarm Clock running at http://localhost:${PORT}`);
});
