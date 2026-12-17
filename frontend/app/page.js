
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Reusable scroll animation component
function Reveal({ children, delay = 0, animation = "up", className = "" }) {
  const elementRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const animationStyles = {
    up: visible
      ? "opacity-100 translate-y-0"
      : "opacity-0 translate-y-14",
    pop: visible
      ? "opacity-100 scale-100"
      : "opacity-0 scale-90",
    left: visible
      ? "opacity-100 translate-x-0"
      : "opacity-0 -translate-x-14",
    right: visible
      ? "opacity-100 translate-x-0"
      : "opacity-0 translate-x-14",
  };

  return (
    <div
      ref={elementRef}
      style={{
        transitionDelay: visible ? `${delay}ms` : "0ms",
      }}
      className={`transform transition-all duration-1000 ease-out motion-reduce:transform-none motion-reduce:transition-none ${animationStyles[animation]} ${className}`}
    >
      {children}
    </div>
  );
}

const features = [
  {
    number: "01",
    title: "Global Intelligence",
    description:
      "Explore financial indicators, compare countries, and uncover unusual patterns across the global dataset.",
    icon: "◈",
  },
  {
    number: "02",
    title: "Regional Intelligence",
    description:
      "Examine regional financial activity, compare indicators, and discover patterns that deserve further review.",
    icon: "⌖",
  },
  {
    number: "03",
    title: "AI Investigation",
    description:
      "Analyze individual financial profiles with machine learning predictions and detailed financial summaries.",
    icon: "✳",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#dceeff] via-[#f5faff] to-[#c7e4ff] text-[#102c53]">

      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-400/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-80 h-96 w-96 rounded-full bg-cyan-300/30 blur-[120px]" />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-blue-200/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">

          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-300 bg-blue-100 text-2xl text-blue-700">
              ◈
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">
                CorruptTrace<span className="text-blue-700"> AI</span>
              </h1>

              <p className="text-[9px] uppercase tracking-[0.3em] text-slate-500">
                Financial Intelligence
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-9 text-sm text-slate-600 md:flex">
            <Link href="#platform" className="transition hover:text-blue-700">
              Platform
            </Link>

            <Link href="#capabilities" className="transition hover:text-blue-700">
              Capabilities
            </Link>

            <Link href="/documentation" className="transition hover:text-blue-700">
              Documentation
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-lg px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:text-blue-800 sm:block"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-gradient-to-r from-blue-700 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-blue-500/30"
            >
              Get Started <span className="ml-1">→</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="platform"
        className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-6 pb-28 pt-24 lg:grid-cols-2 lg:px-10 lg:pt-32"
      >

        {/* Hero Text */}
        <Reveal animation="left">
          <div>
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-blue-200 bg-blue-100/80 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-500" />

              <span className="text-xs font-medium tracking-wider text-blue-700">
                INTELLIGENCE THROUGH ARTIFICIAL INTELLIGENCE
              </span>
            </div>

            <h2 className="max-w-2xl text-5xl font-bold leading-[1.15] tracking-tight sm:text-6xl lg:text-7xl">
              Follow the

              <span className="block bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-500 bg-clip-text text-transparent">
                Patterns.
              </span>

              Reveal the

              <span className="block text-[#102c53]">
                Insights.
              </span>
            </h2>

            <p className="mt-8 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              An intelligent financial analysis platform designed to examine
              unusual financial patterns, explore geographical indicators,
              and bring complex data into focus.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="group rounded-xl bg-gradient-to-r from-blue-700 to-cyan-500 px-7 py-4 font-bold text-white shadow-[0_8px_35px_rgba(34,100,200,0.2)] transition hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(34,100,200,0.3)]"
              >
                Explore the Platform
                <span className="ml-3 transition group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                href="/documentation"
                className="rounded-xl border border-blue-200 bg-white/70 px-7 py-4 font-semibold text-slate-700 transition hover:border-blue-400 hover:bg-white"
              >
                Discover More
              </Link>
            </div>

            <div className="mt-14 flex flex-wrap gap-10 border-t border-blue-200/70 pt-8">
              <div>
                <p className="text-2xl font-bold">AI</p>
                <p className="mt-1 text-xs tracking-wide text-slate-500">
                  Pattern Analysis
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold">Global</p>
                <p className="mt-1 text-xs tracking-wide text-slate-500">
                  Geographical Insights
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold">Data</p>
                <p className="mt-1 text-xs tracking-wide text-slate-500">
                  Driven Intelligence
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Dashboard Preview */}
        <Reveal animation="pop" delay={250}>
          <div className="relative">

            <div className="absolute -inset-5 rounded-[35px] bg-gradient-to-br from-blue-300/30 via-cyan-200/20 to-indigo-300/30 blur-2xl" />

            <div className="relative rounded-3xl border border-white/90 bg-white/75 p-5 shadow-2xl shadow-blue-900/10 backdrop-blur-2xl sm:p-7">

              <div className="flex items-center justify-between border-b border-blue-100 pb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">
                    Intelligence Center
                  </p>

                  <h3 className="mt-2 text-xl font-semibold">
                    Platform Overview
                  </h3>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-100 px-3 py-2 text-xs font-semibold text-blue-700">
                  PREVIEW
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">

                <div className="rounded-2xl border border-blue-100 bg-white/80 p-5 transition hover:border-blue-300">
                  <p className="text-xs text-slate-500">Financial Profiles</p>
                  <h4 className="mt-3 text-3xl font-bold">5,000</h4>
                  <p className="mt-2 text-xs text-blue-700">Synthetic dataset</p>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white/80 p-5 transition hover:border-indigo-200">
                  <p className="text-xs text-slate-500">Countries</p>
                  <h4 className="mt-3 text-3xl font-bold">10</h4>
                  <p className="mt-2 text-xs text-indigo-700">Geographical coverage</p>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white/80 p-5 transition hover:border-blue-300">
                  <p className="text-xs text-slate-500">Regional Records</p>
                  <h4 className="mt-3 text-3xl font-bold">40</h4>
                  <p className="mt-2 text-xs text-blue-700">Regional indicators</p>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white/80 p-5 transition hover:border-blue-300">
                  <p className="text-xs text-slate-500">Analysis Engine</p>
                  <h4 className="mt-3 text-2xl font-bold text-blue-700">
                    AI Ready
                  </h4>
                  <p className="mt-2 text-xs text-slate-500">
                    ML integration planned
                  </p>
                </div>

              </div>

              {/* Decorative Analytics */}
              <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">
                    Intelligence Framework
                  </p>

                  <span className="text-xs text-slate-500">
                    CORE MODULES
                  </span>
                </div>

                <div className="mt-6 space-y-5">
                  {[
                    ["Financial Pattern Analysis", "cyan"],
                    ["Geographical Intelligence", "blue"],
                    ["Machine Learning Insights", "violet"],
                  ].map(([name, color], index) => (
                    <div key={name}>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-700">{name}</span>
                        <span className="text-slate-500">
                          0{index + 1}
                        </span>
                      </div>

                      <div className="h-1.5 overflow-hidden rounded-full bg-blue-100">
                        <div
                          className={`h-full rounded-full ${
                            color === "cyan"
                              ? "w-full bg-cyan-500"
                              : color === "blue"
                              ? "w-4/5 bg-blue-500"
                              : "w-3/4 bg-violet-400"
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl border border-blue-200/70 bg-blue-50 p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-lg text-blue-700">
                  ◈
                </div>

                <div>
                  <p className="text-xs font-semibold text-blue-700">
                    Intelligence-driven analysis
                  </p>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Explore patterns. Understand the data.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </Reveal>
      </section>

      {/* Features Section */}
      <section
        id="capabilities"
        className="relative z-10 border-t border-blue-200/70 bg-white/45 px-6 py-24 lg:px-10"
      >

        <div className="mx-auto max-w-7xl">

          <Reveal animation="up">
            <div className="mb-14 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-700">
                The Ecosystem
              </p>

              <h2 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                Intelligence at
                <span className="text-blue-700"> every level.</span>
              </h2>

              <p className="mt-5 leading-8 text-slate-600">
                From global financial patterns to individual profile analysis,
                CorruptTrace AI brings multiple layers of intelligence together.
              </p>
            </div>
          </Reveal>

          {/* Animated Feature Cards */}
          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature, index) => (
              <Reveal
                key={feature.number}
                animation="pop"
                delay={index * 180}
              >
                <div className="group h-full rounded-2xl border border-blue-200/70 bg-gradient-to-br from-white/90 to-blue-50/70 p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-[0_15px_50px_rgba(34,100,200,0.10)]">

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      {feature.number}
                    </span>

                    <span className="text-3xl text-blue-700 transition group-hover:scale-110">
                      {feature.icon}
                    </span>
                  </div>

                  <h3 className="mt-10 text-xl font-bold">
                    {feature.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {feature.description}
                  </p>

                  <div className="mt-8 h-px w-full bg-gradient-to-r from-blue-400/60 to-transparent" />

                  <p className="mt-5 text-xs font-semibold tracking-wider text-blue-700">
                    EXPLORE CAPABILITY →
                  </p>

                </div>
              </Reveal>
            ))}
          </div>

        </div>
      </section>

      {/* Call to Action */}
      <section className="relative z-10 px-6 py-24 lg:px-10">
        <Reveal animation="up">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-blue-200 bg-gradient-to-r from-blue-100/90 via-cyan-100/80 to-indigo-100/80 px-8 py-16 text-center shadow-lg shadow-blue-900/5 sm:px-16">

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-700">
              Start Exploring
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
              Turn complex financial data into meaningful intelligence.
            </h2>

            <p className="mx-auto mt-6 max-w-xl leading-7 text-slate-600">
              Access a unified environment for financial analysis,
              regional comparisons, and machine learning insights.
            </p>

            <Link
              href="/register"
              className="mt-9 inline-flex rounded-xl bg-gradient-to-r from-blue-700 to-cyan-500 px-8 py-4 font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-1 hover:shadow-blue-500/30"
            >
              Get Started <span className="ml-3">→</span>
            </Link>

          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-blue-200/70 bg-white/65 px-6 py-9 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">

          <div>
            <h3 className="font-bold">
              CorruptTrace<span className="text-blue-700"> AI</span>
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Financial Anomaly Detection & Geographical Intelligence
            </p>
          </div>

          <p className="max-w-xl text-xs leading-6 text-slate-500">
            Academic project using synthetic data. Model predictions identify
            patterns for further review and do not establish corruption or
            criminal activity.
          </p>

          <p className="text-xs text-slate-500">
            © 2026 CorruptTrace AI
          </p>

        </div>
      </footer>

    </main>
  );
}
