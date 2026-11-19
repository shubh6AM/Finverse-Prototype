'use client';

import React, { useState } from 'react';
import { Calculator, X, RotateCcw } from 'lucide-react';
import { formatINR } from '@/lib/finance-math';

interface FinancialCalculatorWidgetProps {
  onClose?: () => void;
  compact?: boolean;
}

export default function FinancialCalculatorWidget({
  onClose,
  compact = false,
}: FinancialCalculatorWidgetProps) {
  const [mode, setMode] = useState<'standard' | 'tvm' | 'quick'>('tvm');

  // Standard calculator state
  const [display, setDisplay] = useState('0');
  const [prevVal, setPrevVal] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);

  // BA II Plus TVM Solver state
  const [tvmN, setTvmN] = useState(10);
  const [tvmIY, setTvmIY] = useState(10); // Annual %
  const [tvmPV, setTvmPV] = useState(-100000);
  const [tvmPMT, setTvmPMT] = useState(0);
  const [tvmFV, setTvmFV] = useState(259374);
  const [tvmStatus, setTvmStatus] = useState('Enter 4 known values, then click CPT on target.');

  // Quick Finance Tools (CAGR / NPV / EMI)
  const [cagrStart, setCagrStart] = useState(100000);
  const [cagrEnd, setCagrEnd] = useState(250000);
  const [cagrYrs, setCagrYrs] = useState(5);
  const [npvRate, setNpvRate] = useState(12);
  const [npvCfStr, setNpvCfStr] = useState('-100000, 35000, 45000, 55000');

  const inputDigit = (d: string) => {
    if (resetNext || display === '0' || display === 'Error') {
      setDisplay(d === '.' ? '0.' : d);
      setResetNext(false);
    } else {
      if (d === '.' && display.includes('.')) return;
      setDisplay(display + d);
    }
  };

  const applyBinaryOp = (nextOp: string) => {
    const current = parseFloat(display);
    if (Number.isNaN(current)) return;
    if (prevVal !== null && op && !resetNext) {
      const computed = evaluatePair(prevVal, current, op);
      setDisplay(String(Number(computed.toFixed(6))));
      setPrevVal(computed);
    } else {
      setPrevVal(current);
    }
    setOp(nextOp);
    setResetNext(true);
  };

  const evaluatePair = (a: number, b: number, operator: string): number => {
    if (operator === '+') return a + b;
    if (operator === '-') return a - b;
    if (operator === '×') return a * b;
    if (operator === '÷') return b === 0 ? NaN : a / b;
    if (operator === '^') return Math.pow(a, b);
    return b;
  };

  const computeEquals = () => {
    if (prevVal === null || !op) return;
    const current = parseFloat(display);
    const res = evaluatePair(prevVal, current, op);
    setDisplay(Number.isFinite(res) ? String(Number(res.toFixed(6))) : 'Error');
    setPrevVal(null);
    setOp(null);
    setResetNext(true);
  };

  const applyUnary = (fn: 'sqrt' | 'pct' | 'inv' | 'sign') => {
    const val = parseFloat(display);
    if (Number.isNaN(val)) return;
    if (fn === 'sqrt') setDisplay(val >= 0 ? String(Number(Math.sqrt(val).toFixed(6))) : 'Error');
    if (fn === 'pct') setDisplay(String(Number((val / 100).toFixed(6))));
    if (fn === 'inv') setDisplay(val !== 0 ? String(Number((1 / val).toFixed(6))) : 'Error');
    if (fn === 'sign') setDisplay(String(-val));
    setResetNext(true);
  };

  // BA II Plus TVM Solver: Solve FV, PV, PMT, N, or I/Y
  const solveTVM = (target: 'N' | 'IY' | 'PV' | 'PMT' | 'FV') => {
    const r = tvmIY / 100;
    const n = tvmN;

    if (target === 'FV') {
      if (Math.abs(r) < 1e-9) {
        const res = -(tvmPV + tvmPMT * n);
        setTvmFV(Number(res.toFixed(2)));
        setTvmStatus(`Computed FV = ${res.toFixed(2)}`);
      } else {
        const factor = Math.pow(1 + r, n);
        const res = -(tvmPV * factor + tvmPMT * ((factor - 1) / r));
        setTvmFV(Number(res.toFixed(2)));
        setTvmStatus(`Computed FV = ${res.toFixed(2)}`);
      }
      return;
    }

    if (target === 'PV') {
      if (Math.abs(r) < 1e-9) {
        const res = -(tvmFV + tvmPMT * n);
        setTvmPV(Number(res.toFixed(2)));
        setTvmStatus(`Computed PV = ${res.toFixed(2)}`);
      } else {
        const factor = Math.pow(1 + r, n);
        const res = -(tvmFV + tvmPMT * ((factor - 1) / r)) / factor;
        setTvmPV(Number(res.toFixed(2)));
        setTvmStatus(`Computed PV = ${res.toFixed(2)}`);
      }
      return;
    }

    if (target === 'PMT') {
      if (n <= 0) {
        setTvmStatus('N must be > 0');
        return;
      }
      if (Math.abs(r) < 1e-9) {
        const res = -(tvmPV + tvmFV) / n;
        setTvmPMT(Number(res.toFixed(2)));
        setTvmStatus(`Computed PMT = ${res.toFixed(2)}`);
      } else {
        const factor = Math.pow(1 + r, n);
        const res = -((tvmPV * factor + tvmFV) * r) / (factor - 1);
        setTvmPMT(Number(res.toFixed(2)));
        setTvmStatus(`Computed PMT = ${res.toFixed(2)}`);
      }
      return;
    }

    if (target === 'N') {
      if (Math.abs(r) < 1e-9) {
        if (Math.abs(tvmPMT) < 1e-9) {
          setTvmStatus('Cannot solve N when I/Y=0 and PMT=0');
          return;
        }
        const res = -(tvmPV + tvmFV) / tvmPMT;
        setTvmN(Number(res.toFixed(2)));
        setTvmStatus(`Computed N = ${res.toFixed(2)} periods`);
        return;
      }
      const num = tvmPMT - tvmFV * r;
      const den = tvmPV * r + tvmPMT;
      if (den === 0 || num / den <= 0) {
        setTvmStatus('Invalid cash-flow sign convention (use -PV/+FV)');
        return;
      }
      const res = Math.log(num / den) / Math.log(1 + r);
      setTvmN(Number(res.toFixed(2)));
      setTvmStatus(`Computed N = ${res.toFixed(2)} periods`);
      return;
    }

    if (target === 'IY') {
      // Bisection solver between -50% and +200%
      let low = -0.5;
      let high = 2.0;
      const evalF = (rate: number) => {
        if (Math.abs(rate) < 1e-7) return tvmPV + tvmPMT * n + tvmFV;
        const factor = Math.pow(1 + rate, n);
        return tvmPV * factor + tvmPMT * ((factor - 1) / rate) + tvmFV;
      };
      const fLow = evalF(low);
      for (let i = 0; i < 60; i += 1) {
        const mid = (low + high) / 2;
        const fMid = evalF(mid);
        if ((fLow < 0 && fMid < 0) || (fLow > 0 && fMid > 0)) {
          low = mid;
        } else {
          high = mid;
        }
      }
      const solvedPct = ((low + high) / 2) * 100;
      setTvmIY(Number(solvedPct.toFixed(3)));
      setTvmStatus(`Computed I/Y = ${solvedPct.toFixed(3)}% per period`);
    }
  };

  const cagrRes =
    cagrStart > 0 && cagrEnd > 0 && cagrYrs > 0
      ? (Math.pow(cagrEnd / cagrStart, 1 / cagrYrs) - 1) * 100
      : 0;

  const parsedCfs = npvCfStr
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((v) => Number.isFinite(v));
  const computedNpv = parsedCfs.reduce(
    (sum, cf, idx) => sum + cf / Math.pow(1 + npvRate / 100, idx),
    0
  );

  return (
    <div
      className={`glass-surface rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden ${
        compact ? 'w-full' : 'w-80 sm:w-96'
      }`}
    >
      {/* Header */}
      <div className="px-4 py-2.5 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Calculator className="w-3.5 h-3.5 text-blue-400" />
          <span>FINVERSE BA-II Exam Calculator</span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            className="p-1 rounded hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-[11px] font-semibold">
        {[
          { id: 'tvm', label: 'BA-II TVM' },
          { id: 'standard', label: 'Scientific' },
          { id: 'quick', label: 'CAGR & NPV' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id as typeof mode)}
            className={`py-2 cursor-pointer transition-colors ${
              mode === tab.id
                ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 border-b-2 border-blue-700'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {mode === 'standard' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-950 text-emerald-400 font-mono-num text-right border border-slate-800">
              <p className="text-[10px] text-slate-400 h-4">
                {prevVal !== null && op ? `${prevVal} ${op}` : ''}
              </p>
              <p className="text-xl font-bold truncate">{display}</p>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-xs font-mono-num">
              {[
                { label: 'C', fn: () => { setDisplay('0'); setPrevVal(null); setOp(null); } },
                { label: '±', fn: () => applyUnary('sign') },
                { label: '%', fn: () => applyUnary('pct') },
                { label: '÷', fn: () => applyBinaryOp('÷') },
                { label: '7', fn: () => inputDigit('7') },
                { label: '8', fn: () => inputDigit('8') },
                { label: '9', fn: () => inputDigit('9') },
                { label: '×', fn: () => applyBinaryOp('×') },
                { label: '4', fn: () => inputDigit('4') },
                { label: '5', fn: () => inputDigit('5') },
                { label: '6', fn: () => inputDigit('6') },
                { label: '-', fn: () => applyBinaryOp('-') },
                { label: '1', fn: () => inputDigit('1') },
                { label: '2', fn: () => inputDigit('2') },
                { label: '3', fn: () => inputDigit('3') },
                { label: '+', fn: () => applyBinaryOp('+') },
                { label: '√', fn: () => applyUnary('sqrt') },
                { label: '0', fn: () => inputDigit('0') },
                { label: '.', fn: () => inputDigit('.') },
                { label: '=', fn: computeEquals, primary: true },
                { label: 'x^y', fn: () => applyBinaryOp('^') },
                { label: '1/x', fn: () => applyUnary('inv') },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={btn.fn}
                  className={`py-2 rounded-lg font-semibold cursor-pointer border transition-colors ${
                    btn.primary
                      ? 'bg-blue-700 text-white border-blue-700 hover:bg-blue-800'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'tvm' && (
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Use negative (-) for cash outflows</span>
              <button
                type="button"
                onClick={() => {
                  setTvmN(10);
                  setTvmIY(10);
                  setTvmPV(-100000);
                  setTvmPMT(0);
                  setTvmFV(0);
                  setTvmStatus('TVM registers reset');
                }}
                className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {[
              { key: 'N' as const, label: 'N (Periods)', val: tvmN, set: setTvmN },
              { key: 'IY' as const, label: 'I/Y (% / Period)', val: tvmIY, set: setTvmIY },
              { key: 'PV' as const, label: 'PV (Present Val)', val: tvmPV, set: setTvmPV },
              { key: 'PMT' as const, label: 'PMT (Payment)', val: tvmPMT, set: setTvmPMT },
              { key: 'FV' as const, label: 'FV (Future Val)', val: tvmFV, set: setTvmFV },
            ].map((row) => (
              <div key={row.key} className="grid grid-cols-12 gap-1.5 items-center">
                <span className="col-span-5 font-medium text-slate-700 dark:text-slate-300">
                  {row.label}
                </span>
                <input
                  type="number"
                  step="any"
                  value={row.val}
                  onChange={(e) => row.set(Number(e.target.value))}
                  className="col-span-4 px-2 py-1 text-right font-mono-num border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-slate-950"
                />
                <button
                  type="button"
                  onClick={() => solveTVM(row.key)}
                  className="col-span-3 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded-md text-[11px] font-semibold cursor-pointer"
                >
                  CPT {row.key}
                </button>
              </div>
            ))}

            <p className="p-2 rounded-lg bg-slate-100 dark:bg-slate-950 font-mono-num text-[11px] text-blue-700 dark:text-blue-400 border border-slate-200 dark:border-slate-800">
              {tvmStatus}
            </p>
          </div>
        )}

        {mode === 'quick' && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <p className="font-semibold text-slate-900 dark:text-white">CAGR Calculator</p>
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="number"
                  value={cagrStart}
                  onChange={(e) => setCagrStart(Number(e.target.value))}
                  placeholder="Start"
                  className="px-2 py-1 font-mono-num border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900"
                />
                <input
                  type="number"
                  value={cagrEnd}
                  onChange={(e) => setCagrEnd(Number(e.target.value))}
                  placeholder="End"
                  className="px-2 py-1 font-mono-num border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900"
                />
                <input
                  type="number"
                  value={cagrYrs}
                  onChange={(e) => setCagrYrs(Number(e.target.value))}
                  placeholder="Years"
                  className="px-2 py-1 font-mono-num border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900"
                />
              </div>
              <p className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                CAGR = {cagrRes.toFixed(2)}% p.a.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <p className="font-semibold text-slate-900 dark:text-white">Quick NPV (Y0, Y1, Y2...)</p>
              <div className="flex items-center justify-between gap-2">
                <span>Discount Rate (%)</span>
                <input
                  type="number"
                  step="any"
                  value={npvRate}
                  onChange={(e) => setNpvRate(Number(e.target.value))}
                  className="w-20 px-2 py-1 font-mono-num text-right border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900"
                />
              </div>
              <input
                type="text"
                value={npvCfStr}
                onChange={(e) => setNpvCfStr(e.target.value)}
                className="w-full px-2 py-1 font-mono-num border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900"
              />
              <p className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
                NPV = {formatINR(computedNpv, 2)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
