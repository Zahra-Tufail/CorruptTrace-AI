
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);

      const response = await fetch("http://127.0.0.1:8002/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Accept": "application/json",
        },
        body: formData.toString(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed");
      }

      localStorage.setItem("access_token", data.access_token);
      router.push("/dashboard");

    } catch (err) {
      setError(err.message || "Unable to connect to the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#dceeff] via-[#f5faff] to-[#c7e4ff] px-6 py-12">

      {/* Soft gradient lighting */}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-300/40 blur-[110px]" />
      <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-cyan-300/40 blur-[110px]" />

      {/* Back to home */}
      <Link
        href="/"
        className="absolute left-8 top-8 z-10 text-sm font-medium text-[#24466d] transition hover:text-blue-600"
      >
        ← Back to Home
      </Link>

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/80 bg-white/75 p-8 shadow-[0_25px_80px_rgba(30,64,175,0.13)] backdrop-blur-2xl sm:p-10">

        <div className="mb-8">
          <p className="text-sm font-semibold tracking-[0.2em] text-blue-600">
            CORRUPTTRACE AI
          </p>

          <h1 className="mt-5 text-3xl font-bold text-[#102c53]">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Sign in to your account.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#294767]">
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
              className="w-full rounded-xl border border-blue-100 bg-white/80 px-4 py-3 text-[#17375e] outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#294767]">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full rounded-xl border border-blue-100 bg-white/80 px-4 py-3 text-[#17375e] outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-blue-700 to-cyan-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-blue-500/30 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-slate-500">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-blue-700 hover:text-cyan-600"
          >
            Create account
          </Link>
        </p>

      </div>
    </main>
  );
}
