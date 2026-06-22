import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, MapPin, TrendingUp } from 'lucide-react';
import properties from '../../../data/properties';

const bars = [36, 52, 44, 68, 48, 58, 62, 40];
const POLL_MS = 10000;
const REQUEST_TIMEOUT_MS = 5000;
const FALLBACK_ETH_USD = 2065;

const formatUsd = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

const formatEth = (value) => `ETH ${Number(value).toFixed(3)}`;

const HomeHeroVisual = () => {
  const reduceMotion = useReducedMotion();
  const preview = properties.slice(0, 3);
  const [ethQuote, setEthQuote] = useState(null);
  const [quoteError, setQuoteError] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadEthQuote = async () => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch('/api/eth-price', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Unable to load ETH price');
        }

        const data = await response.json();

        if (!ignore) {
          setEthQuote(data);
          setQuoteError(false);
        }
      } catch (error) {
        if (!ignore) {
          setQuoteError(true);
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    loadEthQuote();
    const intervalId = window.setInterval(loadEthQuote, POLL_MS);

    return () => {
      ignore = true;
      window.clearInterval(intervalId);
    };
  }, []);

  const ethUsd = ethQuote?.price || FALLBACK_ETH_USD;
  const quoteDirection = ethQuote?.up ? 'up' : 'down';
  const quoteTimestamp = useMemo(() => {
    if (!ethQuote?.lastUpdated) return 'Syncing...';

    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(ethQuote.lastUpdated));
  }, [ethQuote?.lastUpdated]);

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      {!reduceMotion && (
        <div
          className="pointer-events-none absolute -right-8 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-brand-cyan/10 blur-3xl"
          aria-hidden
        />
      )}

      <motion.div
        className="glass-panel relative overflow-hidden rounded-2xl border border-white/10 p-5 shadow-glass sm:p-6"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={reduceMotion ? false : { opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.15 }}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-secondary">
            Market trends
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              quoteDirection === 'up'
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-400/35 bg-rose-500/10 text-rose-300'
            }`}
          >
            {quoteDirection === 'up' ? (
              <ArrowUpRight className="h-3 w-3" aria-hidden />
            ) : (
              <ArrowDownRight className="h-3 w-3" aria-hidden />
            )}
            Live ETH
          </span>
        </div>

        <div className="mb-6 flex h-28 items-end justify-between gap-1.5 rounded-lg bg-brand-bg-base/60 px-2 pb-2 pt-4">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm bg-gradient-to-t from-brand-bg-panel via-brand-cyan/20 to-brand-cyan/45"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>

        <div className="mb-5 grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-brand-bg-base/45 p-3 sm:grid-cols-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-ink-muted">ETH/USD</p>
            <p className="mt-1 text-sm font-bold tabular-nums text-white">{formatUsd(ethUsd)}</p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-ink-muted">24h change</p>
            <p className={`mt-1 text-sm font-bold tabular-nums ${ethQuote?.up ? 'text-emerald-300' : 'text-rose-300'}`}>
              {ethQuote?.change24h != null ? `${ethQuote.change24h}%` : 'Loading'}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-ink-muted">Updated</p>
            <p className="mt-1 truncate text-sm font-bold tabular-nums text-white">{quoteTimestamp}</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-medium text-brand-ink-muted">Live building prices</p>
        <div className="space-y-2.5">
          {preview.map((p, i) => (
            <motion.div
              key={p.id}
              initial={reduceMotion ? false : { opacity: 0, x: 12 }}
              animate={reduceMotion ? false : { opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.35 + i * 0.08 }}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-brand-bg-raised/55 px-3 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{p.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-brand-ink-secondary">
                  <MapPin className="h-3 w-3 shrink-0 text-brand-cyan/80" aria-hidden />
                  <span className="truncate">
                    {p.location?.city}, {p.location?.state}
                  </span>
                </p>
                <p className="mt-1 text-xs font-semibold tabular-nums text-brand-gold-light">
                  {formatEth(p.price)} / {formatUsd(p.price * ethUsd)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-300">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden />
                {p.returns ?? p.profit}%
              </div>
            </motion.div>
          ))}
        </div>

        {quoteError && (
          <p className="mt-3 text-center text-[11px] text-brand-ink-muted">
            Using cached ETH fallback while the backend price feed reconnects.
          </p>
        )}

        <div className="mt-4 text-center">
          <Link
            to="/platform"
            className="text-xs font-medium text-brand-cyan hover:text-brand-cyan-mint hover:underline"
          >
            Explore the platform
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default HomeHeroVisual;
