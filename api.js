const express = require('express');
const tokenStore = require('./tokenStore');

function createAPI(port = 3000) {
  const app = express();

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/tokens/recent/:minutes', (req, res) => {
    try {
      const minutes = parseInt(req.params.minutes);

      if (isNaN(minutes) || minutes <= 0) {
        return res.status(400).json({ error: 'Invalid minutes parameter' });
      }

      const tokens = tokenStore.getRecentTokens(minutes);

      res.json({
        count: tokens.length,
        minutes: minutes,
        tokens: tokens
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/tokens/all', (req, res) => {
    try {
      const tokens = tokenStore.getAllTokens();

      res.json({
        count: tokens.length,
        tokens: tokens
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/tokens/search/:query', (req, res) => {
    try {
      const query = req.params.query;

      if (!query || query.length < 2) {
        return res.status(400).json({ error: 'Query must be at least 2 characters' });
      }

      const tokens = tokenStore.searchTokens(query);

      res.json({
        count: tokens.length,
        query: query,
        tokens: tokens
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/tokens/address/:address', (req, res) => {
    try {
      const address = req.params.address;
      const token = tokenStore.getTokenByAddress(address);

      if (!token) {
        return res.status(404).json({ error: 'Token not found' });
      }

      res.json(token);

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/stats', (req, res) => {
    try {
      const stats = tokenStore.getStats();
      res.json(stats);

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  const server = app.listen(port, () => {
    console.log(`✅ API server running on port ${port}`);
    console.log(`   GET /health - Health check`);
    console.log(`   GET /tokens/recent/:minutes - Get tokens from last X minutes`);
    console.log(`   GET /tokens/all - Get all tracked tokens`);
    console.log(`   GET /tokens/search/:query - Search tokens by name/symbol/address`);
    console.log(`   GET /tokens/address/:address - Get token by contract address`);
    console.log(`   GET /stats - Get tracking statistics`);
  });

  return server;
}

module.exports = { createAPI };
