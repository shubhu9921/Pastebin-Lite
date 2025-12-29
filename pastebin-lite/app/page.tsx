"use client";
import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function create() {
    if (!text.trim()) {
      setError("Paste cannot be empty");
      return;
    }

    setLoading(true);
    setError("");
    setUrl("");

    const res = await fetch("/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Failed to create paste");
      return;
    }

    setUrl(data.url);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black flex items-center justify-center text-white">
      <div className="w-full max-w-2xl bg-slate-900/80 backdrop-blur rounded-2xl shadow-2xl p-8 space-y-6 border border-slate-700">

        <h1 className="text-3xl font-bold text-center">Pastebin Lite</h1>
        <p className="text-center text-slate-400">Create a shareable text paste</p>

        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Enter your paste here..."
          className="w-full h-48 bg-slate-950 border border-slate-700 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />

        <button
          onClick={create}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition disabled:opacity-50 font-semibold"
        >
          {loading ? "Creating..." : "Create Paste"}
        </button>

        {error && (
          <div className="bg-red-950/40 border border-red-500/40 rounded-lg p-3 text-red-400">
            {error}
          </div>
        )}

        {url && (
          <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-lg p-4">
            <p className="text-emerald-400 mb-1">Paste created:</p>
            <a
              href={url}
              target="_blank"
              className="text-emerald-300 underline break-all"
            >
              {url}
            </a>
          </div>
        )}

      </div>
    </main>
  );
}
