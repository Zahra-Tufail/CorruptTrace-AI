
"use client";

import Link from "next/link";

function ModuleIcon({ type }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  const icons = {
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5M4 19h17" />
        <path d="m7 15 4-4 3 2 6-7" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  };

  return <svg {...common}>{icons[type]}</svg>;
}

const statusCards = [
  {
    title: "Data Source",
    value: "Connected",
    description: "Connected to the data source.",
    
    color: "amber",
    action: "Connect source",
  },
  {
    title: "Machine Learning",
    value: "Configured",
    description: "Model training has completed.",
    status: "Trained",
    color: "rose",
    action: "Configure model",
  },
  {
    title: "Analysis Pipeline",
    value: "Partially Active",
    description: "Automated analysis is  active.",
    status: "Partially Active",
    color: "slate",
    action: "View pipeline",
  },
];

const modules = [
  {
    id: "01",
    tag: "MOD // 01",
    title: "Regional Intelligence",
    description:
      "Analyze geographical financial indicators, compare regions, and explore regional patterns.",
    action: "Explore regional data",
    href: "/dashboard/regions",
    icon: "globe",
    theme: "bg-blue-50 text-blue-700",
  },
  {
    id: "02",
    tag: "MOD // 02",
    title: "Individual Investigation",
    description:
      "Investigate individual profiles, financial summaries, assets, and unusual activity.",
    action: "Search individuals",
    href: "/dashboard/investigation",
    icon: "search",
    theme: "bg-violet-50 text-violet-700",
  },
  {
    id: "03",
    tag: "MOD // 03",
    title: "Model Performance",
    description:
      "Review machine learning evaluation results, classification metrics, and model quality.",
    action: "View model metrics",
    href: "/dashboard/metrics",
    icon: "chart",
    theme: "bg-cyan-50 text-cyan-700",
  },
  {
    id: "04",
    tag: "MOD // 04",
    title: "Administration",
    description:
      "Oversee platform access, registered users, activity records, and system management.",
    action: "Manage platform",
    href: "/dashboard/admin",
    icon: "shield",
    theme: "bg-emerald-50 text-emerald-700",
  },
];

const statusStyles = {
  rose: "border-rose-200 bg-rose-50 text-rose-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  slate: "border-slate-200 bg-slate-100 text-slate-600",
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">

      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">
            Intelligence Overview
          </p>

          <h1 className="mt-2 font-[var(--font-jakarta)] text-3xl font-extrabold tracking-tight text-slate-900">
            Global Intelligence
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-slate-500">
            Centralized visibility into financial data, geographical
            intelligence, and machine learning operations.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Platform interface active
        </div>
      </section>

      {/* System overview */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-[var(--font-jakarta)] text-sm font-bold text-slate-800">
            System Overview
          </h2>

          <span className="font-mono text-[10px] font-medium tracking-wider text-slate-400">
            SYSTEM // STATUS
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {statusCards.map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-blue-500/60"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500">
                  {card.title}
                </p>

                <span
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusStyles[card.color]}`}
                >
                  {card.status}
                </span>
              </div>

              <h3 className="mt-5 font-[var(--font-jakarta)] text-xl font-bold tracking-tight text-slate-900">
                {card.value}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {card.description}
              </p>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <span className="text-xs font-semibold text-blue-700">
                  {card.action} →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-[var(--font-jakarta)] text-sm font-bold text-slate-800">
              Intelligence Modules
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Access the platform's analytical workspaces.
            </p>
          </div>

          <span className="font-mono text-[10px] text-slate-400">
            04 MODULES
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {modules.map((module) => (
            <Link
              href={module.href}
              key={module.id}
              className="group flex min-h-[215px] flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-500/60 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${module.theme}`}>
                  <ModuleIcon type={module.icon} />
                </div>

                <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400">
                  {module.tag}
                </span>
              </div>

              <h3 className="mt-5 font-[var(--font-jakarta)] text-[16px] font-bold text-slate-900 transition group-hover:text-blue-700">
                {module.title}
              </h3>

              <p className="mt-2 max-w-lg text-xs leading-6 text-slate-500">
                {module.description}
              </p>

              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-semibold text-blue-700">
                  {module.action} →
                </span>

                <span className="font-mono text-[10px] text-slate-300">
                  {module.id}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Compliance banner */}
      <section className="rounded-xl bg-slate-900 px-6 py-6 text-white shadow-sm sm:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-slate-200">
            <ModuleIcon type="shield" />
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h2 className="font-[var(--font-jakarta)] text-sm font-bold">
                Analytical Disclaimer
              </h2>

              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-300">
                Important Notice
              </span>
            </div>

            <p className="max-w-4xl text-xs leading-6 text-slate-300">
              CorruptTrace AI identifies unusual financial patterns
              for analytical review. Its indicators and machine learning
              predictions are not proof of corruption, misconduct, or
              criminal activity. All findings require independent
              verification and appropriate human review.
            </p>
          </div>
        </div>
      </section>

      <footer className="flex flex-col gap-2 border-t border-slate-200 pt-5 text-[10px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>CorruptTrace AI · Financial Intelligence Platform</p>
        <p>Analytical decision-support system · Version 1.0</p>
      </footer>

    </div>
  );
}
