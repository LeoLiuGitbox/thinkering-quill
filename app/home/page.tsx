"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import GameNav from "@/components/layout/GameNav";
import { getNextRankInfo } from "@/lib/progression";
import { isQuestRegionEnabled } from "@/lib/productConfig";

interface Profile {
  id: number;
  mageName: string;
  avatarColour: string;
  totalXP: number;
  rank: string;
  auraAlignment: string;
  quillEnergy: number;
  attrFocus: number;
  attrCraft: number;
  attrWisdom: number;
  knowledgeMasteries?: Array<{
    region: string;
    knowledgePointCode: string;
    masteryLevel: number;
    masteryScore: number;
    totalAttempts?: number;
  }>;
}

const workspacePaths = [
  {
    id: "Lake of Reflection",
    title: "Reading Simulation",
    href: "/quest/Lake%20of%20Reflection",
    accent: "#0F6B78",
    difficulty: "⭐⭐⭐⭐⭐",
    description:
      "Timed ASET-style reading with source-informed passages, deeper inference, evidence checks, and review.",
    action: "Enter Reading Simulation",
    detail: "Inference · author purpose · visual literacy",
  },
  {
    id: "Workshop of Runes",
    title: "Writing Skill Forge",
    href: "/writing",
    accent: "#8B2620",
    difficulty: "⭐⭐⭐⭐⭐",
    description:
      "Train one ASET writing skill at a time, revise immediately, and let progress guide the next move.",
    action: "Enter Writing Skill Forge",
    detail: "Prompt threading · structure · revision",
  },
];

function clampPct(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export default function HomePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const profileId = localStorage.getItem("activeProfileId");
    if (!profileId) {
      router.push("/login");
      return;
    }
    void fetchProfile(profileId);
  }, [router]);

  async function fetchProfile(id: string) {
    try {
      const res = await fetch(`/api/profile/${id}`);
      const data = await res.json();
      setProfile(data.profile);
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="tq-shell flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-14 w-14 rounded-full border border-[#E7C77766] grid place-items-center text-3xl">
            TQ
          </div>
          <p style={{ color: "#E7C777" }}>Opening the Mage Workspace...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="tq-shell flex items-center justify-center px-6">
        <div className="tq-paper max-w-md rounded-lg p-7 text-center">
          <h1 className="mb-3 text-2xl font-bold" style={{ fontFamily: "Georgia, serif" }}>
            Workspace unavailable
          </h1>
          <p className="mb-6 text-sm leading-6 opacity-75">
            The local profile could not be loaded. Return to login and select a mage again.
          </p>
          <Link href="/login" className="tq-button-primary px-5 py-3">
            Return to login
          </Link>
        </div>
      </div>
    );
  }

  const rankInfo = getNextRankInfo(profile.totalXP);
  const rankProgress = rankInfo ? clampPct(rankInfo.progress * 100) : 100;
  const readingMasteries = (profile.knowledgeMasteries ?? []).filter(
    (item) => item.region === "Lake of Reflection"
  );
  const weakestReading = [...readingMasteries].sort(
    (a, b) => (a.masteryLevel - b.masteryLevel) || (a.masteryScore - b.masteryScore)
  )[0];
  const inferencePct = weakestReading ? clampPct((weakestReading.masteryLevel / 5) * 100) : 64;
  const evidencePct = weakestReading ? clampPct(weakestReading.masteryScore * 100) : 72;
  const revisionStreak = Math.max(1, Math.min(9, Math.round(profile.attrCraft / 2)));
  const visibleWorkspacePaths = workspacePaths.filter((path) => isQuestRegionEnabled(path.id));

  return (
    <div className="tq-shell">
      <GameNav profile={profile} />

      <main className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
        <section className="tq-paper tq-workspace-grid overflow-hidden rounded-lg">
          <div className="border-b px-6 py-7 sm:px-9" style={{ borderColor: "rgba(22,33,59,0.14)" }}>
            <div className="flex flex-col gap-7 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h1 className="text-4xl font-bold leading-tight sm:text-5xl" style={{ fontFamily: "Georgia, serif" }}>
                  Mage Workspace
                </h1>
                <p className="mt-4 max-w-2xl text-lg leading-8" style={{ color: "#4A3925" }}>
                  Welcome back, true mage. Disciplined reading and precise writing turn knowledge into real-world solutions.
                </p>
              </div>
              <div className="w-full max-w-sm rounded-md bg-[#16213B] p-4 text-[#F7EEDB] shadow-lg">
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em]" style={{ color: "#D1A64F" }}>
                  <span>{profile.rank}</span>
                  <span>{rankProgress}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#31415F]">
                  <div className="h-full rounded-full bg-[#D8A948]" style={{ width: `${rankProgress}%` }} />
                </div>
                <p className="mt-3 text-sm text-[#E8D8B8]">
                  {rankInfo ? `${rankInfo.xpNeeded} sparks to ${rankInfo.nextRank}` : "Top rank reached"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid border-b lg:grid-cols-2" style={{ borderColor: "rgba(22,33,59,0.14)" }}>
            {visibleWorkspacePaths.map((path, index) => (
              <Link
                key={path.title}
                href={path.href}
                className="group block px-6 py-8 transition hover:bg-[#fff7e5]/50 sm:px-9"
                style={{
                  borderRight: index === 0 ? "1px solid rgba(22,33,59,0.14)" : undefined,
                }}
              >
                <div
                  className="mb-5 grid h-16 w-16 place-items-center rounded-full border text-2xl font-bold"
                  style={{ color: path.accent, borderColor: `${path.accent}66`, background: `${path.accent}12` }}
                >
                  {index === 0 ? "R" : "W"}
                </div>
                <h2 className="text-3xl font-bold" style={{ color: path.accent, fontFamily: "Georgia, serif" }}>
                  {path.title}
                </h2>
                <p className="mt-4 max-w-md text-base leading-7" style={{ color: "#3B3025" }}>
                  {path.description}
                </p>
                <p className="mt-4 text-sm font-semibold" style={{ color: "#6C5428" }}>
                  {path.detail}
                </p>
                <span
                  className="mt-6 inline-flex items-center gap-3 rounded-md px-5 py-3 text-sm font-bold text-white transition group-hover:translate-x-1"
                  style={{ background: path.accent }}
                >
                  {path.action}
                  <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>

          <div className="px-6 py-7 sm:px-9">
            <h2 className="mb-5 text-2xl font-bold" style={{ fontFamily: "Georgia, serif" }}>
              Your Progress
            </h2>
            <div className="grid gap-4 lg:grid-cols-4">
              {[
                ["Inference under timing", `${inferencePct}%`, "Reading accuracy trend"],
                ["Evidence quality", `${evidencePct}%`, "Judgement and support"],
                ["Revision streak", `${revisionStreak}`, "Days with revision"],
                ["Next recommended step", "Inference under timing", "Based on recent work"],
              ].map(([label, value, note]) => (
                <div key={label} className="tq-paper-subtle rounded-md p-4">
                  <p className="text-sm font-semibold" style={{ color: "#5D4825" }}>
                    {label}
                  </p>
                  <p className="mt-3 text-3xl font-bold" style={{ color: "#16213B", fontFamily: "Georgia, serif" }}>
                    {value}
                  </p>
                  <p className="mt-2 text-xs leading-5" style={{ color: "#6D6254" }}>
                    {note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="tq-ink-card rounded-lg p-6">
            <h2 className="text-2xl font-bold" style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}>
              Today&apos;s focus
            </h2>
            <div className="mt-5 rounded-md border border-[#E7C77733] bg-[#07142E66] p-4">
              <p className="text-lg font-bold" style={{ color: "#F7EEDB" }}>
                Inference under timing
              </p>
              <p className="mt-2 text-sm leading-6" style={{ color: "rgba(247,238,219,0.72)" }}>
                Strengthen your ability to infer quickly, then justify the answer with precise evidence.
              </p>
              <Link href="/quest/Lake%20of%20Reflection" className="mt-5 inline-flex w-full justify-center rounded-md bg-[#D8A948] px-5 py-3 text-sm font-bold text-[#07142E]">
                Start task
              </Link>
            </div>
          </section>

          <section className="tq-paper rounded-lg p-6">
            <h2 className="text-xl font-bold" style={{ fontFamily: "Georgia, serif" }}>
              Recent improvement evidence
            </h2>
            <div className="mt-5 space-y-4">
              {[
                ["Evidence quality increased", "Your justifications are more precise and relevant."],
                ["Stronger inference accuracy", "You are identifying implied ideas more consistently."],
                ["Writing control improving", "Fewer slipped sentences after revision."],
              ].map(([title, detail]) => (
                <div key={title} className="border-b pb-4 last:border-b-0 last:pb-0" style={{ borderColor: "rgba(22,33,59,0.14)" }}>
                  <p className="font-bold" style={{ color: "#16213B" }}>
                    {title}
                  </p>
                  <p className="mt-1 text-sm leading-6" style={{ color: "#655646" }}>
                    {detail}
                  </p>
                </div>
              ))}
            </div>
            <Link href="/tome" className="mt-6 inline-flex text-sm font-bold" style={{ color: "#0F6B78" }}>
              View full progress →
            </Link>
          </section>

          <Link href="/tournament" className="block rounded-lg border border-[#D8A94855] bg-[#3E2F16] p-5 transition hover:-translate-y-0.5">
            <h2 className="text-xl font-bold" style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}>
              Timed transfer check
            </h2>
            <p className="mt-2 text-sm leading-6" style={{ color: "rgba(247,238,219,0.74)" }}>
              Run Reading and Writing under quieter exam conditions when ready.
            </p>
          </Link>
        </aside>
      </main>
    </div>
  );
}
