
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const API_URL = "http://127.0.0.1:8002/regions/overview";

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value || 0);
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value || 0);
}


function KpiCard({ label, value, description, icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">

      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
          {label}
        </p>

        <div className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm ${color}`}>
          {icon}
        </div>
      </div>

      <p className="mt-6 font-[var(--font-playfair)] text-4xl font-normal tracking-tight text-slate-800">
        {value}
      </p>

      <p className="mt-3 text-xs font-normal tracking-wide text-slate-500">
        {description}
      </p>

    </div>
  );
}


function ChartCard({ title, subtitle, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="font-[var(--font-playfair)] text-base font-normal text-slate-900">
          {title}
        </h2>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

function RiskBadge({ score }) {
  let style = "bg-emerald-50 text-emerald-700";

  if (score >= 20) {
    style = "bg-rose-50 text-rose-700";
  } else if (score >= 10) {
    style = "bg-amber-50 text-amber-700";
  }

  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${style}`}>
      {Number(score || 0).toFixed(2)}
    </span>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
      <p className="mb-2 text-xs font-bold text-slate-800">{label}</p>
      {payload.map((item, index) => (
        <p key={index} className="text-xs text-slate-600">
          {item.name}:{" "}
          {item.name?.toLowerCase().includes("risk")
            ? Number(item.value).toFixed(2)
            : formatMoney(item.value)}
        </p>
      ))}
    </div>
  );
}

export default function RegionsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("average_risk");

  async function fetchRegionalData() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(
        "Unable to load regional data. Make sure the backend is running on port 8002."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRegionalData();
  }, []);

  const summary = data?.summary;
  const countries = data?.countries || [];
  const regions = data?.regions || [];

  const countryChartData = useMemo(() => {
    return [...countries]
      .sort((a, b) => b.total_deposits - a.total_deposits)
      .slice(0, 8)
      .map((country) => ({
        country: country.country_name,
        deposits: country.total_deposits,
        withdrawals: country.total_withdrawals,
      }));
  }, [countries]);

  const riskChartData = useMemo(() => {
    return [...regions]
      .sort((a, b) => b.average_risk - a.average_risk)
      .slice(0, 10)
      .map((region) => ({
        region: region.region_name,
        risk: region.average_risk,
      }));
  }, [regions]);

  const filteredRegions = useMemo(() => {
    return [...regions]
      .filter((region) =>
        `${region.region_name} ${region.country_name}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === "profiles") {
          return b.profiles - a.profiles;
        }

        if (sortBy === "deposits") {
          return b.total_deposits - a.total_deposits;
        }

        return b.average_risk - a.average_risk;
      });
  }, [regions, search, sortBy]);

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
        <p className="mt-4 text-sm font-semibold text-slate-600">
          Loading regional intelligence...
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Connecting to the financial analysis dataset
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <h2 className="font-[var(--font-jakarta)] text-lg font-bold text-slate-900">
          Unable to load regional intelligence
        </h2>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <button
          onClick={fetchRegionalData}
          className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">
            Geographical Analysis
          </p>

          <h1 className="mt-2 font-[var(--font-jakarta)] text-3xl font-extrabold tracking-tight text-slate-900">
            Regional Intelligence
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-slate-500">
            Analyze geographical financial activity, compare countries,
            and examine regional risk indicators.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-semibold text-emerald-700">
            Dataset Connected
          </span>
        </div>
      </section>

      {/* KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Profiles Analyzed"
          value={formatNumber(summary.total_profiles)}
          description="Individual records in dataset"
          icon="PR"
          color="bg-blue-50 text-blue-700"
        />

        <KpiCard
          label="Countries Covered"
          value={formatNumber(summary.total_countries)}
          description="Countries represented"
          icon="GL"
          color="bg-indigo-50 text-indigo-700"
        />

        <KpiCard
          label="Regions Covered"
          value={formatNumber(summary.total_regions)}
          description="Geographical regions analyzed"
          icon="RG"
          color="bg-cyan-50 text-cyan-700"
        />

        <KpiCard
          label="Synthetic Flagged"
          value={formatNumber(summary.flagged_profiles)}
          description="Profiles in planted pattern cohort"
          icon="FL"
          color="bg-rose-50 text-rose-700"
        />
      </section>

      {/* Financial summary */}
      <section className="grid gap-4 md:grid-cols-3">

        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Total Deposits
          </p>

          <p className="mt-5 font-[var(--font-playfair)] text-3xl font-normal tracking-tight text-slate-800">
            {formatMoney(summary.total_deposits_usd)}
          </p>

          <p className="mt-3 text-xs font-normal tracking-wide text-slate-400">
            Aggregated across all profiles · USD
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Total Withdrawals
          </p>

          <p className="mt-5 font-[var(--font-playfair)] text-3xl font-normal tracking-tight text-slate-800">
            {formatMoney(summary.total_withdrawals_usd)}
          </p>

          <p className="mt-3 text-xs font-normal tracking-wide text-slate-400">
            Aggregated across all profiles · USD
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Average Risk Score
          </p>

          <p className="mt-5 font-[var(--font-playfair)] text-3xl font-light tracking-tight text-slate-800">
            {Number(summary.average_risk_score || 0).toFixed(2)}
          </p>

          <p className="mt-3 text-xs font-normal tracking-wide text-slate-400">
            Average dataset risk score
          </p>
        </div>

      </section>


      {/* Country comparison chart */}
      <section className="grid gap-5 xl:grid-cols-2">
        <ChartCard
          title="Country Financial Comparison"
          subtitle="Top 8 countries by aggregated deposits"
        >
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={countryChartData}
                margin={{ top: 5, right: 10, left: 10, bottom: 55 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="country"
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatMoney}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  width={75}
                />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar
                  dataKey="deposits"
                  name="Deposits"
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="withdrawals"
                  name="Withdrawals"
                  fill="#67c8e8"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Regional Risk Comparison"
          subtitle="10 regions with the highest average risk scores"
        >
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={riskChartData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 15, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="region"
                  width={90}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [
                    Number(value).toFixed(2),
                    "Average risk",
                  ]}
                />
                <Bar
                  dataKey="risk"
                  name="Average Risk"
                  fill="#3985dc"
                  radius={[0, 5, 5, 0]}
                  barSize={17}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </section>

      {/* Regional data table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-[var(--font-jakarta)] text-base font-bold text-slate-900">
              Regional Data Explorer
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Explore and compare geographical financial indicators.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search region or country..."
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white"
            />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
            >
              <option value="average_risk">Sort by risk</option>
              <option value="profiles">Sort by profiles</option>
              <option value="deposits">Sort by deposits</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Region</th>
                <th className="px-5 py-4">Country</th>
                <th className="px-5 py-4 text-right">Profiles</th>
                <th className="px-5 py-4 text-right">Average Risk</th>
                <th className="px-5 py-4 text-right">Deposits</th>
                <th className="px-5 py-4 text-right">Flagged</th>
                <th className="px-5 py-4 text-right">Indicator Rate</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredRegions.map((region, index) => (
                <tr
                  key={`${region.country_name}-${region.region_name}-${index}`}
                  className="transition hover:bg-blue-50/40"
                >
                  <td className="px-5 py-4 text-xs font-semibold text-slate-800">
                    {region.region_name}
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-600">
                    {region.country_name}
                  </td>

                  <td className="px-5 py-4 text-right text-xs tabular-nums text-slate-600">
                    {formatNumber(region.profiles)}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <RiskBadge score={region.average_risk} />
                  </td>

                  <td className="px-5 py-4 text-right text-xs tabular-nums text-slate-600">
                    {formatMoney(region.total_deposits)}
                  </td>

                  <td className="px-5 py-4 text-right text-xs font-semibold text-slate-700">
                    {formatNumber(region.flagged_profiles)}
                  </td>

                  <td className="px-5 py-4 text-right text-xs tabular-nums text-slate-600">
                    {region.indicator_rate == null
                      ? "—"
                      : `${Number(region.indicator_rate).toFixed(2)}%`}
                  </td>
                </tr>
              ))}

              {filteredRegions.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No matching regions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
          Showing {filteredRegions.length} of {regions.length} regions
        </div>
      </section>

      {/* Disclaimer */}
      <section className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <p className="text-xs font-bold text-blue-900">
          Analytical Disclaimer
        </p>
        <p className="mt-1 text-xs leading-5 text-blue-800/80">
          All records and regional indicators in this academic demonstration
          are synthetic. Flagged profiles represent planted data patterns,
          not verified corruption or criminal activity. Risk scores are
          indicators for further review, not evidence of wrongdoing.
        </p>
      </section>
    </div>
  );
}
