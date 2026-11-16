'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Plus, Trash2, Lightbulb, RotateCcw } from 'lucide-react';
import { formatINR } from '@/lib/finance-math';
import { useFinverse } from './FinverseProvider';

type AccountCategory = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';

interface AccountDef {
  name: string;
  category: AccountCategory;
}

const CHART_OF_ACCOUNTS: AccountDef[] = [
  { name: 'Cash / Bank A/c', category: 'Asset' },
  { name: 'Machinery A/c', category: 'Asset' },
  { name: 'Inventory / Stock A/c', category: 'Asset' },
  { name: 'Accounts Receivable (Debtors)', category: 'Asset' },
  { name: 'Prepaid Expenses A/c', category: 'Asset' },
  { name: 'GST Input Tax Credit (ITC)', category: 'Asset' },
  { name: 'Accounts Payable (Creditors)', category: 'Liability' },
  { name: 'GST Output CGST/SGST Payable', category: 'Liability' },
  { name: 'Accrued Expenses Payable', category: 'Liability' },
  { name: 'Bank Term Loan A/c', category: 'Liability' },
  { name: 'Owner Capital / Equity', category: 'Equity' },
  { name: 'Sales Revenue A/c', category: 'Revenue' },
  { name: 'Purchases / COGS A/c', category: 'Expense' },
  { name: 'Salaries & Rent Expense', category: 'Expense' },
  { name: 'Depreciation Expense', category: 'Expense' },
];

interface JournalLine {
  account: string;
  side: 'Dr' | 'Cr';
  amount: number;
}

interface PostedEntry {
  id: string;
  date: string;
  narration: string;
  lines: JournalLine[];
}

const EXERCISES: {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  presetLines: JournalLine[];
}[] = [
  {
    id: 'ex1',
    title: 'Exercise 1: Machinery Purchase (Cash + Credit)',
    prompt:
      'Mehta Textiles purchases machinery for ₹5,00,000, pays ₹1,00,000 immediately from Bank, and records ₹4,00,000 as payable to creditors.',
    hint: 'Debit Machinery A/c ₹5,00,000 (Asset increases). Credit Cash / Bank A/c ₹1,00,000 (Asset decreases) and Credit Accounts Payable ₹4,00,000 (Liability increases).',
    presetLines: [
      { account: 'Machinery A/c', side: 'Dr', amount: 500000 },
      { account: 'Cash / Bank A/c', side: 'Cr', amount: 100000 },
      { account: 'Accounts Payable (Creditors)', side: 'Cr', amount: 400000 },
    ],
  },
  {
    id: 'ex2',
    title: 'Exercise 2: Credit Sales with 18% GST Output Tax',
    prompt:
      'Sold goods worth ₹2,00,000 base value plus 18% GST (₹36,000) on 30-day credit to Sharma Retailers (Total invoice ₹2,36,000).',
    hint: 'Debit Accounts Receivable ₹2,36,000. Credit Sales Revenue ₹2,00,000 and Credit GST Output CGST/SGST Payable ₹36,000.',
    presetLines: [
      { account: 'Accounts Receivable (Debtors)', side: 'Dr', amount: 236000 },
      { account: 'Sales Revenue A/c', side: 'Cr', amount: 200000 },
      { account: 'GST Output CGST/SGST Payable', side: 'Cr', amount: 36000 },
    ],
  },
  {
    id: 'ex3',
    title: 'Exercise 3: Inventory Purchase with GST Input Tax Credit (ITC)',
    prompt:
      'Purchased ₹1,00,000 inventory + 18% GST (₹18,000) via bank transfer (Total paid ₹1,18,000). Claim GST ITC as a current asset.',
    hint: 'Debit Inventory A/c ₹1,00,000, Debit GST Input Tax Credit (ITC) ₹18,000, Credit Cash / Bank A/c ₹1,18,000.',
    presetLines: [
      { account: 'Inventory / Stock A/c', side: 'Dr', amount: 100000 },
      { account: 'GST Input Tax Credit (ITC)', side: 'Dr', amount: 18000 },
      { account: 'Cash / Bank A/c', side: 'Cr', amount: 118000 },
    ],
  },
  {
    id: 'ex4',
    title: 'Exercise 4: Month-End Accrued Salaries Adjusting Entry',
    prompt:
      'Record ₹95,000 in accrued engineering salaries earned in March but payable on April 5.',
    hint: 'Accrual principle: Debit Salaries & Rent Expense ₹95,000 and Credit Accrued Expenses Payable ₹95,000.',
    presetLines: [
      { account: 'Salaries & Rent Expense', side: 'Dr', amount: 95000 },
      { account: 'Accrued Expenses Payable', side: 'Cr', amount: 95000 },
    ],
  },
  {
    id: 'ex5',
    title: 'Exercise 5: Annual Insurance Prepayment Adjusting Entry',
    prompt:
      'Paid ₹60,000 upfront via bank for 12-month factory insurance policy (Asset before consumption).',
    hint: 'Debit Prepaid Expenses A/c ₹60,000 (Asset) and Credit Cash / Bank A/c ₹60,000.',
    presetLines: [
      { account: 'Prepaid Expenses A/c', side: 'Dr', amount: 60000 },
      { account: 'Cash / Bank A/c', side: 'Cr', amount: 60000 },
    ],
  },
];

export default function AccountingLabView() {
  const { awardXP, saveSimulationSnapshot, showToast } = useFinverse();
  const [activeTab, setActiveTab] = useState<'journal' | 'ledger' | 'statements' | 'brs_dep'>('journal');
  const [selectedTAccount, setSelectedTAccount] = useState<string>('Cash / Bank A/c');
  const [entries, setEntries] = useState<PostedEntry[]>([
    {
      id: 'init-1',
      date: '2026-04-01',
      narration: 'Initial Owner Capital introduced into Bank',
      lines: [
        { account: 'Cash / Bank A/c', side: 'Dr', amount: 1500000 },
        { account: 'Owner Capital / Equity', side: 'Cr', amount: 1500000 },
      ],
    },
  ]);

  const [narration, setNarration] = useState('Purchased machinery for ₹5,00,000 (₹1L bank, ₹4L payable)');
  const [draftLines, setDraftLines] = useState<JournalLine[]>([
    { account: 'Machinery A/c', side: 'Dr', amount: 500000 },
    { account: 'Cash / Bank A/c', side: 'Cr', amount: 100000 },
    { account: 'Accounts Payable (Creditors)', side: 'Cr', amount: 400000 },
  ]);
  const [showHintId, setShowHintId] = useState<string | null>(null);

  // BRS & Depreciation Calculator states
  const [cashBookBal, setCashBookBal] = useState(450000);
  const [chequesIssuedNotPresented, setChequesIssuedNotPresented] = useState(65000);
  const [chequesDepositedNotCleared, setChequesDepositedNotCleared] = useState(40000);
  const [bankChargesUnrecorded, setBankChargesUnrecorded] = useState(1500);

  const [assetCost, setAssetCost] = useState(500000);
  const [salvageValue, setSalvageValue] = useState(50000);
  const [usefulLife, setUsefulLife] = useState(5);
  const [wdvRate, setWdvRate] = useState(25);

  const totalDr = draftLines.filter((l) => l.side === 'Dr').reduce((s, l) => s + (l.amount || 0), 0);
  const totalCr = draftLines.filter((l) => l.side === 'Cr').reduce((s, l) => s + (l.amount || 0), 0);
  const isBalanced = totalDr > 0 && totalDr === totalCr;

  const postEntry = async () => {
    if (!isBalanced) {
      showToast('Total Debits must equal Total Credits before posting');
      return;
    }
    const dayStr = String(Math.min(30, entries.length + 1)).padStart(2, '0');
    const newEntry: PostedEntry = {
      id: `je-${entries.length + 1}`,
      date: `2026-04-${dayStr}`,
      narration: narration.trim() || 'Business Transaction',
      lines: draftLines.filter((l) => l.amount > 0),
    };
    const updated = [...entries, newEntry];
    setEntries(updated);
    setDraftLines([
      { account: 'Cash / Bank A/c', side: 'Dr', amount: 0 },
      { account: 'Sales Revenue A/c', side: 'Cr', amount: 0 },
    ]);
    setNarration('');
    await awardXP(25);
    await saveSimulationSnapshot('accounting_lab', 0, 0, updated.length, { entryCount: updated.length });
    showToast('Journal Entry posted to Ledger & Trial Balance (+25 XP)');
  };

  // Compute Ledger, Trial Balance, P&L, and Balance Sheet automatically
  const accountingSummary = useMemo(() => {
    const map: Record<string, { dr: number; cr: number; category: AccountCategory }> = {};
    CHART_OF_ACCOUNTS.forEach((a) => {
      map[a.name] = { dr: 0, cr: 0, category: a.category };
    });

    entries.forEach((entry) => {
      entry.lines.forEach((line) => {
        if (!map[line.account]) {
          map[line.account] = { dr: 0, cr: 0, category: 'Asset' };
        }
        if (line.side === 'Dr') map[line.account].dr += line.amount;
        else map[line.account].cr += line.amount;
      });
    });

    const trialRows = Object.entries(map)
      .filter(([, v]) => v.dr > 0 || v.cr > 0)
      .map(([name, v]) => {
        const net = v.dr - v.cr;
        return {
          account: name,
          category: v.category,
          drTotal: v.dr,
          crTotal: v.cr,
          debitBal: net > 0 ? net : 0,
          creditBal: net < 0 ? Math.abs(net) : 0,
        };
      });

    const tbDebit = trialRows.reduce((s, r) => s + r.debitBal, 0);
    const tbCredit = trialRows.reduce((s, r) => s + r.creditBal, 0);

    const revenues = trialRows
      .filter((r) => r.category === 'Revenue')
      .reduce((s, r) => s + r.creditBal - r.debitBal, 0);
    const expenses = trialRows
      .filter((r) => r.category === 'Expense')
      .reduce((s, r) => s + r.debitBal - r.creditBal, 0);
    const netProfit = revenues - expenses;

    const totalAssets = trialRows
      .filter((r) => r.category === 'Asset')
      .reduce((s, r) => s + r.debitBal - r.creditBal, 0);
    const totalLiabilities = trialRows
      .filter((r) => r.category === 'Liability')
      .reduce((s, r) => s + r.creditBal - r.debitBal, 0);
    const baseEquity = trialRows
      .filter((r) => r.category === 'Equity')
      .reduce((s, r) => s + r.creditBal - r.debitBal, 0);
    const totalEquity = baseEquity + netProfit;

    return {
      trialRows,
      tbDebit,
      tbCredit,
      revenues,
      expenses,
      netProfit,
      totalAssets,
      totalLiabilities,
      totalEquity,
    };
  }, [entries]);

  const tAccountPostings = useMemo(() => {
    const drLines: { id: string; date: string; narration: string; amount: number }[] = [];
    const crLines: { id: string; date: string; narration: string; amount: number }[] = [];
    entries.forEach((e) => {
      e.lines.forEach((l) => {
        if (l.account === selectedTAccount) {
          if (l.side === 'Dr') {
            drLines.push({ id: e.id, date: e.date, narration: e.narration, amount: l.amount });
          } else {
            crLines.push({ id: e.id, date: e.date, narration: e.narration, amount: l.amount });
          }
        }
      });
    });
    const drSum = drLines.reduce((s, l) => s + l.amount, 0);
    const crSum = crLines.reduce((s, l) => s + l.amount, 0);
    return { drLines, crLines, drSum, crSum, net: drSum - crSum };
  }, [entries, selectedTAccount]);

  const passBookBalance =
    cashBookBal + chequesIssuedNotPresented - chequesDepositedNotCleared - bankChargesUnrecorded;

  const slmAnnualDep = usefulLife > 0 ? (assetCost - salvageValue) / usefulLife : 0;
  const wdvSchedule = Array.from({ length: Math.min(5, Math.max(1, usefulLife)) }, (_, i) => {
    const opening = assetCost * Math.pow(1 - wdvRate / 100, i);
    const dep = opening * (wdvRate / 100);
    return { year: i + 1, opening, dep, closing: opening - dep };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Accounting Practice Lab
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Double-entry Journal Simulator with GST &amp; Accruals, T-Account Ledgers, Trial Balance, Financial Statements, BRS &amp; Depreciation.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
          {[
            { id: 'journal', label: 'Journal Simulator' },
            { id: 'ledger', label: 'T-Accounts & Trial Balance' },
            { id: 'statements', label: 'P&L & Balance Sheet' },
            { id: 'brs_dep', label: 'BRS & Depreciation' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accounting Equation Live Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Assets</p>
          <p className="text-lg font-bold font-mono-num text-slate-900 dark:text-white mt-1">
            {formatINR(accountingSummary.totalAssets)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Liabilities</p>
          <p className="text-lg font-bold font-mono-num text-slate-900 dark:text-white mt-1">
            {formatINR(accountingSummary.totalLiabilities)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Equity (incl. Profit)</p>
          <p className="text-lg font-bold font-mono-num text-slate-900 dark:text-white mt-1">
            {formatINR(accountingSummary.totalEquity)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Equation Status</p>
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mt-1.5 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {accountingSummary.totalAssets === accountingSummary.totalLiabilities + accountingSummary.totalEquity
              ? 'Assets = L + E Balanced'
              : 'Out of Balance'}
          </p>
        </div>
      </div>

      {activeTab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Journal Entry Workbench */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Record Journal Entry
              </h2>
              <button
                type="button"
                onClick={() => setEntries(entries.slice(0, 1))}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Ledger
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Transaction Narration
              </label>
              <input
                type="text"
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                placeholder="Describe the business transaction..."
                className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
              />
            </div>

            <div className="space-y-2.5">
              {draftLines.map((line, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <select
                    value={line.account}
                    onChange={(e) => {
                      const next = [...draftLines];
                      next[idx].account = e.target.value;
                      setDraftLines(next);
                    }}
                    className="col-span-6 px-2.5 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                  >
                    {CHART_OF_ACCOUNTS.map((a) => (
                      <option key={a.name} value={a.name}>
                        {a.name} ({a.category})
                      </option>
                    ))}
                  </select>
                  <select
                    value={line.side}
                    onChange={(e) => {
                      const next = [...draftLines];
                      next[idx].side = e.target.value as 'Dr' | 'Cr';
                      setDraftLines(next);
                    }}
                    className="col-span-2 px-2 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                  >
                    <option value="Dr">Debit</option>
                    <option value="Cr">Credit</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={line.amount}
                    onChange={(e) => {
                      const next = [...draftLines];
                      next[idx].amount = Math.max(0, Number(e.target.value));
                      setDraftLines(next);
                    }}
                    className="col-span-3 px-2.5 py-2 text-xs font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-right"
                  />
                  <button
                    type="button"
                    disabled={draftLines.length <= 2}
                    onClick={() => setDraftLines(draftLines.filter((_, i) => i !== idx))}
                    className="col-span-1 p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() =>
                  setDraftLines([...draftLines, { account: 'Cash / Bank A/c', side: 'Cr', amount: 0 }])
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Account Line
              </button>

              <div className="text-xs font-mono-num space-x-3">
                <span>Dr: {formatINR(totalDr)}</span>
                <span>Cr: {formatINR(totalCr)}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              {isBalanced ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> Balanced Entry Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  <AlertCircle className="w-4 h-4" /> Difference: {formatINR(Math.abs(totalDr - totalCr))}
                </span>
              )}
              <button
                type="button"
                disabled={!isBalanced}
                onClick={postEntry}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-lg cursor-pointer"
              >
                Post to Ledger (+25 XP)
              </button>
            </div>
          </div>

          {/* Indian Business Practice Exercises */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Practice Exercises (Indian Business Cases)
            </h2>
            <div className="space-y-3">
              {EXERCISES.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2"
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{ex.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ex.prompt}</p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setNarration(ex.prompt);
                        setDraftLines(ex.presetLines.map((l) => ({ ...l })));
                      }}
                      className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Load Case &amp; Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowHintId((prev) => (prev === ex.id ? null : ex.id))}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      {showHintId === ex.id ? 'Hide Hint' : 'Show Hint'}
                    </button>
                  </div>
                  {showHintId === ex.id && (
                    <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-md">
                      {ex.hint}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ledger' && (
        <div className="space-y-6">
          {/* Interactive T-Account Ledger Viewer */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Interactive T-Account Ledger
                </h2>
                <p className="text-xs text-slate-500">
                  Inspect side-by-side Debit and Credit postings for any General Ledger head.
                </p>
              </div>
              <select
                value={selectedTAccount}
                onChange={(e) => setSelectedTAccount(e.target.value)}
                className="px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
              >
                {CHART_OF_ACCOUNTS.map((a) => (
                  <option key={a.name} value={a.name}>
                    {a.name} ({a.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden">
              <div className="bg-slate-100 dark:bg-slate-950 px-4 py-2 text-center text-xs font-bold border-b border-slate-300 dark:border-slate-700">
                {selectedTAccount} — T-Account
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-300 dark:divide-slate-700 text-xs">
                <div className="p-4 space-y-2">
                  <div className="flex justify-between font-semibold text-blue-700 dark:text-blue-400 border-b border-slate-200 dark:border-slate-800 pb-1">
                    <span>Dr (Debit Side)</span>
                    <span className="font-mono-num">{formatINR(tAccountPostings.drSum)}</span>
                  </div>
                  {tAccountPostings.drLines.length === 0 ? (
                    <p className="text-slate-400 py-3">No Debit postings yet</p>
                  ) : (
                    tAccountPostings.drLines.map((l, i) => (
                      <div key={`${l.id}-${i}`} className="flex justify-between gap-2">
                        <span className="text-slate-600 dark:text-slate-300 truncate">{l.date} · {l.narration}</span>
                        <span className="font-mono-num shrink-0">{formatINR(l.amount)}</span>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400 border-b border-slate-200 dark:border-slate-800 pb-1">
                    <span>Cr (Credit Side)</span>
                    <span className="font-mono-num">{formatINR(tAccountPostings.crSum)}</span>
                  </div>
                  {tAccountPostings.crLines.length === 0 ? (
                    <p className="text-slate-400 py-3">No Credit postings yet</p>
                  ) : (
                    tAccountPostings.crLines.map((l, i) => (
                      <div key={`${l.id}-${i}`} className="flex justify-between gap-2">
                        <span className="text-slate-600 dark:text-slate-300 truncate">{l.date} · {l.narration}</span>
                        <span className="font-mono-num shrink-0">{formatINR(l.amount)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 px-4 py-2 border-t border-slate-300 dark:border-slate-700 flex justify-between text-xs font-semibold">
                <span>Closing Net Balance</span>
                <span className="font-mono-num text-blue-700 dark:text-blue-400">
                  {formatINR(Math.abs(tAccountPostings.net))} {tAccountPostings.net >= 0 ? 'Dr' : 'Cr'}
                </span>
              </div>
            </div>
          </div>

          {/* Trial Balance Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Automated Trial Balance ({entries.length} Posted Entries)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Account Head</th>
                    <th className="px-4 py-2.5 font-semibold">Category</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Debit Balance (₹)</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Credit Balance (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {accountingSummary.trialRows.map((row) => (
                    <tr key={row.account}>
                      <td className="px-4 py-2.5 font-medium">{row.account}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{row.category}</td>
                      <td className="px-4 py-2.5 text-right font-mono-num">
                        {row.debitBal > 0 ? formatINR(row.debitBal) : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono-num">
                        {row.creditBal > 0 ? formatINR(row.creditBal) : '—'}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 dark:bg-slate-950 font-bold">
                    <td colSpan={2} className="px-4 py-3">Trial Balance Totals</td>
                    <td className="px-4 py-3 text-right font-mono-num">{formatINR(accountingSummary.tbDebit)}</td>
                    <td className="px-4 py-3 text-right font-mono-num">{formatINR(accountingSummary.tbCredit)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'statements' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Profit &amp; Loss Statement (Generated Live)
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              <div className="py-2.5 flex justify-between">
                <span>Total Revenue</span>
                <span className="font-mono-num font-semibold">{formatINR(accountingSummary.revenues)}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span>Less: Total Operating Expenses</span>
                <span className="font-mono-num text-red-700 dark:text-red-400">
                  ({formatINR(accountingSummary.expenses)})
                </span>
              </div>
              <div className="py-3 flex justify-between font-bold">
                <span>Net Profit / (Loss)</span>
                <span
                  className={`font-mono-num ${
                    accountingSummary.netProfit >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {formatINR(accountingSummary.netProfit)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Balance Sheet (Generated Live)
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              <div className="py-2.5 flex justify-between font-semibold">
                <span>Total Assets</span>
                <span className="font-mono-num">{formatINR(accountingSummary.totalAssets)}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span>Total Liabilities</span>
                <span className="font-mono-num">{formatINR(accountingSummary.totalLiabilities)}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span>Owner Equity + Retained Net Profit</span>
                <span className="font-mono-num">{formatINR(accountingSummary.totalEquity)}</span>
              </div>
              <div className="py-3 flex justify-between font-bold text-blue-700 dark:text-blue-400">
                <span>Total Liabilities &amp; Equity</span>
                <span className="font-mono-num">
                  {formatINR(accountingSummary.totalLiabilities + accountingSummary.totalEquity)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'brs_dep' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bank Reconciliation */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Bank Reconciliation Statement (BRS)
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span>Balance as per Cash Book (₹)</span>
                <input
                  type="number"
                  value={cashBookBal}
                  onChange={(e) => setCashBookBal(Number(e.target.value))}
                  className="w-36 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>(+) Cheques Issued but Not Presented</span>
                <input
                  type="number"
                  value={chequesIssuedNotPresented}
                  onChange={(e) => setChequesIssuedNotPresented(Number(e.target.value))}
                  className="w-36 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>(-) Cheques Deposited but Not Cleared</span>
                <input
                  type="number"
                  value={chequesDepositedNotCleared}
                  onChange={(e) => setChequesDepositedNotCleared(Number(e.target.value))}
                  className="w-36 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>(-) Bank Charges Not Yet Recorded</span>
                <input
                  type="number"
                  value={bankChargesUnrecorded}
                  onChange={(e) => setBankChargesUnrecorded(Number(e.target.value))}
                  className="w-36 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
                />
              </div>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-sm font-semibold">Reconciled Pass Book Balance</span>
              <span className="text-lg font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                {formatINR(passBookBalance)}
              </span>
            </div>
          </div>

          {/* Depreciation Comparison */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Depreciation Calculator (SLM vs WDV)
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Asset Cost (₹)</label>
                <input
                  type="number"
                  value={assetCost}
                  onChange={(e) => setAssetCost(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Salvage Value (₹)</label>
                <input
                  type="number"
                  value={salvageValue}
                  onChange={(e) => setSalvageValue(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Useful Life (Years)</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={usefulLife}
                  onChange={(e) => setUsefulLife(Math.max(1, Number(e.target.value)))}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">WDV Rate (%)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={wdvRate}
                  onChange={(e) => setWdvRate(Math.max(1, Number(e.target.value)))}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
            </div>
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 font-mono-num">
              SLM Annual Depreciation: {formatINR(slmAnnualDep)} / year
            </p>
            <table className="w-full text-xs text-left border border-slate-200 dark:border-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <th className="px-2.5 py-1.5">Year</th>
                  <th className="px-2.5 py-1.5 text-right">WDV Opening</th>
                  <th className="px-2.5 py-1.5 text-right">WDV Dep</th>
                  <th className="px-2.5 py-1.5 text-right">Closing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                {wdvSchedule.map((row) => (
                  <tr key={row.year}>
                    <td className="px-2.5 py-1.5">Y{row.year}</td>
                    <td className="px-2.5 py-1.5 text-right">{formatINR(row.opening)}</td>
                    <td className="px-2.5 py-1.5 text-right">{formatINR(row.dep)}</td>
                    <td className="px-2.5 py-1.5 text-right">{formatINR(row.closing)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
