require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
app.use(cors());

const API_KEY = process.env.OPENWEATHER_KEY;
if (!API_KEY) {
  console.error('Set OPENWEATHER_KEY in .env');
  process.exit(1);
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/weather', async (req, res) => {
  const city = req.query.city;
  const units = req.query.units || 'metric';
  if (!city) return res.status(400).json({ error: 'city query required' });

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=${encodeURIComponent(units)}&appid=${API_KEY}`;
    const apiRes = await fetch(url);
    if (!apiRes.ok) {
      const text = await apiRes.text();
      return res.status(apiRes.status).json({ error: text || 'weather api error' });
    }
    const data = await apiRes.json();
    return res.json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

// Optional: proxy by coordinates
app.get('/api/weather/coords', async (req, res) => {
  const { lat, lon } = req.query;
  const units = req.query.units || 'metric';
  if (!lat || !lon) return res.status(400).json({ error: 'lat & lon required' });

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&units=${encodeURIComponent(units)}&appid=${API_KEY}`;
    const apiRes = await fetch(url);
    if (!apiRes.ok) return res.status(apiRes.status).json({ error: 'weather api error' });
    const data = await apiRes.json();
    return res.json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
