"use client";
import { useMemo, useState } from "react";

const formatterPrecise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const compoundOptions = [
  { label: "Daily", value: 365 },
  { label: "Monthly", value: 12 },
  { label: "Quarterly", value: 4 },
  { label: "Half-Yearly", value: 2 },
  { label: "Yearly", value: 1 },
];

const durationUnitOptions = [
  { label: "Days", value: "days" as const },
  { label: "Months", value: "months" as const },
  { label: "Years", value: "years" as const },
];

const principalMin = 1000;
const principalMax = 5000000;
const rateMin = 0;
const rateMax = 25;

export default function Page() {
  const [principal, setPrincipal] = useState(30326);
  const [rate, setRate] = useState(2.58);
  const [duration, setDuration] = useState(3);
  const [durationUnit, setDurationUnit] = useState<"days" | "months" | "years">(
    "months",
  );
  const [compoundPerYear, setCompoundPerYear] = useState(365);

  const durationMax =
    durationUnit === "days" ? 3650 : durationUnit === "months" ? 120 : 30;

  const years = useMemo(() => {
    switch (durationUnit) {
      case "days":
        return duration / 365;
      case "months":
        return duration / 12;
      default:
        return duration;
    }
  }, [duration, durationUnit]);

  const result = useMemo(() => {
    const P = principal;
    const r = rate / 100;
    const n = compoundPerYear;
    const t = years;

    const finalAmount = P * Math.pow(1 + r / n, n * t);
    const interest = finalAmount - P;

    const totalDays =
      durationUnit === "days"
        ? duration
        : durationUnit === "months"
          ? duration * 30.4375
          : duration * 365;

    const daily = totalDays > 0 ? interest / totalDays : 0;
    const monthly = totalDays > 0 ? interest / (totalDays / 30.4375) : 0;

    const effectiveYield = (Math.pow(1 + r / n, n) - 1) * 100;

    const steps = 12;
    const series: { t: number; value: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const tPoint = (t * i) / steps;
      const value = P * Math.pow(1 + r / n, n * tPoint);
      series.push({ t: tPoint, value });
    }

    return {
      finalAmount,
      interest,
      daily,
      monthly,
      effectiveYield,
      series,
    };
  }, [principal, rate, compoundPerYear, years, duration, durationUnit]);

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 px-4 py-8 sm:px-6 sm:py-12 font-[system-ui]">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <header className="mb-8 border-b border-neutral-700 pb-5 sm:mb-10 sm:pb-6">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
                Investment Projection Tool
              </p>
              <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-neutral-50 sm:text-3xl">
                Compound Interest Calculator
              </h1>
            </div>
            <div className="hidden text-right sm:block">
              <p className="text-[11px] uppercase tracking-widest text-neutral-500">
                Currency
              </p>
              <p className="font-serif text-lg font-semibold text-neutral-100">
                INR ₹
              </p>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
          {/* Inputs */}
          <section className="lg:col-span-2">
            <div className="border border-neutral-800 bg-neutral-900">
              <div className="border-b border-neutral-800 bg-neutral-900/60 px-5 py-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                  Investment Details
                </h2>
              </div>

              <div className="divide-y divide-neutral-800 px-5">
                <SliderField
                  label="Principal Amount"
                  prefix="₹"
                  min={principalMin}
                  max={principalMax}
                  step={100}
                  value={principal}
                  onChange={setPrincipal}
                />

                <SliderField
                  label="Annual Interest Rate"
                  suffix="%"
                  min={rateMin}
                  max={rateMax}
                  step={0.01}
                  value={rate}
                  onChange={setRate}
                />

                <SliderField
                  label={`Duration (${durationUnit})`}
                  min={0}
                  max={durationMax}
                  step={1}
                  value={duration}
                  onChange={(v) => setDuration(Math.round(v))}
                />

                <FieldRow label="Duration Unit">
                  <PillGroup
                    options={durationUnitOptions}
                    value={durationUnit}
                    onChange={(v) => {
                      setDurationUnit(v);
                      setDuration((d) =>
                        Math.min(
                          d,
                          v === "days" ? 3650 : v === "months" ? 120 : 30,
                        ),
                      );
                    }}
                  />
                </FieldRow>

                <FieldRow label="Compounding Frequency" last>
                  <PillGroup
                    options={compoundOptions}
                    value={compoundPerYear}
                    onChange={setCompoundPerYear}
                  />
                </FieldRow>
              </div>
            </div>
          </section>

          {/* Results */}
          <section className="lg:col-span-3">
            <div className="border border-neutral-800 bg-neutral-900">
              <div className="border-b border-neutral-800 bg-neutral-900/60 px-5 py-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                  Projected Returns
                </h2>
              </div>

              <div className="grid grid-cols-2 divide-x divide-neutral-800 border-b border-neutral-800">
                <LineItem
                  label="Interest Earned"
                  value={formatterPrecise.format(result.interest)}
                  accent
                />
                <LineItem
                  label="Final Amount"
                  value={formatterPrecise.format(result.finalAmount)}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-neutral-800">
                <SmallLineItem
                  label="Daily Earnings"
                  value={formatterPrecise.format(result.daily)}
                />
                <SmallLineItem
                  label="Monthly Earnings"
                  value={formatterPrecise.format(result.monthly)}
                />
                <SmallLineItem
                  label="Effective Annual Yield"
                  value={`${result.effectiveYield.toFixed(2)}%`}
                />
                <SmallLineItem
                  label="Nominal Rate"
                  value={`${rate.toFixed(2)}%`}
                />
              </div>

              {/* Growth chart */}
              <div className="border-t border-neutral-800 px-5 py-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                    Balance Growth Over Term
                  </h3>
                  <div className="flex items-center gap-4 text-[11px] text-neutral-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-0.5 w-3 bg-neutral-600" />
                      Principal
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-0.5 w-3 bg-emerald-500" />
                      Balance
                    </span>
                  </div>
                </div>
                <GrowthChart series={result.series} principal={principal} />
              </div>
            </div>

            {/* Formula */}
            <div className="mt-6 border border-neutral-800 bg-neutral-900 px-5 py-5">
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                Formula Reference
              </h3>
              <pre className="overflow-x-auto whitespace-pre-wrap font-serif text-sm leading-7 text-neutral-300">
                {`A = P × (1 + r / n)^(n × t)`}
              </pre>
              <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-neutral-500 sm:grid-cols-3">
                <Def term="A" desc="Final amount" />
                <Def term="P" desc="Principal" />
                <Def term="r" desc="Annual rate" />
                <Def term="n" desc="Compounds / year" />
                <Def term="t" desc="Time in years" />
                <Def term="Interest" desc="A − P" />
              </dl>
            </div>
          </section>
        </div>

        <footer className="mt-10 border-t border-neutral-700 pt-4 text-center text-[11px] text-neutral-600">
          Figures are illustrative projections and do not constitute financial
          advice.
        </footer>
      </div>
    </main>
  );
}

function FieldRow({
  label,
  children,
  last,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div className={`py-4 ${last ? "" : ""}`}>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
        {label}
      </p>
      {children}
    </div>
  );
}

function SliderField({
  label,
  prefix,
  suffix,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  prefix?: string;
  suffix?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className="py-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
          {label}
        </p>

        <div className="flex items-center gap-1 border border-neutral-700 bg-neutral-950 px-2 py-1">
          {prefix && (
            <span className="font-serif text-sm text-neutral-500">
              {prefix}
            </span>
          )}
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!Number.isNaN(v)) onChange(v);
            }}
            onBlur={(e) => {
              const v = Number(e.target.value);
              const clamped = Math.min(
                max,
                Math.max(min, Number.isNaN(v) ? min : v),
              );
              onChange(clamped);
            }}
            className="w-20 bg-transparent text-right font-serif text-base font-semibold tabular-nums text-neutral-100 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none sm:w-24"
          />
          {suffix && (
            <span className="font-serif text-sm text-neutral-500">
              {suffix}
            </span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, #10B981 0%, #10B981 ${pct}%, #262626 ${pct}%, #262626 100%)`,
        }}
        className="ledger-slider h-0.75 w-full cursor-pointer appearance-none rounded-none outline-none"
      />
    </div>
  );
}

function PillGroup<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={[
              "cursor-pointer border px-3 py-1.5 text-xs font-medium tracking-wide transition-colors",
              active
                ? "border-emerald-500 bg-emerald-500 text-neutral-950"
                : "border-neutral-700 bg-neutral-950 text-neutral-300 hover:border-neutral-500",
            ].join(" ")}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function LineItem({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="px-5 py-5">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
        {label}
      </p>
      <p
        className={[
          "mt-1.5 font-serif text-xl font-semibold tabular-nums sm:text-2xl",
          accent ? "text-emerald-500" : "text-neutral-50",
        ].join(" ")}
      >
        {value}
      </p>
    </div>
  );
}

function SmallLineItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-neutral-800 px-4 py-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
        {label}
      </p>
      <p className="mt-1 font-serif text-sm font-semibold tabular-nums text-neutral-100 sm:text-base">
        {value}
      </p>
    </div>
  );
}

function Def({ term, desc }: { term: string; desc: string }) {
  return (
    <div className="flex gap-1.5">
      <dt className="font-serif font-semibold text-neutral-300">{term}</dt>
      <dd>— {desc}</dd>
    </div>
  );
}

function GrowthChart({
  series,
  principal,
}: {
  series: { t: number; value: number }[];
  principal: number;
}) {
  const width = 600;
  const height = 220;
  const padL = 8;
  const padR = 8;
  const padT = 10;
  const padB = 24;

  const maxVal = Math.max(...series.map((s) => s.value), principal);
  const minVal = Math.min(principal, ...series.map((s) => s.value));
  const range = maxVal - minVal || 1;

  const x = (i: number) =>
    padL + (i / (series.length - 1)) * (width - padL - padR);
  const y = (v: number) =>
    padT + (1 - (v - minVal) / range) * (height - padT - padB);

  const linePath = series
    .map(
      (s, i) =>
        `${i === 0 ? "M" : "L"} ${x(i).toFixed(2)} ${y(s.value).toFixed(2)}`,
    )
    .join(" ");

  const areaPath =
    linePath +
    ` L ${x(series.length - 1).toFixed(2)} ${(height - padB).toFixed(2)}` +
    ` L ${x(0).toFixed(2)} ${(height - padB).toFixed(2)} Z`;

  const principalY = y(principal);
  const gridLines = 4;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-105"
        preserveAspectRatio="none"
        role="img"
        aria-label="Growth of balance over the investment term"
      >
        {Array.from({ length: gridLines + 1 }).map((_, i) => {
          const gy = padT + (i / gridLines) * (height - padT - padB);
          return (
            <line
              key={i}
              x1={padL}
              x2={width - padR}
              y1={gy}
              y2={gy}
              stroke="#262626"
              strokeWidth={1}
            />
          );
        })}

        <line
          x1={padL}
          x2={width - padR}
          y1={principalY}
          y2={principalY}
          stroke="#525252"
          strokeWidth={1}
          strokeDasharray="4 3"
        />

        <path d={areaPath} fill="#10B981" fillOpacity={0.12} stroke="none" />
        <path d={linePath} fill="none" stroke="#10B981" strokeWidth={2} />

        <circle
          cx={x(series.length - 1)}
          cy={y(series[series.length - 1].value)}
          r={3.5}
          fill="#10B981"
        />

        <text x={padL} y={height - 6} fontSize="10" fill="#737373">
          Start
        </text>
        <text
          x={width - padR}
          y={height - 6}
          fontSize="10"
          fill="#737373"
          textAnchor="end"
        >
          Maturity
        </text>
      </svg>
    </div>
  );
}
