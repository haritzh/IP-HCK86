const NodeCache = require('node-cache');
const ttl = Number(process.env.CACHE_TTL_SECONDS || 3600);
const cache = new NodeCache({ stdTTL: ttl });
module.exports = cache;
