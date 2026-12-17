
"use client";

import { useState, useRef } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const API_URL = "http://127.0.0.1:8002/individuals";
const PREDICTION_URL = "http://127.0.0.1:8002/predictions";

function formatMoney(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) {
    return "Not available";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatNumber(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) {
    return "Not available";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatRatio(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) {
    return "Not available";
  }

  return `${Number(value).toFixed(2)}x`;
}

function formatMonth(value) {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

function formatCompactMoney(value) {
  if (value == null || !Number.isFinite(Number(value))) return "";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value));
}

function MetricCard({ label, value, description }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      <p className="mt-4 font-[var(--font-playfair)] text-3xl font-normal tracking-tight text-slate-800">
        {value}
      </p>
      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  );
}

export default function InvestigationPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [profile, setProfile] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [predictionError, setPredictionError] = useState("");
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const profileRef = useRef(null);

  async function searchProfiles(e) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setProfile(null);
    setPrediction(null);
    setPredictionError("");

    try {
      const response = await fetch(
        `${API_URL}/search?q=${encodeURIComponent(query)}`
      );

      if (!response.ok) throw new Error("Search request failed");

      const data = await response.json();
      setResults(data);

      if (data.length === 0) {
        setError("No matching profiles found.");
      }
    } catch {
      setError("Unable to search profiles. Check the backend connection.");
    } finally {
      setLoading(false);
    }
  }

  async function openProfile(profileId) {
    setLoading(true);
    setError("");
    setProfile(null);
    setPrediction(null);
    setPredictionError("");

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(profileId)}`
      );

      if (!response.ok) throw new Error("Profile not found");

      const data = await response.json();
      setProfile(data);

      setPredictionLoading(true);

      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          throw new Error("Please log in again to access ML predictions.");
        }

        const predictionResponse = await fetch(
          `${PREDICTION_URL}/${encodeURIComponent(profileId)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!predictionResponse.ok) {
          const errorData = await predictionResponse.json();
          throw new Error(
            errorData.detail || "Unable to generate ML prediction."
          );
        }

        const predictionData = await predictionResponse.json();
        setPrediction(predictionData);
      } catch (err) {
        setPredictionError(err.message);
      } finally {
        setPredictionLoading(false);
      }

      setTimeout(() => {
        profileRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);

    } catch {
      setError("Unable to load this profile.");
    } finally {
      setLoading(false);
    }
  }

  const withdrawalsByMonth = new Map(
    (profile?.monthly_withdrawals || []).map(({ month, amount }) => [
      month,
      amount,
    ])
  );
  const monthlyTrend = (profile?.monthly_deposits || [])
    .map(({ month, amount }) => ({
      month,
      deposits: amount,
      withdrawals: withdrawalsByMonth.get(month) ?? null,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));

  return (
    <div className="space-y-7">

      <section>
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-blue-600">
          Profile Analysis
        </p>
        <h1 className="mt-2 font-[var(--font-playfair)] text-4xl font-normal text-slate-900">
          Individual Investigation
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Search and examine individual financial profiles and their associated indicators.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-[var(--font-playfair)] text-xl font-normal text-slate-900">
          Search Profiles
        </h2>

        <form onSubmit={searchProfiles} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Profile ID, country or region..."
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:bg-white"
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-600 px-7 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {error && (
          <p className="mt-4 text-sm text-rose-600">{error}</p>
        )}

        {results.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="p-3">Profile ID</th>
                  <th className="p-3">Country</th>
                  <th className="p-3">Region</th>
                  <th className="p-3">Risk Score</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {results.map((item) => (
                  <tr key={item.individual_id} className="text-xs text-slate-600 hover:bg-blue-50/40">
                    <td className="p-3 font-medium text-slate-800">
                      {item.individual_id}
                    </td>
                    <td className="p-3">{item.country_name}</td>
                    <td className="p-3">{item.region_name}</td>
                    <td className="p-3">
                      {Number(item.risk_score || 0).toFixed(2)}
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => openProfile(item.individual_id)}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        View Profile →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {profile && (
        <div ref={profileRef} className="scroll-mt-6 space-y-7">

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-blue-600">
                  Individual Profile
                </p>
                <h2 className="mt-2 font-[var(--font-playfair)] text-3xl font-normal text-slate-900">
                  {profile.profile_id}
                </h2>
              </div>

              <span className="w-fit rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs text-blue-700">
                Synthetic data · For review
              </span>
            </div>

            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Occupation", profile.occupation],
                ["Country", profile.country],
                ["Region", profile.region],
                ["Region type", profile.region_type],
                ["Profile created", profile.profile_created_year],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {value ?? "Not available"}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="font-[var(--font-playfair)] text-xl font-normal text-slate-900">
                Financial Overview
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Values reported in the source dataset.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Declared Monthly Income"
              value={formatMoney(profile.income)}
              description="Declared income · USD"
            />
            <MetricCard
              label="Average Monthly Deposits"
              value={formatMoney(profile.average_monthly_deposits_usd)}
              description="Dataset average · USD"
            />
            <MetricCard
              label="Maximum Monthly Deposit"
              value={formatMoney(profile.max_monthly_deposit_usd)}
              description="Highest reported month · USD"
            />
            <MetricCard
              label="Total Deposits"
              value={formatMoney(profile.total_deposits)}
              description="Reported total · USD"
            />
            <MetricCard
              label="Total Withdrawals"
              value={formatMoney(profile.total_withdrawals)}
              description="Reported total · USD"
            />
            <MetricCard
              label="Transactions"
              value={formatNumber(profile.transaction_count)}
              description="Reported transaction count"
            />
            <MetricCard
              label="Deposit-to-Income Ratio"
              value={formatRatio(profile.deposit_to_income_ratio)}
              description="Dataset-provided ratio"
            />
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="font-[var(--font-playfair)] text-xl font-normal text-slate-900">
                Assets &amp; Business Information
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Property and company details as recorded in the dataset.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <MetricCard
                label="Properties"
                value={formatNumber(profile.property_count)}
                description="Reported property count"
              />
              <MetricCard
                label="Total Property Value"
                value={formatMoney(profile.property_value)}
                description="Reported value · USD"
              />
              <MetricCard
                label="Average Property Value"
                value={formatMoney(profile.average_property_value_usd)}
                description="Reported average · USD"
              />
              <MetricCard
                label="Companies"
                value={formatNumber(profile.company_count)}
                description="Reported company count"
              />
              <MetricCard
                label="Foreign-Registered Companies"
                value={formatNumber(profile.foreign_company_count)}
                description="Contextual dataset information"
              />
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="font-[var(--font-playfair)] text-xl font-normal text-slate-900">
                Transaction Behaviour
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Monthly reported activity from January 2024 through December 2025.
              </p>
            </div>
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <MetricCard
                label="Unique Transaction Channels"
                value={formatNumber(profile.unique_transaction_channels)}
                description="Distinct channels in the dataset"
              />
              <MetricCard
                label="Unique Counterparty Countries"
                value={formatNumber(profile.unique_counterparty_countries)}
                description="Distinct countries in the dataset"
              />
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-800">
                Monthly Deposits &amp; Withdrawals
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Monthly amounts in USD, ordered chronologically.
              </p>
              {monthlyTrend.length > 0 ? (
                <div className="mt-5 h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={monthlyTrend}
                      margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
                    >
                      <CartesianGrid
                        stroke="#e2e8f0"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="month"
                        tickFormatter={formatMonth}
                        interval={2}
                        tick={{ fontSize: 10, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={formatCompactMoney}
                        tick={{ fontSize: 10, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                        width={78}
                      />
                      <Tooltip
                        labelFormatter={formatMonth}
                        formatter={(value, name) => [formatMoney(value), name]}
                      />
                      <Legend wrapperStyle={{ fontSize: "11px" }} />
                      <Line
                        type="monotone"
                        dataKey="deposits"
                        name="Deposits"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={false}
                        connectNulls={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="withdrawals"
                        name="Withdrawals"
                        stroke="#0891b2"
                        strokeWidth={2}
                        dot={false}
                        connectNulls={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                  Monthly transaction data is not available for this profile.
                </p>
              )}
            </div>
          </section>

          {/* Random Forest ML Prediction */}
          <section className="rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-blue-600">
                  Machine Learning Analysis
                </p>
                <h2 className="mt-2 font-[var(--font-playfair)] text-2xl font-normal text-slate-900">
                  Random Forest Prediction
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Individual-level classification generated by the trained ML model.
                </p>
              </div>

              <span className="w-fit rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-700">
                Random Forest v1
              </span>
            </div>

            {predictionLoading && (
              <p className="mt-6 text-sm text-slate-500">
                Generating machine learning prediction...
              </p>
            )}

            {predictionError && (
              <p className="mt-6 rounded-lg border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
                {predictionError}
              </p>
            )}

            {prediction && (
              <div className="mt-6 grid gap-5 md:grid-cols-3">

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">
                    ML Classification
                  </p>
                  <p className={`mt-3 font-[var(--font-playfair)] text-2xl font-normal ${
                    prediction.predicted_label === 1
                      ? "text-amber-700"
                      : "text-emerald-700"
                  }`}>
                    {prediction.predicted_class}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Classification against the synthetic training cohort · label {prediction.predicted_label}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">
                    Predicted-Class Probability
                  </p>
                  <p className="mt-3 font-[var(--font-playfair)] text-3xl font-normal text-slate-800">
                    {prediction.confidence_percentage}%
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Model output; not a calibrated measure of certainty
                  </p>
                </div>

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">
                    Model
                  </p>
                  <p className="mt-3 font-[var(--font-playfair)] text-2xl font-normal text-slate-800">
                    {prediction.model_name}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Version: {prediction.model_version}
                  </p>
                </div>

                <div className="md:col-span-3 rounded-lg border border-blue-100 bg-blue-50/60 p-4">
                  <p className="text-xs font-medium text-blue-800">
                    Model Interpretation
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {prediction.predicted_label === 1
                      ? "The model classified this profile as similar to the synthetic pattern cohort represented in its training data."
                      : "The model classified this profile as similar to the baseline cohort represented in its training data."}
                  </p>
                </div>

                <div className="md:col-span-3 text-xs leading-5 text-slate-500">
                  {prediction.disclaimer}
                </div>
              </div>
            )}
          </section>

          <section>
            <div className="mb-4">
              <h2 className="font-[var(--font-playfair)] text-xl font-normal text-slate-900">
                Financial Intelligence &amp; Risk Evidence
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Dataset-provided indicators are separate from the Random Forest classification above.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-[var(--font-playfair)] text-lg font-normal text-slate-900">
                    Existing Dataset Risk Indicators
                  </h3>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                    Source dataset
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Existing risk score
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-slate-800">
                      {formatNumber(profile.risk_score)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Dataset risk band: {profile.risk_band ?? "Not available"}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Synthetic pattern label
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {profile.synthetic_pattern_label == null
                        ? "Not available"
                        : Number(profile.synthetic_pattern_label) === 1
                          ? "Pattern cohort"
                          : "Baseline cohort"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Dataset label; not an independent assessment
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Dataset explanation
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {profile.risk_explanation ?? "No dataset explanation available."}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-[var(--font-playfair)] text-lg font-normal text-slate-900">
                  Rule-Based Findings
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  No separate rule-based detection engine is currently implemented, so no threshold findings are reported.
                </p>
                <p className="mt-4 rounded-lg border border-blue-100 bg-blue-50/70 p-4 text-xs leading-5 text-blue-800">
                  Company and foreign-registration details are shown as context only and are not treated as suspicious findings.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      <section className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <p className="text-xs leading-5 text-blue-800">
          All profiles are fictional academic demonstration records. Risk scores,
          synthetic pattern indicators and ML predictions are not evidence of
          corruption or criminal activity.
        </p>
      </section>
    </div>
  );
}
