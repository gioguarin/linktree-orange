const express = require('express');
const cors = require('cors');
const redis = require('redis');

const app = express();
const PORT = Number(process.env.PORT) || 3003;
const HASH_KEY = 'gioguarin:clicks';
const VALID_KEY = /^[a-z0-9_-]{1,64}$/i;

const memoryStore = new Map();
let redisClient = null;
let useRedis = false;

async function initRedis() {
  if (!process.env.REDIS_URL) {
    console.log('No REDIS_URL configured; using in-memory click storage');
    return;
  }

  try {
    redisClient = redis.createClient({ url: process.env.REDIS_URL });
    redisClient.on('error', (err) => {
      console.error('Redis error, falling back to memory:', err.message);
      useRedis = false;
    });
    await redisClient.connect();
    useRedis = true;
    console.log('Connected to Redis');
  } catch (err) {
    console.warn('Redis unavailable, using in-memory storage:', err.message);
    useRedis = false;
  }
}

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
  })
);
app.use(express.json({ limit: '4kb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, storage: useRedis ? 'redis' : 'memory' });
});

app.get('/api/clicks', async (req, res) => {
  try {
    const link = typeof req.query.link === 'string' ? req.query.link : null;
    if (link && !VALID_KEY.test(link)) {
      return res.status(400).json({ error: 'Invalid link key' });
    }

    if (useRedis && redisClient) {
      if (link) {
        const raw = (await redisClient.hGet(HASH_KEY, link)) || '0';
        return res.json({ [link]: Number.parseInt(raw, 10) || 0 });
      }
      const all = await redisClient.hGetAll(HASH_KEY);
      const counts = {};
      for (const [k, v] of Object.entries(all)) {
        counts[k] = Number.parseInt(v, 10) || 0;
      }
      return res.json(counts);
    }

    if (link) {
      return res.json({ [link]: memoryStore.get(link) || 0 });
    }
    return res.json(Object.fromEntries(memoryStore.entries()));
  } catch (error) {
    console.error('Error fetching clicks:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/clicks', async (req, res) => {
  try {
    const link = typeof req.body?.link === 'string' ? req.body.link.trim() : '';
    if (!VALID_KEY.test(link)) {
      return res.status(400).json({ error: 'Valid link key required' });
    }

    if (useRedis && redisClient) {
      const nextCount = await redisClient.hIncrBy(HASH_KEY, link, 1);
      return res.json({ [link]: nextCount, message: 'Click recorded' });
    }

    const nextCount = (memoryStore.get(link) || 0) + 1;
    memoryStore.set(link, nextCount);
    return res.json({ [link]: nextCount, message: 'Click recorded' });
  } catch (error) {
    console.error('Error recording click:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

initRedis().finally(() => {
  app.listen(PORT, () => {
    console.log(`Click API listening on port ${PORT} (${useRedis ? 'redis' : 'memory'})`);
  });
});
