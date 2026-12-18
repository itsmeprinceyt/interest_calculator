"use client";
import { useId, useMemo, useSyncExternalStore } from "react";

const formatterPrecise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

type DurationUnit = "days" | "months" | "years";

type Settings = {
  principal: number;
  rate: number;
  duration: number;
  durationUnit: DurationUnit;
  compoundPerYear: number;
};

const compoundOptions: { label: string; value: number }[] = [
  { label: "Daily", value: 365 },
  { label: "Monthly", value: 12 },
  { label: "Quarterly", value: 4 },
  { label: "Half-Yearly", value: 2 },
  { label: "Yearly", value: 1 },
];

const durationUnitOptions: { label: string; value: DurationUnit }[] = [
  { label: "Days", value: "days" },
  { label: "Months", value: "months" },
  { label: "Years", value: "years" },
];

const principalMin = 1000;
const principalMax = 5000000;
const rateMin = 0;
const rateMax = 25;

const DEFAULTS: Settings = {
  principal: 30326,
  rate: 2.58,
  duration: 3,
  durationUnit: "months",
  compoundPerYear: 365,
};

const STORAGE_KEY = "interest-calculator:settings:v1";

function durationMaxFor(unit: DurationUnit) {
  return unit === "days" ? 3650 : unit === "months" ? 120 : 30;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Validate and clamp stored settings so corrupt/old data can never break the UI. */
function sanitizeSettings(input: unknown): Settings {
  if (!input || typeof input !== "object") return DEFAULTS;
  const raw = input as Partial<Record<keyof Settings, unknown>>;

  const numberOr = (value: unknown, fallback: number) =>
    typeof value === "number" && Number.isFinite(value) ? value : fallback;

  const durationUnit = durationUnitOptions.some(
    (o) => o.value === raw.durationUnit,
  )
    ? (raw.durationUnit as DurationUnit)
    : DEFAULTS.durationUnit;

  const compoundPerYear = compoundOptions.some(
    (o) => o.value === raw.compoundPerYear,
  )
    ? (raw.compoundPerYear as number)
    : DEFAULTS.compoundPerYear;

  return {
    principal: clamp(
      numberOr(raw.principal, DEFAULTS.principal),
      principalMin,
      principalMax,
    ),
    rate: clamp(numberOr(raw.rate, DEFAULTS.rate), rateMin, rateMax),
    duration: Math.round(
      clamp(
        numberOr(raw.duration, DEFAULTS.duration),
        0,
        durationMaxFor(durationUnit),
      ),
    ),
    durationUnit,
    compoundPerYear,
  };
}

/**
 * Tiny localStorage-backed store so settings survive reloads and stay in sync
 * across open tabs. useSyncExternalStore keeps SSR hydration consistent: the
 * server renders DEFAULTS, then the client swaps in saved values after mount.
 */
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined = undefined;
let cachedSettings: Settings = DEFAULTS;

function readStorage(): { raw: string | null } {
  try {
    return { raw: window.localStorage.getItem(STORAGE_KEY) };
  } catch {
    return { raw: null };
  }
}

function parseStored(raw: string | null): Settings {
  if (!raw) return DEFAULTS;
  try {
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return DEFAULTS;
  }
}

function getSettingsSnapshot(): Settings {
  const { raw } = readStorage();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSettings = parseStored(raw);
  }
  return cachedSettings;
}

function getServerSnapshot(): Settings {
  return DEFAULTS;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep multiple open tabs in sync.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function emitChange() {
  for (const listener of listeners) listener();
}

function saveSettings(next: Settings) {
  cachedSettings = next;
  cachedRaw = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  } catch {
    // Ignore storage failures (private mode, quota exceeded, etc.)
  }
  emitChange();
}

function clearSavedSettings() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
  cachedRaw = null;
  cachedSettings = DEFAULTS;
  emitChange();
}

function isDefaultSettings(s: Settings) {
  return (
    s.principal === DEFAULTS.principal &&
    s.rate === DEFAULTS.rate &&
    s.duration === DEFAULTS.duration &&
    s.durationUnit === DEFAULTS.durationUnit &&
    s.compoundPerYear === DEFAULTS.compoundPerYear
  );
}

export default function Calculator() {
  const settings = useSyncExternalStore(
    subscribe,
    getSettingsSnapshot,
    getServerSnapshot,
  );

  const update = (
    patch: Partial<Settings> | ((current: Settings) => Partial<Settings>),
  ) => {
    const next = {
      ...settings,
      ...(typeof patch === "function" ? patch(settings) : patch),
    };
    saveSettings(next);
  };

  const resetSettings = () => {
    clearSavedSettings();
  };

  const { principal, rate, duration, durationUnit, compoundPerYear } =
    settings;
  const durationMax = durationMaxFor(durationUnit);
  const atDefaults = isDefaultSettings(settings);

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
    <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
      {/* Inputs */}
      <section className="min-w-0 lg:col-span-2" aria-label="Investment details">
        <div className="border border-neutral-800 bg-neutral-900">
          <div className="flex items-center justify-between gap-3 border-b border-neutral-800 bg-neutral-900/60 px-4 py-2.5 sm:px-5 sm:py-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
              Investment Details
            </h2>
            <button
              type="button"
              onClick={resetSettings}
              disabled={atDefaults}
              title="Reset all settings to defaults"
              className="inline-flex min-h-8 shrink-0 items-center gap-1.5 border border-neutral-700 bg-neutral-950 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-300 transition-colors hover:border-neutral-500 hover:text-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-neutral-700 disabled:hover:text-neutral-300"
            >
              <ResetIcon />
              Reset
            </button>
          </div>

          <div className="divide-y divide-neutral-800 px-4 sm:px-5">
            <SliderField
              label="Principal Amount"
              prefix="₹"
              min={principalMin}
              max={principalMax}
              step={100}
              value={principal}
              onChange={(v) => update({ principal: v })}
            />

            <SliderField
              label="Annual Interest Rate"
              suffix="%"
              min={rateMin}
              max={rateMax}
              step={0.01}
              value={rate}
              onChange={(v) => update({ rate: v })}
            />

            <SliderField
              label={`Duration (${durationUnit})`}
              min={0}
              max={durationMax}
              step={1}
              value={duration}
              onChange={(v) => update({ duration: Math.round(v) })}
            />

            <FieldRow label="Duration Unit">
              <PillGroup
                options={durationUnitOptions}
                value={durationUnit}
                onChange={(v) =>
                  update((current) => ({
                    durationUnit: v,
                    duration: Math.min(current.duration, durationMaxFor(v)),
                  }))
                }
              />
            </FieldRow>

            <FieldRow label="Compounding Frequency">
              <PillGroup
                options={compoundOptions}
                value={compoundPerYear}
                onChange={(v) => update({ compoundPerYear: v })}
              />
            </FieldRow>
          </div>

          <p className="border-t border-neutral-800 px-4 py-2.5 text-[10px] text-neutral-500 sm:px-5">
            Your inputs are saved automatically in this browser.
          </p>
        </div>
      </section>

      {/* Results */}
      <section className="min-w-0 lg:col-span-3" aria-label="Projected returns">
        <div className="border border-neutral-800 bg-neutral-900">
          <div className="border-b border-neutral-800 bg-neutral-900/60 px-4 py-3 sm:px-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
              Projected Returns
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-px bg-neutral-800 sm:grid-cols-2">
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

          <div className="grid grid-cols-2 gap-px bg-neutral-800 sm:grid-cols-4">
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
          <div className="border-t border-neutral-800 px-4 py-5 sm:px-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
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
        <div className="mt-6 border border-neutral-800 bg-neutral-900 px-4 py-5 sm:px-5">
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
  );
}

function ResetIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="square"
      aria-hidden="true"
      className="shrink-0"
    >
      <polyline points="3 4 3 10 9 10" />
      <path d="M4.5 15a8 8 0 1 0 1.6-7.5L3 10" />
    </svg>
  );
}

function FieldRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-4">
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
  const id = useId();
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className="py-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
        <label
          htmlFor={id}
          className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400"
        >
          {label}
        </label>

        <div className="flex shrink-0 items-center gap-1 border border-neutral-700 bg-neutral-950 px-2 py-1 focus-within:border-emerald-500">
          {prefix && (
            <span className="font-serif text-sm text-neutral-500">
              {prefix}
            </span>
          )}
          <input
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={value}
            aria-label={`${label} value`}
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
            className="ledger-number w-20 bg-transparent text-right font-serif text-base font-semibold tabular-nums text-neutral-100 outline-none sm:w-24"
          />
          {suffix && (
            <span className="font-serif text-sm text-neutral-500">
              {suffix}
            </span>
          )}
        </div>
      </div>

      <div className="relative flex h-6 items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2"
          style={{
            background: `linear-gradient(to right, #10B981 0%, #10B981 ${pct}%, #262626 ${pct}%, #262626 100%)`,
          }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="ledger-slider relative z-10 h-6 w-full"
        />
      </div>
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
    <div className="flex flex-wrap gap-1.5" role="group">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={[
              "min-h-9 cursor-pointer border px-3 py-1.5 text-xs font-medium tracking-wide transition-colors",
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
    <div className="min-w-0 bg-neutral-900 px-4 py-4 sm:px-5 sm:py-5">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
        {label}
      </p>
      <p
        className={[
          "mt-1.5 break-words font-serif text-xl font-semibold tabular-nums sm:text-2xl",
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
    <div className="min-w-0 bg-neutral-900 px-3 py-3.5 sm:px-4 sm:py-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
        {label}
      </p>
      <p className="mt-1 break-words font-serif text-sm font-semibold tabular-nums text-neutral-100 sm:text-base">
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
  const padB = 10;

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
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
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
          r={4}
          fill="#10B981"
        />
      </svg>
      <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider text-neutral-500">
        <span>Start</span>
        <span>Maturity</span>
      </div>
    </div>
  );
}
