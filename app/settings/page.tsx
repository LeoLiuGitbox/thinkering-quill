"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import GameNav from "@/components/layout/GameNav";

interface Settings {
  ai_platform?: string;
  anthropic_api_key?: string;
  anthropic_model?: string;
  openai_api_key?: string;
  google_ai_key?: string;
  openai_text_model?: string;
  openai_image_model?: string;
  gemini_pro_model?: string;
  gemini_flash_model?: string;
}

type TestResult = {
  status: "idle" | "testing" | "ok" | "error";
  message?: string;
};

const ANTHROPIC_TEXT_MODELS = [
  "claude-sonnet-4-5",
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({});
  const [anthropicKey, setAnthropicKey] = useState("");
  const [anthropicModel, setAnthropicModel] = useState("claude-sonnet-4-5");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showAnthropicKey, setShowAnthropicKey] = useState(false);
  const [textTest, setTextTest] = useState<TestResult>({ status: "idle" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then(r => r.json())
      .then(d => {
        const s: Settings = d.settings || {};
        setSettings(s);
        if (s.anthropic_model && ANTHROPIC_TEXT_MODELS.includes(s.anthropic_model)) {
          setAnthropicModel(s.anthropic_model);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    setSaved(false);
    try {
      const body: Record<string, string> = {
        ai_platform: "anthropic",
        anthropic_model: anthropicModel,
      };
      if (anthropicKey.trim() && !anthropicKey.includes("...")) {
        body.anthropic_api_key = anthropicKey.trim();
      }

      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  async function testText() {
    setTextTest({ status: "testing" });
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "text" }),
      });
      const data = await res.json() as { ok: boolean; response?: string; model?: string; platform?: string; error?: string };
      if (data.ok) {
        setTextTest({
          status: "ok",
          message: `${data.platform || "anthropic"} / ${data.model} responded: "${data.response}"`,
        });
      } else {
        setTextTest({ status: "error", message: data.error || "Unknown error" });
      }
    } catch (e) {
      setTextTest({ status: "error", message: String(e) });
    }
  }

  const statusColour = (s: TestResult["status"]) =>
    s === "ok" ? "#22c55e" : s === "error" ? "#ef4444" : "#B68A3A";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0F1C3F" }}>
        <div className="text-4xl animate-pulse">...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16" style={{ background: "#0F1C3F" }}>
      <GameNav profile={null} />

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">AI</div>
          <h1 className="text-3xl font-bold mb-1" style={{ color: "#E7C777" }}>AI Settings</h1>
          <p style={{ color: "#EADFC8", opacity: 0.7 }}>Configure the Anthropic model that powers reading and writing practice</p>
        </div>

        <div className="rounded-xl p-6 mb-5 border" style={{ background: "#1E2E5A", borderColor: "#B68A3A44" }}>
          <h2 className="font-bold mb-4" style={{ color: "#E7C777" }}>AI Platform</h2>
          <div className="p-4 rounded-xl text-left border-2" style={{ background: "#0F1C3F", borderColor: "#B68A3A" }}>
            <div className="text-2xl mb-1">Claude</div>
            <div className="font-bold text-sm" style={{ color: "#E7C777" }}>Anthropic Claude</div>
            <div className="text-xs mt-0.5" style={{ color: "#EADFC8", opacity: 0.6 }}>Used for RC generation, writing feedback, hints, and Oracle</div>
            <div className="text-xs mt-1 font-bold" style={{ color: "#B68A3A" }}>Active</div>
          </div>
          <p className="text-xs mt-3" style={{ color: "#EADFC8", opacity: 0.5 }}>
            Google AI Studio and OpenAI values are retained, but they are inactive in the current app flow.
          </p>
        </div>

        <div className="rounded-xl p-6 mb-5 border" style={{ background: "#1E2E5A", borderColor: "#B68A3A44" }}>
          <h2 className="font-bold mb-4" style={{ color: "#E7C777" }}>Anthropic</h2>

          <div className="mb-4">
            <label className="block text-xs mb-1.5" style={{ color: "#B68A3A" }}>
              API Key <span style={{ opacity: 0.6 }}>(required for text generation)</span>
            </label>
            <div className="flex gap-2">
              <input
                type={showAnthropicKey ? "text" : "password"}
                value={anthropicKey}
                onChange={e => setAnthropicKey(e.target.value)}
                placeholder={settings.anthropic_api_key || "sk-ant-api..."}
                className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                style={{ background: "#0F1C3F", border: "1px solid #B68A3A44", color: "#EADFC8" }}
              />
              <button
                onClick={() => setShowAnthropicKey(v => !v)}
                className="px-3 py-2 rounded-lg text-xs"
                style={{ background: "#0F1C3F", border: "1px solid #B68A3A44", color: "#B68A3A" }}
              >
                {showAnthropicKey ? "Hide" : "Show"}
              </button>
            </div>
            {settings.anthropic_api_key && (
              <p className="text-xs mt-1" style={{ color: "#22c55e" }}>
                Key saved ({settings.anthropic_api_key})
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs mb-1.5" style={{ color: "#B68A3A" }}>Text Model</label>
            <select
              value={anthropicModel}
              onChange={e => setAnthropicModel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: "#0F1C3F", border: "1px solid #B68A3A44", color: "#EADFC8" }}
            >
              {ANTHROPIC_TEXT_MODELS.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl p-6 mb-5 border" style={{ background: "#1E2E5A", borderColor: "#B68A3A44" }}>
          <h2 className="font-bold mb-4" style={{ color: "#E7C777" }}>Inactive Stored Keys</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="p-4 rounded-lg" style={{ background: "#0F1C3F", border: "1px solid #B68A3A22" }}>
              <div className="text-sm font-bold" style={{ color: "#EADFC8" }}>Google AI Studio</div>
              <div className="text-xs mt-1" style={{ color: settings.google_ai_key ? "#22c55e" : "#EADFC8", opacity: settings.google_ai_key ? 1 : 0.5 }}>
                {settings.google_ai_key ? `Stored (${settings.google_ai_key})` : "No saved key"}
              </div>
              <div className="text-xs mt-2" style={{ color: "#B68A3A" }}>Inactive</div>
            </div>
            <div className="p-4 rounded-lg" style={{ background: "#0F1C3F", border: "1px solid #B68A3A22" }}>
              <div className="text-sm font-bold" style={{ color: "#EADFC8" }}>OpenAI</div>
              <div className="text-xs mt-1" style={{ color: settings.openai_api_key ? "#22c55e" : "#EADFC8", opacity: settings.openai_api_key ? 1 : 0.5 }}>
                {settings.openai_api_key ? `Stored (${settings.openai_api_key})` : "No saved key"}
              </div>
              <div className="text-xs mt-2" style={{ color: "#B68A3A" }}>Inactive</div>
            </div>
          </div>
        </div>

        <button
          onClick={save}
          disabled={saving}
          className="w-full py-3 rounded-xl font-bold text-base mb-6 transition-all disabled:opacity-50"
          style={{ background: "linear-gradient(135deg, #B68A3A, #E7C777)", color: "#0F1C3F" }}
        >
          {saving ? "Saving..." : saved ? "Saved" : "Save Settings"}
        </button>

        <div className="rounded-xl p-6 border" style={{ background: "#1E2E5A", borderColor: "#B68A3A44" }}>
          <h2 className="font-bold mb-4" style={{ color: "#E7C777" }}>Test Connection</h2>
          <p className="text-xs mb-4" style={{ color: "#EADFC8", opacity: 0.6 }}>
            Save your settings first, then test the active Anthropic connection.
          </p>

          <div className="p-4 rounded-lg" style={{ background: "#0F1C3F" }}>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div>
                <div className="text-sm font-bold" style={{ color: "#EADFC8" }}>Text Generation</div>
                <div className="text-xs" style={{ color: "#EADFC8", opacity: 0.5 }}>
                  Tests Claude for question generation, hints, feedback, and Oracle
                </div>
              </div>
              <button
                onClick={testText}
                disabled={textTest.status === "testing"}
                className="px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                style={{ background: "#B68A3A", color: "#0F1C3F" }}
              >
                {textTest.status === "testing" ? "Testing..." : "Test"}
              </button>
            </div>
            {textTest.status !== "idle" && (
              <div
                className="text-xs p-2 rounded mt-2"
                style={{
                  background: "#1E2E5A",
                  color: statusColour(textTest.status),
                  border: `1px solid ${statusColour(textTest.status)}44`,
                }}
              >
                {textTest.status === "testing" ? (
                  <span className="animate-pulse">Calling API...</span>
                ) : (
                  textTest.message
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/home" className="text-sm" style={{ color: "#B68A3A", opacity: 0.7 }}>
            Back to Archive Hall
          </Link>
        </div>
      </div>
    </div>
  );
}
