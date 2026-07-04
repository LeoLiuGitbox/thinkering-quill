"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import GameNav from "@/components/layout/GameNav";
import { ALL_KNOWLEDGE_POINTS, MASTERY_LABELS, KnowledgePointCode, MasteryLevel } from "@/types/game";
import { isQuestRegionEnabled } from "@/lib/productConfig";

const SESSION_LENGTHS = [5, 10, 15, 35] as const;
const DIFFICULTIES = ["Apprentice", "Journeyman", "Archmage"] as const;
const DIFFICULTY_LABELS: Record<(typeof DIFFICULTIES)[number], string> = {
  Apprentice: "Foundation",
  Journeyman: "ASET Standard",
  Archmage: "Extension",
};

const REGION_META: Record<string, { emoji: string; colour: string; description: string; pace: string }> = {
  "Lake of Reflection": {
    emoji: "R",
    colour: "#73CBE5",
    description: "Read source-informed passages, answer deeper comprehension questions, and justify with evidence.",
    pace: "Timed practice, about 60 seconds per question",
  },
};

export default function QuestHubPage() {
  const router = useRouter();
  const params = useParams();
  const region = decodeURIComponent(params.region as string);

  const [profile, setProfile] = useState<any>(null);
  const [sessionLength, setSessionLength] = useState<5 | 10 | 15 | 35>(10);
  const [difficulty, setDifficulty] = useState<"Apprentice" | "Journeyman" | "Archmage">("Journeyman");
  const [loading, setLoading] = useState(true);

  const meta = REGION_META[region] || { emoji: "🪄", colour: "#B68A3A", description: "", pace: "" };

  useEffect(() => {
    const profileId = localStorage.getItem("activeProfileId");
    if (!profileId) { router.push("/login"); return; }
    fetchProfile(profileId);
  }, [router]);

  async function fetchProfile(id: string) {
    try {
      const res = await fetch(`/api/profile/${id}`);
      const data = await res.json();
      setProfile(data.profile);
    } finally {
      setLoading(false);
    }
  }

  const regionMasteries = ((profile?.knowledgeMasteries ?? []) as Array<{
    region: string;
    knowledgePointCode: string;
    masteryLevel: number;
    masteryScore?: number;
    totalAttempts?: number;
  }>).filter((item) => item.region === region);

  const rankedMasteries = [...regionMasteries].sort((a, b) => {
    if (a.masteryLevel !== b.masteryLevel) return a.masteryLevel - b.masteryLevel;
    return (a.masteryScore ?? 0) - (b.masteryScore ?? 0);
  });

  const weakKnowledgePoints = rankedMasteries.slice(0, 3).map((item) => ({
    ...item,
    label: ALL_KNOWLEDGE_POINTS.find((point) => point.code === item.knowledgePointCode)?.name ?? item.knowledgePointCode,
  }));

  function startQuest(focusKnowledgePointCodes?: string[]) {
    // Store session params for the play page
    sessionStorage.setItem("questParams", JSON.stringify({
      profileId: profile.id,
      region,
      sessionLength,
      difficulty,
      focusKnowledgePointCodes,
      mode: "quest",
    }));
    router.push(`/quest/${encodeURIComponent(region)}/play`);
  }

  if (loading) {
    return (
      <div className="tq-shell flex items-center justify-center">
        <div className="text-4xl animate-pulse">{meta.emoji}</div>
      </div>
    );
  }

  if (!isQuestRegionEnabled(region)) {
    return (
      <div className="tq-shell">
        <GameNav profile={profile} />
        <main className="max-w-xl mx-auto px-6 py-20 text-center">
          <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full border border-[#E7C77766] text-2xl font-bold">{meta.emoji}</div>
          <h1 className="text-2xl font-bold mb-3" style={{ color: "#E7C777", fontFamily: "Georgia, serif" }}>
            This simulation is not enabled
          </h1>
          <p className="mb-8" style={{ color: "#EADFC8", opacity: 0.75, lineHeight: 1.7 }}>
            The current learning design is focused on Reading Comprehension and Writing.
          </p>
          <Link
            href="/home"
            className="tq-button-primary px-5 py-3"
          >
            Return home
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="tq-shell">
      <GameNav profile={profile} />

      <main className="tq-page max-w-4xl">
        <Link
          href="/home"
          className="mb-6 inline-flex items-center gap-2 text-sm transition-opacity hover:opacity-80"
          style={{ color: "#B68A3A" }}
        >
          ← Mage Workspace
        </Link>

        <div className="tq-paper tq-workspace-grid mb-6 p-6 sm:p-8">
          <div className="mb-4 flex items-start justify-between gap-6">
            <div>
              <p className="tq-label mb-2">Reading Comprehension</p>
          <h1
                className="text-3xl font-bold sm:text-5xl"
                style={{ color: "#16213B", fontFamily: "Georgia, serif" }}
          >
                Reading Simulation
          </h1>
              <p className="mt-3 max-w-2xl text-base leading-7" style={{ color: "#4A3925" }}>
            {meta.description}
          </p>
            </div>
            <span className="hidden h-16 w-16 place-items-center rounded-full border text-2xl font-bold sm:grid" style={{ color: "#0F6B78", borderColor: "rgba(15,107,120,0.38)" }} aria-hidden="true">{meta.emoji}</span>
          </div>
          <p className="text-sm font-semibold" style={{ color: "#0F6B78" }}>
            {meta.pace}
          </p>
        </div>

        <div
          className="tq-ink-card mb-6 rounded-lg p-6"
        >
          <div className="mb-6">
            <h3 className="tq-label mb-3">
              Number of questions
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {SESSION_LENGTHS.map((len) => (
                <button
                  key={len}
                  onClick={() => setSessionLength(len)}
                  className="rounded-md py-3 font-bold transition-all duration-200"
                  style={{
                    background: sessionLength === len ? "#E7C777" : "rgba(5,16,38,0.45)",
                    color: sessionLength === len ? "#0F1C3F" : "#EADFC8",
                    border: `1px solid ${sessionLength === len ? "#E7C777" : "rgba(234,223,200,0.14)"}`,
                    fontFamily: "Georgia, serif",
                  }}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="tq-label mb-3">
              Simulation level
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  onClick={() => setDifficulty(diff)}
                  className="rounded-md px-2 py-3 text-sm font-bold transition-all duration-200"
                  style={{
                    background: difficulty === diff ? "#E7C777" : "rgba(5,16,38,0.45)",
                    color: difficulty === diff ? "#0F1C3F" : "#EADFC8",
                    border: `1px solid ${difficulty === diff ? "#E7C777" : "rgba(234,223,200,0.14)"}`,
                    fontFamily: "Georgia, serif",
                  }}
                >
                  {DIFFICULTY_LABELS[diff]}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm" style={{ color: "rgba(234,223,200,0.62)" }}>
              {difficulty === "Apprentice" && "Foundation — build confidence before tighter timing"}
              {difficulty === "Journeyman" && "Standard — matches ASET difficulty"}
              {difficulty === "Archmage" && "Extension — harder texts and subtler answer choices"}
            </p>
          </div>
        </div>

        {weakKnowledgePoints.length > 0 && (
          <div
            className="tq-panel-quiet mb-6 p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="tq-label mb-1">
                  Recommended practice focus
                </h3>
                <p className="text-sm" style={{ color: "#EADFC8", opacity: 0.72 }}>
                  Start with the reading skills that still need strengthening.
                </p>
              </div>
              <button
                onClick={() => startQuest(weakKnowledgePoints.map((item) => item.knowledgePointCode))}
                  className="tq-button-secondary px-5 py-3 text-sm"
              >
                Start focused simulation
              </button>
            </div>
            <div className="space-y-3">
              {weakKnowledgePoints.map((item) => (
                <div
                  key={item.knowledgePointCode}
                  className="flex items-center justify-between gap-3 rounded-md px-4 py-3"
                  style={{ background: "rgba(5,16,38,0.35)", border: "1px solid rgba(115,203,229,0.2)" }}
                >
                  <div>
                    <p className="text-sm font-bold" style={{ color: "#E7C777" }}>
                      {item.knowledgePointCode} · {item.label}
                    </p>
                    <p className="text-xs" style={{ color: "#EADFC8", opacity: 0.65 }}>
                      {(item.totalAttempts ?? 0) > 0
                        ? `${item.totalAttempts} attempts so far`
                        : "Not practised enough yet"}
                    </p>
                  </div>
                  <span className="rounded-md px-2 py-1 text-xs" style={{ background: "rgba(115,203,229,0.12)", color: "#73CBE5" }}>
                    {MASTERY_LABELS[(item.masteryLevel as MasteryLevel) ?? 1]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {rankedMasteries.length > 0 && (
          <div
            className="tq-panel-quiet mb-6 p-6"
          >
            <h3 className="tq-label mb-4">
              Reading skill progress
            </h3>
            <div className="space-y-3">
              {rankedMasteries.map((item) => {
                const label =
                  ALL_KNOWLEDGE_POINTS.find((point) => point.code === item.knowledgePointCode)?.name ??
                  item.knowledgePointCode;
                const progress = Math.max(12, Math.min(100, Math.round((item.masteryLevel / 5) * 100)));
                return (
                  <div key={item.knowledgePointCode}>
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <p className="text-sm" style={{ color: "#EADFC8" }}>
                        <span style={{ color: "#E7C777" }}>{item.knowledgePointCode}</span> · {label}
                      </p>
                      <span className="text-xs" style={{ color: "#B68A3A" }}>
                        {MASTERY_LABELS[(item.masteryLevel as MasteryLevel) ?? 1]}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full" style={{ background: "rgba(5,16,38,0.55)" }}>
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${progress}%`,
                          background:
                            item.masteryLevel >= 4
                              ? "linear-gradient(90deg, #B68A3A, #E7C777)"
                              : item.masteryLevel === 3
                              ? "linear-gradient(90deg, #4A7BC4, #6BA3D6)"
                              : "linear-gradient(90deg, #C47A4A, #E7C777)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Info box */}
        <div
          className="tq-panel-quiet mb-6 p-4 text-sm"
        >
          <p style={{ color: "#EADFC8", opacity: 0.7 }}>
            Questions are prepared before the timer begins. Reading sets should use source-informed passages, deeper inference, and evidence-based review.
          </p>
        </div>

        {/* Quill Energy Warning */}
        {profile && profile.quillEnergy < sessionLength && (
          <div
            className="mb-6 rounded-md p-4 text-sm"
            style={{ background: "#3A2A1D", border: "1px solid #B68A3A" }}
          >
            <p style={{ color: "#E7C777" }}>
              You only have {profile.quillEnergy} energy. Hints will use your remaining energy.
              Energy restores daily (10 per day).
            </p>
          </div>
        )}

        {/* Start Button */}
        <button
          onClick={() => startQuest()}
          className="tq-button-primary w-full py-4 text-xl"
          style={{
            fontFamily: "Georgia, serif",
            boxShadow: "0 4px 20px rgba(231, 199, 119, 0.3)",
          }}
        >
          Begin Reading Simulation — {sessionLength} questions
        </button>
      </main>
    </div>
  );
}
