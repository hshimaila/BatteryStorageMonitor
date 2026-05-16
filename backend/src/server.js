require('dotenv').config();

const http = require('http');
const express = require('express');
const cors = require('cors');                             
const { initWebSocket } = require('./websocket/broadcaster');
const { startSubscriber } = require('./mqtt/subscriber');
const { queryHistory } = require('./dynamo/query');

const app = express();
app.use(express.json());
app.use(cors({ origin: 'http://localhost:3000' }));       

app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/history', async (req, res) => {
  const { batteryId, from, to } = req.query;

  if (!batteryId || !from || !to) {
    return res.status(400).json({
      error: 'Missing required query params: batteryId, from, to'
    });
  }

  try {
    const items = await queryHistory({ batteryId, from, to });
    res.json({ count: items.length, items });
  } catch (err) {
    console.error('History query error:', err);
    res.status(500).json({ error: 'Failed to query history' });
  }
});

const server = http.createServer(app);
const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  initWebSocket(server);
  startSubscriber();
});