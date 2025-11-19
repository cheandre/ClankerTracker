const axios = require('axios');

const CLANKER_API_URL = 'https://www.clanker.world/api/tokens';
const MAX_RESULTS_PER_PAGE = 20;

class ClankerAPI {
  constructor() {
    this.lastFetchTime = null;
  }

  async fetchTokensSince(sinceTimestamp, options = {}) {
    const {
      includeMarket = false,
      includeUser = false,
      limit = MAX_RESULTS_PER_PAGE
    } = options;

    let allTokens = [];
    let cursor = undefined;
    let hasMore = true;

    console.log(`📥 Fetching tokens since ${new Date(sinceTimestamp * 1000).toISOString()}...`);

    while (hasMore) {
      try {
        const params = {
          sort: 'desc',
          limit: Math.min(limit, MAX_RESULTS_PER_PAGE),
          includeMarket: includeMarket,
          includeUser: includeUser,
          startDate: sinceTimestamp
        };

        if (cursor) {
          params.cursor = cursor;
        }

        const response = await axios.get(CLANKER_API_URL, { params });
        const { data, cursor: nextCursor, total } = response.data;

        if (!data || data.length === 0) {
          hasMore = false;
          break;
        }

        allTokens = allTokens.concat(data);
        cursor = nextCursor;

        console.log(`   Retrieved ${data.length} tokens (total so far: ${allTokens.length})`);

        if (!cursor) {
          hasMore = false;
        }

        await this.delay(100);

      } catch (error) {
        console.error('❌ Error fetching from Clanker API:', error.message);
        hasMore = false;
      }
    }

    console.log(`✅ Fetched total of ${allTokens.length} tokens\n`);
    this.lastFetchTime = Date.now();

    return allTokens;
  }

  async fetchRecentTokens(minutes, options = {}) {
    const sinceTimestamp = Math.floor((Date.now() - minutes * 60 * 1000) / 1000);
    return this.fetchTokensSince(sinceTimestamp, options);
  }

  async fetchAllTokens(options = {}) {
    let allTokens = [];
    let cursor = undefined;
    let hasMore = true;
    let pageCount = 0;

    console.log(`📥 Fetching all available tokens...`);

    while (hasMore) {
      try {
        const params = {
          sort: 'desc',
          limit: MAX_RESULTS_PER_PAGE,
          includeMarket: options.includeMarket || false,
          includeUser: options.includeUser || false
        };

        if (cursor) {
          params.cursor = cursor;
        }

        const response = await axios.get(CLANKER_API_URL, { params });
        const { data, cursor: nextCursor } = response.data;

        if (!data || data.length === 0) {
          hasMore = false;
          break;
        }

        allTokens = allTokens.concat(data);
        cursor = nextCursor;
        pageCount++;

        console.log(`   Page ${pageCount}: Retrieved ${data.length} tokens (total: ${allTokens.length})`);

        if (!cursor) {
          hasMore = false;
        }

        await this.delay(100);

      } catch (error) {
        console.error('❌ Error fetching from Clanker API:', error.message);
        hasMore = false;
      }
    }

    console.log(`✅ Fetched total of ${allTokens.length} tokens from ${pageCount} pages\n`);
    return allTokens;
  }

  async searchTokens(query, options = {}) {
    try {
      const params = {
        q: query,
        sort: 'desc',
        limit: options.limit || MAX_RESULTS_PER_PAGE,
        includeMarket: options.includeMarket || false,
        includeUser: options.includeUser || false
      };

      const response = await axios.get(CLANKER_API_URL, { params });
      return response.data.data || [];

    } catch (error) {
      console.error('❌ Error searching tokens:', error.message);
      return [];
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new ClankerAPI();
