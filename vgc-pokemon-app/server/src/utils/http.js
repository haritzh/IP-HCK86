const axios = require('axios');
const instance = axios.create({
  timeout: 10000
});

// 💡 Retry ringan untuk GET
instance.interceptors.response.use(null, async (error) => {
  const cfg = error.config;
  if (!cfg || cfg.method !== 'get') throw error;
  cfg.__retryCount = cfg.__retryCount || 0;
  if (cfg.__retryCount >= 1) throw error;
  cfg.__retryCount++;
  return instance(cfg);
});

module.exports = instance;
