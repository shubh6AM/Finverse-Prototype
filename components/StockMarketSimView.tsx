'use client';

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
} from 'recharts';
import { Search, Star, TrendingUp, TrendingDown, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { SIMULATED_MARKET_ASSETS, STOCK_MARKET_MISSIONS } from '@/lib/simulations-data';
import { formatINR } from '@/lib/finance-math';
import { useFinverse } from './FinverseProvider';

interface Holding {
  symbol: string;
  quantity: number;
  avgPrice: number;
  stopLossPrice?: number;
  targetPrice?: number;
}

interface TradeOrder {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT';
  quantity: number;
  price: number;
  feesPaid: number;
  status: 'EXECUTED' | 'OPEN_LIMIT' | 'SL_TRIGGERED' | 'TARGET_TRIGGERED';
  sessionLabel: string;
}

const CHART_COLORS = ['#1d4ed8', '#059669', '#d97706', '#475569', '#0284c7', '#7c3aed'];

function computeBrokerageAndTaxes(grossValue: number) {
  const brokerage = Math.min(20, grossValue * 0.0003);
  const stt = grossValue * 0.001;
  const exchangeSebi = grossValue * 0.000035;
  const gstOnBrokerage = brokerage * 0.18;
  const totalFees = Number((brokerage + stt + exchangeSebi + gstOnBrokerage).toFixed(2));
  return { brokerage, stt, exchangeSebi, gstOnBrokerage, totalFees };
}

export default function StockMarketSimView() {
  const { awardXP, saveSimulationSnapshot, showToast } = useFinverse();
  const [cashBalance, setCashBalance] = useState(1000000);
  const [realizedPnL, setRealizedPnL] = useState(0);
  const [totalFeesPaid, setTotalFeesPaid] = useState(0);
  const [sessionCount, setSessionCount] = useState(1);
  const [priceMap, setPriceMap] = useState<Record<string, number>>(() => {
    const m: Record<string, number> = {};
    SIMULATED_MARKET_ASSETS.forEach((a) => {
      m[a.symbol] = a.price;
    });
    return m;
  });
  const [holdings, setHoldings] = useState<Record<string, Holding>>({});
  const [orders, setOrders] = useState<TradeOrder[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>(['BHARATMOT', 'IND50ETF', 'GOI2034BOND']);
  const [searchTerm, setSearchTerm] = useState('');
  const [assetFilter, setAssetFilter] = useState<'All' | 'Equity' | 'ETF' | 'Mutual Fund' | 'Bond'>('All');
  const [selectedSymbol, setSelectedSymbol] = useState('BHARATMOT');
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [quantity, setQuantity] = useState(25);
  const [limitPrice, setLimitPrice] = useState<number>(SIMULATED_MARKET_ASSETS[0].price);
  const [stopLossInput, setStopLossInput] = useState<string>('');
  const [targetPriceInput, setTargetPriceInput] = useState<string>('');
  const [downturnTested, setDownturnTested] = useState(false);

  const selectedAsset = SIMULATED_MARKET_ASSETS.find((a) => a.symbol === selectedSymbol) || SIMULATED_MARKET_ASSETS[0];
  const livePrice = priceMap[selectedAsset.symbol] ?? selectedAsset.price;

  // Deterministic Simulated Order Book Depth (3 Bid / 3 Ask levels)
  const spreadBps = selectedAsset.marketCapClass === 'Large Cap' ? 0.0005 : 0.0012;
  const orderBookDepth = [1, 2, 3].map((lvl) => ({
    level: lvl,
    bidPrice: Number((livePrice * (1 - spreadBps * lvl)).toFixed(2)),
    bidQty: Math.round((450 / lvl) * (1 + selectedAsset.beta * 0.2)),
    askPrice: Number((livePrice * (1 + spreadBps * lvl)).toFixed(2)),
    askQty: Math.round((420 / lvl) * (1 + selectedAsset.beta * 0.2)),
  }));

  const estExecPrice = orderType === 'MARKET'
    ? (orderSide === 'BUY' ? orderBookDepth[0].askPrice : orderBookDepth[0].bidPrice)
    : limitPrice;
  const estGrossValue = estExecPrice * quantity;
  const feeBreakdown = computeBrokerageAndTaxes(estGrossValue);

  const filteredAssets = SIMULATED_MARKET_ASSETS.filter((a) => {
    const matchesClass = assetFilter === 'All' || a.assetClass === assetFilter;
    const matchesQuery =
      a.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.sector.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesClass && matchesQuery;
  });

  const holdingsList = Object.values(holdings).filter((h) => h.quantity > 0);

  const portfolioStats = useMemo(() => {
    let holdingsMarketValue = 0;
    let totalCostBasis = 0;
    let weightedBetaSum = 0;

    holdingsList.forEach((h) => {
      const asset = SIMULATED_MARKET_ASSETS.find((a) => a.symbol === h.symbol);
      const px = priceMap[h.symbol] ?? asset?.price ?? h.avgPrice;
      const val = h.quantity * px;
      holdingsMarketValue += val;
      totalCostBasis += h.quantity * h.avgPrice;
      weightedBetaSum += val * (asset?.beta ?? 1);
    });

    const totalPortfolioValue = cashBalance + holdingsMarketValue;
    const unrealizedPnL = holdingsMarketValue - totalCostBasis;
    const portfolioBeta = holdingsMarketValue > 0 ? weightedBetaSum / holdingsMarketValue : 0;

    return {
      holdingsMarketValue,
      totalPortfolioValue,
      unrealizedPnL,
      portfolioBeta,
    };
  }, [holdingsList, priceMap, cashBalance]);

  const executeOrder = async () => {
    if (quantity <= 0) return;
    const execPrice = estExecPrice;
    const orderVal = execPrice * quantity;
    const fees = computeBrokerageAndTaxes(orderVal).totalFees;
    const slVal = stopLossInput ? Number(stopLossInput) : undefined;
    const tpVal = targetPriceInput ? Number(targetPriceInput) : undefined;

    if (orderType === 'LIMIT' && ((orderSide === 'BUY' && limitPrice < livePrice) || (orderSide === 'SELL' && limitPrice > livePrice))) {
      const pending: TradeOrder = {
        id: `ord-${orders.length + 1}`,
        symbol: selectedAsset.symbol,
        side: orderSide,
        orderType: 'LIMIT',
        quantity,
        price: limitPrice,
        feesPaid: fees,
        status: 'OPEN_LIMIT',
        sessionLabel: `Session #${sessionCount}`,
      };
      setOrders((prev) => [pending, ...prev]);
      showToast(`Limit ${orderSide} order queued at ${formatINR(limitPrice, 2)}`);
      return;
    }

    if (orderSide === 'BUY') {
      const totalDebit = orderVal + fees;
      if (totalDebit > cashBalance) {
        showToast('Insufficient virtual cash balance (including brokerage & STT)');
        return;
      }
      const nextCash = cashBalance - totalDebit;
      const existing = holdings[selectedAsset.symbol];
      const newQty = (existing?.quantity || 0) + quantity;
      const newAvg =
        ((existing?.quantity || 0) * (existing?.avgPrice || 0) + totalDebit) / newQty;

      setCashBalance(nextCash);
      setTotalFeesPaid((f) => f + fees);
      setHoldings((prev) => ({
        ...prev,
        [selectedAsset.symbol]: {
          symbol: selectedAsset.symbol,
          quantity: newQty,
          avgPrice: newAvg,
          stopLossPrice: slVal && slVal > 0 ? slVal : existing?.stopLossPrice,
          targetPrice: tpVal && tpVal > 0 ? tpVal : existing?.targetPrice,
        },
      }));
      setOrders((prev) => [
        {
          id: `ord-${orders.length + 1}`,
          symbol: selectedAsset.symbol,
          side: 'BUY',
          orderType,
          quantity,
          price: execPrice,
          feesPaid: fees,
          status: 'EXECUTED',
          sessionLabel: `Session #${sessionCount}`,
        },
        ...prev,
      ]);
      await awardXP(20);
      await saveSimulationSnapshot(
        'stock_market',
        nextCash,
        nextCash + portfolioStats.holdingsMarketValue + orderVal,
        orders.length + 1,
        { holdingsCount: Object.keys(holdings).length + 1 }
      );
      showToast(`Bought ${quantity} ${selectedAsset.symbol} @ ${formatINR(execPrice, 2)} (Fees ₹${fees.toFixed(2)})`);
    } else {
      const existing = holdings[selectedAsset.symbol];
      if (!existing || existing.quantity < quantity) {
        showToast('Insufficient shares held to sell');
        return;
      }
      const netProceeds = orderVal - fees;
      const pnl = netProceeds - existing.avgPrice * quantity;
      const nextCash = cashBalance + netProceeds;
      const remQty = existing.quantity - quantity;
      setCashBalance(nextCash);
      setRealizedPnL((p) => p + pnl);
      setTotalFeesPaid((f) => f + fees);
      setHoldings((prev) => ({
        ...prev,
        [selectedAsset.symbol]: { ...existing, quantity: remQty },
      }));
      setOrders((prev) => [
        {
          id: `ord-${orders.length + 1}`,
          symbol: selectedAsset.symbol,
          side: 'SELL',
          orderType,
          quantity,
          price: execPrice,
          feesPaid: fees,
          status: 'EXECUTED',
          sessionLabel: `Session #${sessionCount}`,
        },
        ...prev,
      ]);
      await saveSimulationSnapshot(
        'stock_market',
        nextCash,
        nextCash + portfolioStats.holdingsMarketValue - orderVal,
        orders.length + 1,
        { realizedPnL: realizedPnL + pnl }
      );
      showToast(`Sold ${quantity} ${selectedAsset.symbol} (Net Realized P&L: ${formatINR(pnl, 0)})`);
    }
  };

  const simulateMarketDay = (shockPct = 0) => {
    const nextSession = sessionCount + 1;
    setSessionCount(nextSession);

    const updatedPrices: Record<string, number> = {};
    SIMULATED_MARKET_ASSETS.forEach((asset) => {
      const cur = priceMap[asset.symbol] ?? asset.price;
      const drift = shockPct !== 0 ? shockPct * asset.beta : (Math.random() - 0.48) * (asset.annualVolatilityPct / 8);
      updatedPrices[asset.symbol] = Math.max(10, Number((cur * (1 + drift / 100)).toFixed(2)));
    });
    setPriceMap(updatedPrices);

    // Evaluate Stop-Loss / Target triggers & open Limit orders
    let cashDelta = 0;
    let pnlDelta = 0;
    let feeDelta = 0;
    const triggeredOrders: TradeOrder[] = [];
    const nextHoldings = { ...holdings };

    Object.values(nextHoldings).forEach((h) => {
      if (h.quantity <= 0) return;
      const newPx = updatedPrices[h.symbol] ?? h.avgPrice;
      const hitSL = h.stopLossPrice && newPx <= h.stopLossPrice;
      const hitTP = h.targetPrice && newPx >= h.targetPrice;
      if (hitSL || hitTP) {
        const gross = newPx * h.quantity;
        const f = computeBrokerageAndTaxes(gross).totalFees;
        const proceeds = gross - f;
        cashDelta += proceeds;
        pnlDelta += proceeds - h.avgPrice * h.quantity;
        feeDelta += f;
        triggeredOrders.push({
          id: `ord-auto-${orders.length + triggeredOrders.length + 1}`,
          symbol: h.symbol,
          side: 'SELL',
          orderType: 'LIMIT',
          quantity: h.quantity,
          price: newPx,
          feesPaid: f,
          status: hitSL ? 'SL_TRIGGERED' : 'TARGET_TRIGGERED',
          sessionLabel: `Session #${nextSession}`,
        });
        nextHoldings[h.symbol] = { ...h, quantity: 0, stopLossPrice: undefined, targetPrice: undefined };
      }
    });

    if (triggeredOrders.length > 0) {
      setHoldings(nextHoldings);
      setCashBalance((c) => c + cashDelta);
      setRealizedPnL((p) => p + pnlDelta);
      setTotalFeesPaid((f) => f + feeDelta);
      setOrders((prev) => [...triggeredOrders, ...prev]);
      showToast(`${triggeredOrders.length} Stop-Loss / Target bracket(s) triggered on Session #${nextSession}`);
    } else {
      showToast(shockPct < 0 ? 'Simulated -8% market downturn applied' : `Simulated Session #${nextSession}`);
    }

    if (shockPct < 0) setDownturnTested(true);
  };

  const cancelLimitOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
    showToast('Open limit order cancelled');
  };

  const missionCompletion: Record<string, boolean> = {
    m1: orders.some((o) => o.side === 'BUY' && o.status === 'EXECUTED'),
    m2:
      holdingsList.some((h) => SIMULATED_MARKET_ASSETS.find((a) => a.symbol === h.symbol)?.marketCapClass === 'Large Cap') &&
      holdingsList.some((h) => ['Mid Cap', 'Small Cap'].includes(SIMULATED_MARKET_ASSETS.find((a) => a.symbol === h.symbol)?.marketCapClass || '')),
    m3: holdingsList.some((h) => {
      const pe = SIMULATED_MARKET_ASSETS.find((a) => a.symbol === h.symbol)?.peRatio;
      return pe !== null && pe !== undefined && pe < 20;
    }),
    m4: new Set(holdingsList.map((h) => SIMULATED_MARKET_ASSETS.find((a) => a.symbol === h.symbol)?.sector)).size >= 3,
    m5: downturnTested,
    m6: holdingsList.length >= 2,
    m7:
      portfolioStats.holdingsMarketValue > 0 &&
      ((holdings['GOI2034BOND']?.quantity || 0) * (priceMap['GOI2034BOND'] || 1012)) /
        portfolioStats.holdingsMarketValue >=
        0.15,
  };

  const allocationData = holdingsList.map((h) => ({
    name: h.symbol,
    value: Math.round(h.quantity * (priceMap[h.symbol] ?? h.avgPrice)),
  }));

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          <strong>Educational Paper-Trading Terminal:</strong> Includes realistic Bid/Ask spread, Indian STT + Brokerage + 18% GST fees, and Stop-Loss/Target execution on simulated data.
        </span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Stock Market &amp; Multi-Asset Terminal
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Session #{sessionCount} · Practice Equity, ETF, Mutual Fund &amp; Bond execution with ₹10,00,000 capital.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => simulateMarketDay(0)}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            Simulate +1 Session
          </button>
          <button
            type="button"
            onClick={() => simulateMarketDay(-8)}
            className="px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg cursor-pointer"
          >
            Stress Test: -8% Crash
          </button>
        </div>
      </div>

      {/* Portfolio Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Net Worth</p>
          <p className="text-base font-bold font-mono-num text-slate-900 dark:text-white mt-1">
            {formatINR(portfolioStats.totalPortfolioValue)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Available Cash</p>
          <p className="text-base font-bold font-mono-num text-slate-900 dark:text-white mt-1">
            {formatINR(cashBalance)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Unrealized P&amp;L</p>
          <p className={`text-base font-bold font-mono-num mt-1 ${portfolioStats.unrealizedPnL >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
            {portfolioStats.unrealizedPnL >= 0 ? '+' : ''}
            {formatINR(portfolioStats.unrealizedPnL)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Realized P&amp;L</p>
          <p className={`text-base font-bold font-mono-num mt-1 ${realizedPnL >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
            {realizedPnL >= 0 ? '+' : ''}
            {formatINR(realizedPnL)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Portfolio Beta</p>
          <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400 mt-1">
            {portfolioStats.portfolioBeta.toFixed(2)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">STT &amp; Brokerage Paid</p>
          <p className="text-base font-bold font-mono-num text-slate-700 dark:text-slate-300 mt-1">
            {formatINR(totalFeesPaid, 2)}
          </p>
        </div>
      </div>

      {/* Main Trading Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Market Explorer */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Equities, ETFs, Mutual Funds, Bonds..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {(['All', 'Equity', 'ETF', 'Mutual Fund', 'Bond'] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setAssetFilter(cls)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    assetFilter === cls
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-3 py-2">Symbol</th>
                  <th className="px-3 py-2">Class / Cap</th>
                  <th className="px-3 py-2 text-right">LTP</th>
                  <th className="px-3 py-2 text-right">P/E</th>
                  <th className="px-3 py-2 text-right">Beta</th>
                  <th className="px-3 py-2 text-right">Watch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredAssets.map((a) => {
                  const px = priceMap[a.symbol] ?? a.price;
                  const diffPct = ((px - a.price) / a.price) * 100 + a.dayChangePct;
                  const isWatched = watchlist.includes(a.symbol);
                  const isSel = selectedSymbol === a.symbol;
                  return (
                    <tr
                      key={a.symbol}
                      onClick={() => {
                        setSelectedSymbol(a.symbol);
                        setLimitPrice(px);
                      }}
                      className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                        isSel ? 'bg-blue-50/70 dark:bg-blue-950/30' : ''
                      }`}
                    >
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{a.symbol}</p>
                        <p className="text-[11px] text-slate-500">{a.name}</p>
                      </td>
                      <td className="px-3 py-2.5 text-slate-500">
                        {a.assetClass} · {a.marketCapClass}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num">
                        <p className="font-semibold text-slate-900 dark:text-white">{formatINR(px, 2)}</p>
                        <p className={`text-[11px] inline-flex items-center gap-0.5 ${diffPct >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                          {diffPct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {diffPct >= 0 ? '+' : ''}{diffPct.toFixed(2)}%
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num">
                        {a.peRatio ? `${a.peRatio.toFixed(1)}x` : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num">{a.beta.toFixed(2)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setWatchlist((prev) =>
                              prev.includes(a.symbol) ? prev.filter((x) => x !== a.symbol) : [...prev, a.symbol]
                            );
                          }}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              isWatched ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Ticket, Market Depth & Price Chart */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500">{selectedAsset.sector} · {selectedAsset.marketCapClass}</p>
            <div className="flex items-baseline justify-between mt-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedAsset.symbol}</h2>
              <span className="text-xl font-bold font-mono-num text-blue-700 dark:text-blue-400">
                {formatINR(livePrice, 2)}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{selectedAsset.summary}</p>
          </div>

          <div className="h-24">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={[...selectedAsset.priceHistory, livePrice].map((p, idx) => ({
                  t: `T${idx + 1}`,
                  price: p,
                }))}
              >
                <XAxis dataKey="t" hide />
                <YAxis domain={['auto', 'auto']} hide />
                <Tooltip formatter={(v: unknown) => [formatINR(Number(v), 2), 'Sim Price']} />
                <Line type="monotone" dataKey="price" stroke="#1d4ed8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Market Depth Bid/Ask Strip */}
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-[11px] font-mono-num">
            <p className="font-sans font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Simulated Order Book Depth (Bid / Ask Spread)
            </p>
            <div className="grid grid-cols-4 text-slate-500 pb-1 border-b border-slate-200 dark:border-slate-800">
              <span>Bid Qty</span>
              <span className="text-right">Bid (₹)</span>
              <span className="text-right">Ask (₹)</span>
              <span className="text-right">Ask Qty</span>
            </div>
            {orderBookDepth.map((row) => (
              <div key={row.level} className="grid grid-cols-4 py-0.5">
                <span className="text-emerald-700 dark:text-emerald-400">{row.bidQty}</span>
                <span className="text-right text-emerald-700 dark:text-emerald-400">{row.bidPrice.toFixed(2)}</span>
                <span className="text-right text-red-700 dark:text-red-400">{row.askPrice.toFixed(2)}</span>
                <span className="text-right text-red-700 dark:text-red-400">{row.askQty}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['BUY', 'SELL'] as const).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => setOrderSide(side)}
                className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                  orderSide === side
                    ? side === 'BUY'
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-red-700 text-white border-red-700'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {side} Units
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-500 mb-1">Order Type</label>
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value as 'MARKET' | 'LIMIT')}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
              >
                <option value="MARKET">Market (Hit Bid/Ask)</option>
                <option value="LIMIT">Limit Order</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Quantity</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
              />
            </div>
          </div>

          {orderType === 'LIMIT' && (
            <div className="text-xs">
              <label className="block text-slate-500 mb-1">Limit Price (₹)</label>
              <input
                type="number"
                step={0.5}
                value={limitPrice}
                onChange={(e) => setLimitPrice(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
              />
            </div>
          )}

          {orderSide === 'BUY' && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Auto Stop-Loss (Optional ₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 950"
                  value={stopLossInput}
                  onChange={(e) => setStopLossInput(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Auto Target Price (Optional ₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 1150"
                  value={targetPriceInput}
                  onChange={(e) => setTargetPriceInput(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Gross Trade Value (@ {formatINR(estExecPrice, 2)})</span>
              <span className="font-mono-num">{formatINR(estGrossValue, 2)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Brokerage + STT (0.1%) + GST</span>
              <span className="font-mono-num">₹{feeBreakdown.totalFees.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 dark:text-white pt-1">
              <span>Net Settlement Impact</span>
              <span className="font-mono-num">
                {formatINR(orderSide === 'BUY' ? estGrossValue + feeBreakdown.totalFees : estGrossValue - feeBreakdown.totalFees, 2)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={executeOrder}
            className="w-full py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            Place Simulated {orderSide} Order
          </button>
        </div>
      </div>

      {/* Holdings, Trade Blotter & 7 Educational Missions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Current Holdings &amp; Risk Brackets</h2>
            {holdingsList.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No virtual holdings yet. Place your first simulated Buy order above to start Mission 1.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-8 overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                      <tr>
                        <th className="px-2.5 py-2">Asset</th>
                        <th className="px-2.5 py-2 text-right">Qty</th>
                        <th className="px-2.5 py-2 text-right">Avg Cost</th>
                        <th className="px-2.5 py-2 text-right">SL / Target</th>
                        <th className="px-2.5 py-2 text-right">P&amp;L</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                      {holdingsList.map((h) => {
                        const px = priceMap[h.symbol] ?? h.avgPrice;
                        const pnl = (px - h.avgPrice) * h.quantity;
                        return (
                          <tr key={h.symbol}>
                            <td className="px-2.5 py-2 font-sans font-semibold">{h.symbol}</td>
                            <td className="px-2.5 py-2 text-right">{h.quantity}</td>
                            <td className="px-2.5 py-2 text-right">{formatINR(h.avgPrice, 1)}</td>
                            <td className="px-2.5 py-2 text-right text-[11px] text-slate-500">
                              {h.stopLossPrice ? `SL ₹${h.stopLossPrice}` : '—'} / {h.targetPrice ? `TP ₹${h.targetPrice}` : '—'}
                            </td>
                            <td className={`px-2.5 py-2 text-right font-semibold ${pnl >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                              {pnl >= 0 ? '+' : ''}{formatINR(pnl, 0)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="md:col-span-4 h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={allocationData} dataKey="value" nameKey="name" innerRadius={35} outerRadius={58}>
                        {allocationData.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: unknown) => [formatINR(Number(v)), 'Value']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {orders.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 overflow-x-auto">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Order Blotter &amp; Execution Log ({orders.length})
              </h3>
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                  <tr>
                    <th className="px-2.5 py-2">Session</th>
                    <th className="px-2.5 py-2">Symbol</th>
                    <th className="px-2.5 py-2">Side / Type</th>
                    <th className="px-2.5 py-2 text-right">Qty @ Price</th>
                    <th className="px-2.5 py-2 text-right">Fees</th>
                    <th className="px-2.5 py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                  {orders.slice(0, 12).map((o) => (
                    <tr key={o.id}>
                      <td className="px-2.5 py-2 font-sans text-slate-500">{o.sessionLabel}</td>
                      <td className="px-2.5 py-2 font-sans font-semibold">{o.symbol}</td>
                      <td className="px-2.5 py-2 font-sans">{o.side} · {o.orderType}</td>
                      <td className="px-2.5 py-2 text-right">{o.quantity} @ {formatINR(o.price, 2)}</td>
                      <td className="px-2.5 py-2 text-right">₹{o.feesPaid.toFixed(1)}</td>
                      <td className="px-2.5 py-2 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <span className={o.status === 'OPEN_LIMIT' ? 'text-amber-600' : 'text-emerald-700 dark:text-emerald-400'}>
                            {o.status}
                          </span>
                          {o.status === 'OPEN_LIMIT' && (
                            <button
                              type="button"
                              onClick={() => cancelLimitOrder(o.id)}
                              className="text-red-600 cursor-pointer"
                              title="Cancel Limit Order"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 h-fit">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            7 Portfolio Mastery Missions
          </h2>
          <div className="space-y-2">
            {STOCK_MARKET_MISSIONS.map((m) => {
              const done = missionCompletion[m.id];
              return (
                <div
                  key={m.id}
                  className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                    done
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      done ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{m.title}</p>
                    <p className="text-slate-500 dark:text-slate-400">{m.target}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
