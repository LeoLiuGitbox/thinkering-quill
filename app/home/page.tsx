"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import GameNav from "@/components/layout/GameNav";
import { getNextRankInfo } from "@/lib/progression";
import { getAscensionMeta } from "@/lib/ascension";
import { isQuestRegionEnabled } from "@/lib/productConfig";

interface Profile {
  id: number;
  mageName: string;
  avatarColour: string;
  totalXP: number;
  rank: string;
  auraAlignment: string;
  quillEnergy: number;
  attrLogic: number;
  attrInsight: number;
  attrFocus: number;
  attrCraft: number;
  attrWisdom: number;
  knowledgeMasteries?: Array<{
    knowledgePointCode: string;
    masteryLevel: number;
    masteryScore: number;
  }>;
  questSessions?: Array<{
    id: number;
    region: string;
    totalSparks: number;
    correctCount: number;
    questionCount: number;
    completedAt: string | null;
  }>;
}

const STUDY_PATHS = [
  {
    id: "Lake of Reflection",
    emoji: "💧",
    name: "Lake of Reflection",
    subject: "Reading Comprehension",
    description: "Read one rich passage, trace evidence, and sharpen inference under exam-style pressure.",
    cta: "Begin reading quest",
    href: "/quest/Lake%20of%20Reflection",
    colour: "#6BB4C4",
    surface: "#102E46",
    difficulty: "⭐⭐⭐⭐⭐",
    unlockXP: 0,
  },
  {
    id: "Workshop of Runes",
    emoji: "✍️",
    name: "Workshop of Runes",
    subject: "Creative Writing",
    description: "Turn a visual prompt into a precise, vivid response with structure and voice.",
    cta: "Begin writing quest",
    href: "/writing",
    colour: "#E08A72",
    surface: "#3D2028",
    difficulty: "⭐⭐⭐⭐⭐",
    unlockXP: 0,
  },
];

const TOURNAMENT_PATH = {
  id: "Tower of Ascension",
  emoji: "🏰",
  name: "Tower of Ascension",
  subject: "Focused Tournament",
  description: "Timed Reading Comprehension and Writing practice when you are ready for a longer run.",
  cta: "Start focused tournament",
  href: "/tournament",
  unlockXP: 100,
};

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
    fetchProfile(profileId);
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
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0F1C3F" }}>
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🪶</div>
          <p style={{ color: "#B68A3A" }}>Opening the Archive Hall…</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0F1C3F" }}>
        <div className="text-center max-w-xs">
          <div className="text-5xl mb-4">🪶</div>
          <p className="text-lg font-bold mb-2" style={{ color: "#E7C777" }}>
            The Archive couldn't open
          </p>
          <p className="text-sm mb-6" style={{ color: "#EADFC8", opacity: 0.7 }}>
            Something went wrong loading your profile. Try again or switch mage.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-xl font-bold text-sm"
              style={{ background: "#B68A3A", color: "#0F1C3F" }}
            >
              Try again
            </button>
            <Link
              href="/login"
              className="px-5 py-2 rounded-xl text-sm"
              style={{ border: "1px solid #B68A3A", color: "#B68A3A" }}
            >
              Switch mage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const xpForNextRank = getNextRankInfo(profile.totalXP);
  const currentAscension = getAscensionMeta(profile.rank as any);
  const rankProgress = xpForNextRank ? Math.round(xpForNextRank.progress * 100) : 100;
  const visibleStudyPaths = STUDY_PATHS.filter((path) => isQuestRegionEnabled(path.id));
  const towerUnlocked = profile.totalXP >= TOURNAMENT_PATH.unlockXP;
  const focusStats = [
    { label: "Focus", value: profile.attrFocus, icon: "💧", colour: "#73CBE5" },
    { label: "Craft", value: profile.attrCraft, icon: "✍️", colour: "#E08A72" },
    { label: "Wisdom", value: profile.attrWisdom, icon: "📖", colour: "#E7C777" },
  ];

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "radial-gradient(circle at 18% 0%, rgba(115,203,229,0.14), transparent 28%), linear-gradient(180deg, #07142E 0%, #0B1733 52%, #081229 100%)",
      }}
    >
      <GameNav profile={profile} />

      <main className="mx-auto max-w-6xl px-5 py-6 sm:px-6 lg:px-8">
        <section
          className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]"
          style={{ color: "#EADFC8" }}
        >
          <div
            className="rounded-lg p-6 sm:p-7"
            style={{
              background: "linear-gradient(135deg, rgba(20,43,84,0.96), rgba(10,25,55,0.94))",
              border: "1px solid rgba(231,199,119,0.24)",
              boxShadow: "0 24px 70px rgba(0,0,0,0.28)",
            }}
          >
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h1
                  className="text-3xl font-bold leading-tight sm:text-5xl"
                  style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}
                >
                  Welcome back, {profile.mageName}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 sm:text-base" style={{ color: "rgba(234,223,200,0.78)" }}>
                  {profile.rank} · {profile.totalXP.toLocaleString()} ✦ Knowledge Sparks
                </p>
              </div>
              <div
                className="w-full rounded-md p-4 md:w-64"
                style={{ background: "rgba(5,16,38,0.52)", border: "1px solid rgba(234,223,200,0.12)" }}
              >
                <div className="flex items-center justify-between text-xs uppercase" style={{ color: "#B68A3A", letterSpacing: "0.08em" }}>
                  <span>Rank progress</span>
                  <span>{rankProgress}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: "#213359" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${rankProgress}%`,
                      background: "linear-gradient(90deg, #73CBE5, #F1D78A)",
                    }}
                  />
                </div>
                {xpForNextRank && (
                  <p className="mt-2 text-xs" style={{ color: "rgba(234,223,200,0.68)" }}>
                    {xpForNextRank.xpNeeded} ✦ to {xpForNextRank.nextRank}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {focusStats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 rounded-md px-4 py-3"
                  style={{ background: "rgba(234,223,200,0.055)", border: "1px solid rgba(234,223,200,0.11)" }}
                >
                  <span className="text-xl" aria-hidden="true">{stat.icon}</span>
                  <div>
                    <p className="text-xl font-bold leading-none" style={{ color: stat.colour }}>
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: "rgba(234,223,200,0.64)" }}>
                      {stat.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside
            className="rounded-lg p-6"
            style={{
              background: "linear-gradient(160deg, rgba(34,48,88,0.92), rgba(10,22,49,0.96))",
              border: "1px solid rgba(115,203,229,0.22)",
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase" style={{ color: "#73CBE5", letterSpacing: "0.1em" }}>
                  Study status
                </p>
                <h2 className="mt-2 text-2xl font-bold" style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}>
                  Keep the archive warm
                </h2>
              </div>
              <span className="text-3xl" aria-hidden="true">🪶</span>
            </div>
            <div className="mt-6 space-y-4">
              <div>
                <div className="flex justify-between text-sm" style={{ color: "rgba(234,223,200,0.78)" }}>
                  <span>Quill energy</span>
                  <span>{profile.quillEnergy}/100</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: "#22385F" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(0, Math.min(100, profile.quillEnergy))}%`,
                      background: "linear-gradient(90deg, #B68A3A, #E7C777)",
                    }}
                  />
                </div>
              </div>
              <p className="text-sm leading-6" style={{ color: "rgba(234,223,200,0.72)" }}>
                Sanctum power: <span style={{ color: "#E7C777" }}>{currentAscension.powerName}</span>
              </p>
              <p className="text-sm leading-6" style={{ color: "rgba(234,223,200,0.58)" }}>
                {currentAscension.powerDescription}
              </p>
            </div>
          </aside>
        </section>

        <section className="mt-6">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}>
                Choose your quest
              </h2>
              <p className="mt-1 text-sm" style={{ color: "rgba(234,223,200,0.66)" }}>
                Two active paths, both tuned for five-star practice.
              </p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {visibleStudyPaths.map((path) => (
              <Link
                key={path.id}
                href={path.href}
                className="group block rounded-lg p-5 transition duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#E7C777]"
                style={{
                  background: `linear-gradient(145deg, ${path.surface}, rgba(16,31,64,0.96))`,
                  border: `1px solid ${path.colour}66`,
                  boxShadow: `0 18px 45px ${path.colour}16`,
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-md text-2xl" style={{ background: `${path.colour}1f` }} aria-hidden="true">
                      {path.emoji}
                    </span>
                    <div>
                      <h3 className="text-2xl font-bold" style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}>
                        {path.name}
                      </h3>
                      <p className="mt-1 text-sm" style={{ color: path.colour }}>
                        {path.subject}
                      </p>
                    </div>
                  </div>
                  <span className="whitespace-nowrap text-sm" style={{ color: "#F1D78A" }}>
                    {path.difficulty}
                  </span>
                </div>
                <p className="mt-4 min-h-10 text-sm leading-6" style={{ color: "rgba(234,223,200,0.72)" }}>
                  {path.description}
                </p>
                <div className="mt-5 flex items-center justify-between gap-4">
                  <span
                    className="rounded-md px-4 py-2 text-sm font-bold transition group-hover:translate-x-0.5"
                    style={{ background: "#E7C777", color: "#081229" }}
                  >
                    {path.cta}
                  </span>
                  <span className="text-sm" style={{ color: `${path.colour}` }} aria-hidden="true">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section
          className="mt-4 rounded-lg p-4"
          style={{
            background: "linear-gradient(90deg, rgba(68,51,18,0.88), rgba(18,34,70,0.94))",
            border: "1px solid rgba(231,199,119,0.28)",
          }}
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="text-3xl" aria-hidden="true">{TOURNAMENT_PATH.emoji}</span>
              <div>
                <h3 className="text-xl font-bold" style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}>
                  {TOURNAMENT_PATH.name}
                </h3>
                <p className="mt-1 text-sm" style={{ color: "#E7C777" }}>
                  {TOURNAMENT_PATH.subject}
                </p>
                <p className="mt-2 max-w-2xl text-sm leading-6" style={{ color: "rgba(234,223,200,0.72)" }}>
                  {TOURNAMENT_PATH.description}
                </p>
              </div>
            </div>
            {towerUnlocked ? (
              <Link
                href={TOURNAMENT_PATH.href}
                className="inline-flex shrink-0 items-center justify-center rounded-md px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#E7C777]"
                style={{ background: "#E7C777", color: "#081229" }}
              >
                {TOURNAMENT_PATH.cta}
              </Link>
            ) : (
              <span
                className="inline-flex shrink-0 items-center justify-center rounded-md px-5 py-3 text-sm font-bold"
                style={{ background: "rgba(234,223,200,0.1)", color: "rgba(234,223,200,0.68)", border: "1px solid rgba(234,223,200,0.16)" }}
              >
                Unlocks at {TOURNAMENT_PATH.unlockXP} ✦
              </span>
            )}
          </div>
        </section>

        <section className="mt-4 grid gap-4 md:grid-cols-2">
          <Link
            href="/tome"
            className="group rounded-lg p-5 transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#73CBE5]"
            style={{ background: "rgba(20,43,84,0.72)", border: "1px solid rgba(115,203,229,0.24)" }}
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl" aria-hidden="true">📖</span>
              <div>
                <h3 className="text-lg font-bold" style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}>
                  Mastery Report
                </h3>
                <p className="mt-1 text-sm" style={{ color: "rgba(234,223,200,0.68)" }}>
                  Review strengths, weaker topics, and region mastery.
                </p>
              </div>
            </div>
          </Link>

          <Link
            href="/tome"
            className="group rounded-lg p-5 transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#E7C777]"
            style={{ background: "rgba(32,31,57,0.76)", border: "1px solid rgba(231,199,119,0.22)" }}
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl" aria-hidden="true">🏛️</span>
              <div>
                <h3 className="text-lg font-bold" style={{ color: "#F1D78A", fontFamily: "Georgia, serif" }}>
                  Mage Hall
                </h3>
                <p className="mt-1 text-sm" style={{ color: "rgba(234,223,200,0.68)" }}>
                  See rank lore, powers, and the next avatar form.
                </p>
              </div>
            </div>
          </Link>
        </section>
      </main>
    </div>
  );
}
