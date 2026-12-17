
"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const API_URL = "http://127.0.0.1:8002/metrics/overview";

function MetricCard({ label, value, description }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      <p className="mt-5 font-[var(--font-playfair)] text-4xl font-normal tracking-tight text-slate-800">
        {value}
      </p>
      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  );
}

export default function MetricsPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchMetrics() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Metrics API request failed");
      }

      const result = await response.json();
      setMetrics(result);
    } catch {
      setError("Unable to load model evaluation results.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        Loading model evaluation...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
        <p className="text-sm text-rose-600">{error}</p>
        <button
          onClick={fetchMetrics}
          className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const metricData = [
    { name: "Accuracy", value: metrics.accuracy * 100 },
    { name: "Precision", value: metrics.precision * 100 },
    { name: "Recall", value: metrics.recall * 100 },
    { name: "F1 Score", value: metrics.f1_score * 100 },
    { name: "ROC-AUC", value: metrics.auc_score * 100 },
  ];

  const matrix = metrics.confusion_matrix;

  return (
    <div className="space-y-7">

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-blue-600">
            Machine Learning Analytics
          </p>

          <h1 className="mt-2 font-[var(--font-playfair)] text-4xl font-normal text-slate-900">
            Model Performance
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Evaluation results and performance analysis of the trained model.
          </p>
        </div>

        <span className="w-fit rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-700">
          Model Evaluated
        </span>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Current Model
            </p>
            <h2 className="mt-2 font-[var(--font-playfair)] text-2xl font-normal text-slate-900">
              {metrics.model_name}
            </h2>
          </div>

          <div className="text-xs text-slate-500">
            <p>Training records: {metrics.training_records}</p>
            <p className="mt-1">Testing records: {metrics.test_records}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Accuracy"
          value={`${(metrics.accuracy * 100).toFixed(2)}%`}
          description="Overall correct predictions"
        />
        <MetricCard
          label="Precision"
          value={`${(metrics.precision * 100).toFixed(2)}%`}
          description="Correct positive predictions"
        />
        <MetricCard
          label="Recall"
          value={`${(metrics.recall * 100).toFixed(2)}%`}
          description="Actual positives identified"
        />
        <MetricCard
          label="F1 Score"
          value={`${(metrics.f1_score * 100).toFixed(2)}%`}
          description="Balance of precision and recall"
        />
        <MetricCard
          label="ROC-AUC"
          value={`${(metrics.auc_score * 100).toFixed(2)}%`}
          description="Class separation performance"
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-[var(--font-playfair)] text-xl font-normal text-slate-900">
            Evaluation Metrics
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Comparison of model evaluation scores
          </p>

          <div className="mt-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metricData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
                <Bar dataKey="value" name="Score" fill="#3985dc" radius={[5, 5, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-[var(--font-playfair)] text-xl font-normal text-slate-900">
            Confusion Matrix
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Actual versus predicted classifications
          </p>

          <div className="mt-7">
            <div className="mb-3 grid grid-cols-[90px_1fr_1fr] gap-2 text-center text-xs text-slate-500">
              <div />
              <div>Predicted 0</div>
              <div>Predicted 1</div>
            </div>

            {matrix.map((row, rowIndex) => (
              <div key={rowIndex} className="mb-2 grid grid-cols-[90px_1fr_1fr] gap-2 text-center">
                <div className="flex items-center text-xs text-slate-500">
                  Actual {rowIndex}
                </div>

                {row.map((value, colIndex) => (
                  <div
                    key={colIndex}
                    className={`flex h-20 items-center justify-center rounded-lg font-[var(--font-playfair)] text-2xl font-normal ${
                      rowIndex === colIndex
                        ? "bg-blue-100 text-blue-900"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {value}
                  </div>
                ))}
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs text-slate-400">
            Class 0: Other records · Class 1: Synthetic pattern cohort
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Features Used
          </p>
          <p className="mt-3 font-[var(--font-playfair)] text-3xl font-normal text-slate-800">
            {metrics.features_used.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Numerical input variables used for training
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Training Algorithm
          </p>
          <p className="mt-3 font-[var(--font-playfair)] text-xl font-normal text-slate-800">
            Random Forest Classifier
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Ensemble learning with 200 decision trees
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <p className="text-xs leading-5 text-blue-800">
          These metrics evaluate detection of planted synthetic patterns in an
          academic dataset. They do not measure the detection of real-world
          corruption or establish wrongdoing by any individual.
        </p>
      </section>

    </div>
  );
}
