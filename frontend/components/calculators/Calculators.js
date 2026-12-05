'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, Download } from 'lucide-react';
import { SliderField, Choice, Result, Donut, CalcShell } from './kit';
import { useEnquiry } from '@/components/site/EnquiryProvider';
import { emi, schedule, eligibility, stampDuty, convertArea, AREA_UNITS, balanceTransfer, inr, inrShort } from '@/lib/finance';
import { cx } from '@/lib/format';

function LoanCta({ source, label = 'Get home loan assistance' }) {
  const { open } = useEnquiry();
  return (
    <button type="button" onClick={() => open({ source })} className="btn-gold mt-6 w-full">
      {label}
    </button>
  );
}

/* ================================================================ EMI ================================================================ */
export function EmiCalculator({ defaultAmount = 5000000, compact = false }) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const months = years * 12;
  const E = emi(amount, rate, months);
  const total = E * months;
  const interest = Math.max(0, total - amount);

  return (
    <CalcShell
      inputs={
        <>
          <SliderField label="Loan amount" prefix="₹" value={amount} onChange={setAmount} min={100000} max={100000000} step={100000} format={inrShort} />
          <SliderField label="Interest rate (p.a.)" suffix="%" value={rate} onChange={setRate} min={5} max={16} step={0.05} />
          <SliderField label="Loan tenure" suffix="yrs" value={years} onChange={setYears} min={1} max={30} step={1} />
        </>
      }
      results={
        <>
          <Result tone="dark" big label="Monthly EMI" value={inr(E)} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Result tone="dark" label="Principal" value={inrShort(amount)} />
            <Result tone="dark" label="Total interest" value={inrShort(interest)} />
          </div>
          <div className="mt-4"><Result tone="dark" label="Total payment (principal + interest)" value={inr(total)} /></div>
          {!compact && (
            <div className="mt-6">
              <Donut a={amount} b={interest} labelA="Principal" labelB="Interest" />
            </div>
          )}
          <LoanCta source="emi-calculator" />
          {!compact && <Link href="/calculators/amortization-schedule" className="mt-3 block text-center text-[13px] font-bold text-gold-300 hover:text-white">See full amortization schedule →</Link>}
        </>
      }
      note="EMI = P × r × (1+r)ⁿ / ((1+r)ⁿ − 1), where r is the monthly rate and n the number of months. Actual EMIs depend on the lender’s rate, fees and reset terms."
    />
  );
}

/* ================================================================ ELIGIBILITY ================================================================ */
export function EligibilityCalculator() {
  const [age, setAge] = useState(32);
  const [income, setIncome] = useState(120000);
  const [existing, setExisting] = useState(0);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const [job, setJob] = useState('salaried');
  const res = eligibility({ income, existingEmi: existing, rate, tenureYears: years, age, retirementAge: job === 'salaried' ? 60 : 65, foir: income >= 100000 ? 55 : 50 });
  const ok = res.loan > 0 && res.tenureYears > 0;

  return (
    <CalcShell
      inputs={
        <>
          <Choice label="Employment" value={job} onChange={setJob} options={[{ value: 'salaried', label: 'Salaried' }, { value: 'self', label: 'Self-employed' }]} />
          <SliderField label="Your age" suffix="yrs" value={age} onChange={setAge} min={21} max={64} />
          <SliderField label="Net monthly income" prefix="₹" value={income} onChange={setIncome} min={15000} max={2000000} step={1000} format={inrShort} />
          <SliderField label="Existing EMIs (monthly)" prefix="₹" value={existing} onChange={setExisting} min={0} max={1000000} step={500} format={inrShort} />
          <SliderField label="Interest rate (p.a.)" suffix="%" value={rate} onChange={setRate} min={5} max={16} step={0.05} />
          <SliderField label="Preferred tenure" suffix="yrs" value={years} onChange={setYears} min={1} max={30} />
        </>
      }
      results={
        ok ? (
          <>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-white/60">You could borrow up to</p>
            <p className="mt-1 font-display text-5xl font-extrabold text-gold-300">{inrShort(res.loan)}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Result tone="dark" label="Affordable EMI" value={inr(res.emi)} />
              <Result tone="dark" label="Tenure considered" value={`${res.tenureYears} yrs`} />
            </div>
            <div className="mt-3"><Result tone="dark" label={`Property budget (at ${Math.round(res.ltv * 100)}% LTV)`} value={inrShort(res.propertyValue)} /></div>
            <Link href={`/properties?maxPrice=${Math.round(res.propertyValue)}`} className="btn-ghost-light mt-6 w-full">View matching properties</Link>
            <LoanCta source="eligibility-calculator" label="Apply for loan assistance" />
          </>
        ) : (
          <div className="py-10 text-center">
            <p className="font-display text-2xl font-bold">Sorry, no eligible amount at these inputs</p>
            <p className="mt-3 text-white/60">Existing EMIs already use your repayment capacity, or the tenure runs past retirement age. Try a lower EMI load or a co-applicant.</p>
            <LoanCta source="eligibility-calculator" label="Talk to a loan expert" />
          </div>
        )
      }
      note="Indicative only. Lenders usually allow 50–60% of net income for all EMIs (FOIR) and cap the loan at 75–90% of the property value (RBI LTV norms). Final eligibility depends on credit score, employer and documents."
    />
  );
}

/* ================================================================ AMORTIZATION ================================================================ */
export function AmortizationSchedule() {
  const [amount, setAmount] = useState(5000000);
  const [rate, setRate] = useState(8.5);
  const [months, setMonths] = useState(240);
  const [view, setView] = useState('year');
  const data = useMemo(() => schedule(amount, rate, months), [amount, rate, months]);
  const fmtMonth = (d) => d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

  const downloadCsv = () => {
    const lines = ['Month,Date,EMI,Principal,Interest,Balance', ...data.rows.map((r) => [r.m, fmtMonth(r.date), r.emi.toFixed(2), r.principal.toFixed(2), r.interest.toFixed(2), r.balance.toFixed(2)].join(','))];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'amortization-schedule.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <CalcShell
        inputs={
          <>
            <SliderField label="Loan amount" prefix="₹" value={amount} onChange={setAmount} min={100000} max={100000000} step={100000} format={inrShort} />
            <SliderField label="Interest rate (p.a.)" suffix="%" value={rate} onChange={setRate} min={5} max={16} step={0.05} />
            <SliderField label="Term" suffix="months" value={months} onChange={setMonths} min={12} max={360} step={12} />
          </>
        }
        results={
          <>
            <Result tone="dark" big label="Monthly payment (EMI)" value={inr(data.emi)} />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Result tone="dark" label="Total interest" value={inrShort(data.totalInterest)} />
              <Result tone="dark" label="Total paid" value={inrShort(amount + data.totalInterest)} />
            </div>
            <div className="mt-6"><Donut a={amount} b={data.totalInterest} labelA="Principal" labelB="Interest" /></div>
          </>
        }
      />

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-5">
          <h3 className="text-lg font-bold">Repayment schedule</h3>
          <div className="flex items-center gap-2">
            {['year', 'month'].map((v) => (
              <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={cx('rounded-full px-4 py-2 text-[13px] font-bold', view === v ? 'bg-ink-900 text-white' : 'bg-pearl text-ink-700')}>
                {v === 'year' ? 'Yearly' : 'Monthly'}
              </button>
            ))}
            <button type="button" onClick={downloadCsv} className="btn-outline !px-4 !py-2 !text-[13px]"><Download size={14} /> CSV</button>
          </div>
        </div>
        <div className="max-h-[520px] overflow-auto">
          <table className="w-full min-w-[640px] text-right text-[14px]">
            <thead className="sticky top-0 bg-pearl text-[12px] uppercase tracking-[0.08em] text-ink-500">
              <tr>
                <th className="px-5 py-3 text-left">{view === 'year' ? 'Year' : 'Month'}</th>
                {view === 'month' && <th className="px-5 py-3">EMI</th>}
                <th className="px-5 py-3">Principal</th>
                <th className="px-5 py-3">Interest</th>
                {view === 'year' && <th className="px-5 py-3">Total paid</th>}
                <th className="px-5 py-3">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {view === 'year'
                ? data.years.map((y) => (
                    <tr key={y.year}>
                      <td className="px-5 py-3 text-left font-bold">{y.year}</td>
                      <td className="px-5 py-3">{inr(y.principal)}</td>
                      <td className="px-5 py-3">{inr(y.interest)}</td>
                      <td className="px-5 py-3">{inr(y.paid)}</td>
                      <td className="px-5 py-3 font-semibold">{inr(y.balance)}</td>
                    </tr>
                  ))
                : data.rows.map((r) => (
                    <tr key={r.m}>
                      <td className="px-5 py-2.5 text-left font-semibold">{r.m}. {fmtMonth(r.date)}</td>
                      <td className="px-5 py-2.5">{inr(r.emi)}</td>
                      <td className="px-5 py-2.5">{inr(r.principal)}</td>
                      <td className="px-5 py-2.5">{inr(r.interest)}</td>
                      <td className="px-5 py-2.5 font-semibold">{inr(r.balance)}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ================================================================ STAMP DUTY ================================================================ */
export function StampDutyCalculator() {
  const [value, setValue] = useState(10000000);
  const [area, setArea] = useState('urban');
  const [buyer, setBuyer] = useState('male');
  const r = stampDuty({ value, area, buyer });

  return (
    <CalcShell
      inputs={
        <>
          <SliderField label="Property value" prefix="₹" value={value} onChange={setValue} min={100000} max={200000000} step={100000} format={inrShort} />
          <Choice label="Location" value={area} onChange={setArea} options={[{ value: 'urban', label: 'Within municipal limits' }, { value: 'rural', label: 'Outside municipal limits' }]} />
          <Choice label="Buyer" value={buyer} onChange={setBuyer} options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'joint', label: 'Joint (male + female)' }]} />
          <p className="rounded-2xl bg-pearl p-4 text-[13px] leading-relaxed text-ink-600">
            Use the <b>higher</b> of the agreement value and the circle-rate value. Circle rates are notified by the district administration and revised periodically.
          </p>
        </>
      }
      results={
        <>
          <Result tone="dark" big label="Total stamp duty + registration" value={inr(r.total)} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Result tone="dark" label={`Stamp duty @ ${r.rate}%`} value={inr(r.duty)} />
            <Result tone="dark" label="Registration fee" value={inr(r.reg)} />
          </div>
          <LoanCta source="stamp-duty-calculator" label="Get registration assistance" />
        </>
      }
      note="Haryana rates: urban – male 7%, female 5%, joint 6%; rural – male 5%, female 3%, joint 4%. Registration fee is a fixed slab by value (maximum ₹50,000). Verify current rates on the Haryana revenue department / Jamabandi portal before registry."
    />
  );
}

/* ================================================================ BALANCE TRANSFER ================================================================ */
export function BalanceTransferCalculator() {
  const [outstanding, setOutstanding] = useState(4000000);
  const [current, setCurrent] = useState(9.5);
  const [next, setNext] = useState(8.4);
  const [years, setYears] = useState(15);
  const [fees, setFees] = useState(10000);
  const r = balanceTransfer({ outstanding, currentRate: current, newRate: next, months: years * 12, fees });
  const worth = r.net > 0;

  return (
    <CalcShell
      inputs={
        <>
          <SliderField label="Outstanding loan" prefix="₹" value={outstanding} onChange={setOutstanding} min={100000} max={100000000} step={100000} format={inrShort} />
          <SliderField label="Current interest rate" suffix="%" value={current} onChange={setCurrent} min={5} max={16} step={0.05} />
          <SliderField label="New lender’s rate" suffix="%" value={next} onChange={setNext} min={5} max={16} step={0.05} />
          <SliderField label="Remaining tenure" suffix="yrs" value={years} onChange={setYears} min={1} max={30} />
          <SliderField label="Transfer costs (fees, legal, etc.)" prefix="₹" value={fees} onChange={setFees} min={0} max={200000} step={1000} />
        </>
      }
      results={
        <>
          <Result tone="dark" big label={worth ? 'Net savings over the tenure' : 'Net cost of switching'} value={inr(Math.abs(r.net))} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Result tone="dark" label="Current EMI" value={inr(r.oldEmi)} />
            <Result tone="dark" label="New EMI" value={inr(r.newEmi)} />
            <Result tone="dark" label="Monthly saving" value={inr(r.monthly)} />
            <Result tone="dark" label="Interest saved (gross)" value={inrShort(r.gross)} />
          </div>
          <p className={cx('mt-5 rounded-2xl px-4 py-3 text-[13.5px] font-semibold', worth ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/10 text-white/70')}>
            {worth ? 'Switching looks worthwhile at these numbers.' : 'At these numbers the transfer costs outweigh the savings.'}
          </p>
          <LoanCta source="balance-transfer-calculator" label="Compare lenders with us" />
        </>
      }
      note="Assumes the same remaining tenure after transfer. Check prepayment / foreclosure terms with your current lender (floating-rate home loans to individuals carry no foreclosure charge as per RBI)."
    />
  );
}

/* ================================================================ AREA ================================================================ */
export function AreaConverter() {
  const [value, setValue] = useState(1);
  const [from, setFrom] = useState('acre');
  const [to, setTo] = useState('sqyd');
  const result = convertArea(value, from, to);
  const fmt = (n) => (Math.abs(n) >= 1 ? n.toLocaleString('en-IN', { maximumFractionDigits: 4 }) : Number(n.toPrecision(6)).toString());

  return (
    <div className="space-y-8">
      <div className="card p-6 sm:p-9">
        <div className="grid items-end gap-4 md:grid-cols-[1fr_1.2fr_auto_1.2fr]">
          <label className="block">
            <span className="field-label">Enter area</span>
            <input type="number" inputMode="decimal" className="field" value={value} min={0} onChange={(e) => setValue(Number(e.target.value) || 0)} />
          </label>
          <label className="block">
            <span className="field-label">From</span>
            <select className="field" value={from} onChange={(e) => setFrom(e.target.value)}>
              {AREA_UNITS.map((u) => <option key={u.key} value={u.key}>{u.label}</option>)}
            </select>
          </label>
          <button type="button" aria-label="Swap units" onClick={() => { setFrom(to); setTo(from); }} className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-wine-50 text-wine-700 hover:bg-wine-100">
            <ArrowLeftRight size={18} />
          </button>
          <label className="block">
            <span className="field-label">To</span>
            <select className="field" value={to} onChange={(e) => setTo(e.target.value)}>
              {AREA_UNITS.map((u) => <option key={u.key} value={u.key}>{u.label}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-8 rounded-2xl bg-gradient-to-br from-wine-800 to-ink-950 p-6 text-white">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-white/60">Result</p>
          <p className="mt-1 font-display text-4xl font-extrabold text-gold-300">{fmt(result)}</p>
          <p className="mt-1 text-white/70">{AREA_UNITS.find((u) => u.key === to)?.label}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <h3 className="border-b border-line p-5 text-lg font-bold">{fmt(value)} {AREA_UNITS.find((u) => u.key === from)?.label} equals</h3>
        <ul className="grid divide-line sm:grid-cols-2">
          {AREA_UNITS.filter((u) => u.key !== from).map((u) => (
            <li key={u.key} className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 text-[14px]">
              <span className="text-ink-600">{u.label}</span>
              <b className="text-ink-900">{fmt(convertArea(value, from, u.key))}</b>
            </li>
          ))}
        </ul>
        <p className="p-5 text-[12px] text-ink-500">Bigha, kanal and marla vary by state and district; values shown are those commonly used in Haryana.</p>
      </div>
    </div>
  );
}

const CALCULATOR_COMPONENTS = {
  'emi-calculator': EmiCalculator,
  'loan-eligibility-calculator': EligibilityCalculator,
  'amortization-schedule': AmortizationSchedule,
  'stamp-duty-calculator': StampDutyCalculator,
  'balance-transfer-calculator': BalanceTransferCalculator,
  'area-converter': AreaConverter,
};

/** Server components render a calculator by slug through this client wrapper */
export function CalculatorBySlug({ slug, ...props }) {
  const C = CALCULATOR_COMPONENTS[slug];
  return C ? <C {...props} /> : null;
}
