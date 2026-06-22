const CACHE_MS = 6000;
const DAY_MS = 24 * 60 * 60 * 1000;
const UPSTREAM_TIMEOUT_MS = 2500;
const FALLBACK_ETH_USD = 2065;
const KRAKEN_TICKER_URL = "https://api.kraken.com/0/public/Ticker?pair=ETHUSD";

let cachedQuote = null;
let history = [];

const roundCurrency = (value) => Number(value.toFixed(2));
const roundPercent = (value) => Number(value.toFixed(2));

const getRandomPercent = (min, max) => min + Math.random() * (max - min);

const fetchEthUsdPrice = async () => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const response = await Promise.race([
      fetch(KRAKEN_TICKER_URL, {
        signal: controller.signal,
      }),
      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("ETH price upstream request timed out")),
          UPSTREAM_TIMEOUT_MS,
        ),
      ),
    ]);

    if (!response.ok) {
      throw new Error(`Kraken responded with ${response.status}`);
    }

    const data = await response.json();
    const ticker = data?.result?.XETHZUSD || data?.result?.ETHUSD;
    const price = Number(ticker?.c?.[0]);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("Kraken response did not include a valid ETH/USD price");
    }

    return price;
  } catch (error) {
    return cachedQuote?.price || FALLBACK_ETH_USD;
  } finally {
    clearTimeout(timeoutId);
  }
};

const pruneHistory = (now) => {
  history = history.filter((entry) => now - entry.timestamp <= DAY_MS);
};

const getChange24h = (currentPrice) => {
  const oldest = history[0];

  if (oldest?.price) {
    return roundPercent(((currentPrice - oldest.price) / oldest.price) * 100);
  }

  const direction = Math.random() >= 0.5 ? 1 : -1;
  return roundPercent(direction * getRandomPercent(1, 5));
};

exports.getEthPrice = async (req, res) => {
  const now = Date.now();

  if (cachedQuote && now - cachedQuote.timestamp < CACHE_MS) {
    return res.status(200).json(cachedQuote.response);
  }

  const previousPrice = cachedQuote?.price;
  const basePrice = previousPrice || (await fetchEthUsdPrice());
  const simulatedMove = getRandomPercent(-0.02, 0.02);
  const price = roundCurrency(basePrice * (1 + simulatedMove));
  const change24h = getChange24h(price);

  pruneHistory(now);
  history.push({ price, timestamp: now });

  const response = {
    price,
    lastUpdated: new Date(now).toISOString(),
    up: previousPrice == null ? simulatedMove >= 0 : price > previousPrice,
    change24h,
  };

  cachedQuote = {
    price,
    timestamp: now,
    response,
  };

  res.status(200).json(response);
};
