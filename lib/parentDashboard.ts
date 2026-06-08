import { prisma } from "@/lib/prisma";
import { buildParentWritingReport } from "@/lib/writingProgress";
import { ALL_KNOWLEDGE_POINTS } from "@/types/game";

const PARENT_PROFILE_SELECT = {
  id: true,
  mageName: true,
  avatarColour: true,
  totalXP: true,
  rank: true,
  auraAlignment: true,
  shadowScore: true,
  weeklyGoal: true,
  attrLogic: true,
  attrInsight: true,
  attrFocus: true,
  attrCraft: true,
  attrWisdom: true,
  badges: {
    select: {
      badgeKey: true,
      tier: true,
      earnedAt: true,
    },
  },
  subjectStats: {
    select: {
      region: true,
      totalAttempts: true,
      correctAttempts: true,
      totalSparks: true,
      bestStreak: true,
      lastPracticed: true,
    },
  },
  questSessions: {
    select: {
      id: true,
      region: true,
      difficulty: true,
      status: true,
      questionCount: true,
      correctCount: true,
      startedAt: true,
    },
    orderBy: { startedAt: "desc" as const },
  },
  quizAttempts: {
    select: {
      region: true,
      knowledgePointCode: true,
      isCorrect: true,
      questSession: {
        select: {
          difficulty: true,
        },
      },
    },
    where: {
      questSessionId: { not: null },
    },
  },
  knowledgeMastery: {
    select: {
      knowledgePointCode: true,
      masteryLevel: true,
      totalAttempts: true,
      firstChoiceCorrect: true,
    },
  },
  integrityEvents: {
    select: {
      eventType: true,
      severity: true,
      sourceSignal: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" as const },
  },
  dailyActivity: {
    orderBy: { activityDate: "desc" as const },
    take: 7,
    select: {
      activityDate: true,
      questCount: true,
      examCount: true,
      writingCount: true,
      sparksEarned: true,
    },
  },
} as const;

const KNOWLEDGE_POINT_LABELS = new Map(
  ALL_KNOWLEDGE_POINTS.map((point) => [point.code, point.name])
);

const REGION_LABELS: Record<string, string> = {
  "Clocktower of Logic": "QR",
  "Forest of Patterns": "AR",
  "Lake of Reflection": "RC",
};

const PERTH_DATE_FORMATTER = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Perth",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function perthDateParts(date: Date) {
  const parts = Object.fromEntries(
    PERTH_DATE_FORMATTER.formatToParts(date).map((part) => [part.type, part.value])
  );

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
  };
}

function formatDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getPerthWeekStart(date: Date) {
  const { year, month, day } = perthDateParts(date);
  const perthMiddayUtc = new Date(Date.UTC(year, month - 1, day, 12));
  const dayOfWeek = perthMiddayUtc.getUTCDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;
  perthMiddayUtc.setUTCDate(perthMiddayUtc.getUTCDate() - daysSinceMonday);

  return formatDateKey(perthMiddayUtc);
}

function buildWeekLabel(weekStart: string) {
  const date = new Date(`${weekStart}T12:00:00Z`);
  return date.toLocaleDateString("en-AU", {
    timeZone: "Australia/Perth",
    day: "2-digit",
    month: "short",
  });
}

function getRecentWeekStarts(weekCount: number) {
  const currentWeek = getPerthWeekStart(new Date());
  const cursor = new Date(`${currentWeek}T12:00:00Z`);

  return Array.from({ length: weekCount }, (_, index) => {
    const week = new Date(cursor);
    week.setUTCDate(cursor.getUTCDate() - index * 7);
    return formatDateKey(week);
  });
}

function buildQuestStatistics(profile: any) {
  const completedQuestSessions = profile.questSessions.filter(
    (session: any) => session.status === "completed"
  );

  const difficultyCounts = new Map<string, number>();
  const regionDifficultyMap = new Map<
    string,
    {
      region: string;
      regionLabel: string;
      difficulty: string;
      questCount: number;
      questionCount: number;
      correctCount: number;
      accuracyPct: number;
    }
  >();

  const recentWeekStarts = new Set(getRecentWeekStarts(8));
  const weeklyMap = new Map<
    string,
    {
      weekStart: string;
      weekLabel: string;
      region: string;
      regionLabel: string;
      difficulty: string;
      questCount: number;
      questionCount: number;
      correctCount: number;
      accuracyPct: number;
      accuracyDeltaPct: number | null;
    }
  >();

  for (const session of completedQuestSessions) {
    difficultyCounts.set(
      session.difficulty,
      (difficultyCounts.get(session.difficulty) ?? 0) + 1
    );

    const key = `${session.region}|${session.difficulty}`;
    const existing =
      regionDifficultyMap.get(key) ??
      {
        region: session.region,
        regionLabel: REGION_LABELS[session.region] ?? session.region,
        difficulty: session.difficulty,
        questCount: 0,
        questionCount: 0,
        correctCount: 0,
        accuracyPct: 0,
      };

    existing.questCount += 1;
    existing.questionCount += session.questionCount;
    existing.correctCount += session.correctCount;
    existing.accuracyPct = Math.round(
      (existing.correctCount / Math.max(existing.questionCount, 1)) * 100
    );
    regionDifficultyMap.set(key, existing);

    const weekStart = getPerthWeekStart(session.completedAt ?? session.startedAt);
    if (recentWeekStarts.has(weekStart)) {
      const weeklyKey = `${weekStart}|${session.region}|${session.difficulty}`;
      const weekly =
        weeklyMap.get(weeklyKey) ??
        {
          weekStart,
          weekLabel: buildWeekLabel(weekStart),
          region: session.region,
          regionLabel: REGION_LABELS[session.region] ?? session.region,
          difficulty: session.difficulty,
          questCount: 0,
          questionCount: 0,
          correctCount: 0,
          accuracyPct: 0,
          accuracyDeltaPct: null,
        };

      weekly.questCount += 1;
      weekly.questionCount += session.questionCount;
      weekly.correctCount += session.correctCount;
      weekly.accuracyPct = Math.round(
        (weekly.correctCount / Math.max(weekly.questionCount, 1)) * 100
      );
      weeklyMap.set(weeklyKey, weekly);
    }
  }

  const groupMap = new Map<
    string,
    {
      region: string;
      difficulty: string;
      knowledgePointCode: string;
      knowledgePointLabel: string;
      questionCount: number;
      correctCount: number;
      accuracyPct: number;
    }
  >();

  for (const attempt of profile.quizAttempts) {
    const difficulty = attempt.questSession?.difficulty ?? "Unknown";
    const knowledgePointCode = attempt.knowledgePointCode ?? "Unknown";
    const key = `${attempt.region}|${difficulty}|${knowledgePointCode}`;
    const existing =
      groupMap.get(key) ??
      {
        region: attempt.region,
        difficulty,
        knowledgePointCode,
        knowledgePointLabel:
          KNOWLEDGE_POINT_LABELS.get(knowledgePointCode) ?? knowledgePointCode,
        questionCount: 0,
        correctCount: 0,
        accuracyPct: 0,
      };

    existing.questionCount += 1;
    existing.correctCount += attempt.isCorrect ? 1 : 0;
    existing.accuracyPct = Math.round(
      (existing.correctCount / Math.max(existing.questionCount, 1)) * 100
    );
    groupMap.set(key, existing);
  }

  const weeklyRowsAscending = Array.from(weeklyMap.values()).sort((a, b) => {
    if (a.weekStart !== b.weekStart) return a.weekStart.localeCompare(b.weekStart);
    if (a.regionLabel !== b.regionLabel) return a.regionLabel.localeCompare(b.regionLabel);
    return a.difficulty.localeCompare(b.difficulty);
  });
  const previousAccuracyByGroup = new Map<string, number>();

  for (const row of weeklyRowsAscending) {
    const groupKey = `${row.region}|${row.difficulty}`;
    const previousAccuracy = previousAccuracyByGroup.get(groupKey);
    row.accuracyDeltaPct =
      previousAccuracy === undefined ? null : row.accuracyPct - previousAccuracy;
    previousAccuracyByGroup.set(groupKey, row.accuracyPct);
  }

  const weeklyRows = weeklyRowsAscending.sort((a, b) => {
    if (a.weekStart !== b.weekStart) return b.weekStart.localeCompare(a.weekStart);
    if (a.regionLabel !== b.regionLabel) return a.regionLabel.localeCompare(b.regionLabel);
    return a.difficulty.localeCompare(b.difficulty);
  });

  return {
    totalCompletedQuests: completedQuestSessions.length,
    totalStartedQuests: profile.questSessions.length,
    difficultyBreakdown: Array.from(difficultyCounts.entries()).map(
      ([difficulty, questCount]) => ({
        difficulty,
        questCount,
      })
    ),
    regionDifficultyRows: Array.from(regionDifficultyMap.values()).sort((a, b) => {
      if (a.regionLabel !== b.regionLabel) return a.regionLabel.localeCompare(b.regionLabel);
      return a.difficulty.localeCompare(b.difficulty);
    }),
    knowledgePointRows: Array.from(groupMap.values()).sort((a, b) => {
      if (a.region !== b.region) return a.region.localeCompare(b.region);
      if (a.difficulty !== b.difficulty) return a.difficulty.localeCompare(b.difficulty);
      return a.knowledgePointCode.localeCompare(b.knowledgePointCode);
    }),
    weeklyRows,
  };
}

function mapParentProfile(profile: any) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const recentCutoff = sevenDaysAgo.toISOString();
  const recentIntegrityEvents = profile.integrityEvents.filter(
    (event: any) => event.createdAt.toISOString() >= recentCutoff && event.severity >= 10
  );

  const hasPatterns = recentIntegrityEvents.length > 0;

  const eventTypeLabels: Record<string, string> = {
    rapid_retry: "Repeated rapid retries on questions",
    fast_answer: "Answers submitted faster than minimum reading time",
    hint_abuse: "Excessive hint usage before attempting",
    skip_reflection: "Reflection steps skipped",
    impossible_score: "Score pattern inconsistent with session length",
  };

  const details = Array.from(
    new Set<string>(recentIntegrityEvents.map((event: any) => String(event.eventType)))
  ).map((type) => eventTypeLabels[type] ?? type);

  const summary = hasPatterns
    ? "Some patterns that may indicate quick guessing were detected. This is common and normal. Encourage your child to read each question fully before answering."
    : "Learning patterns look healthy — no shortcut behaviour detected.";

  const {
    knowledgeMastery,
    integrityEvents,
    dailyActivity,
    questSessions,
    quizAttempts,
    ...rest
  } = profile;

  return {
    ...rest,
    knowledgeMasteries: knowledgeMastery,
    recentActivity: dailyActivity,
    questStatistics: buildQuestStatistics({
      ...profile,
      questSessions,
      quizAttempts,
    }),
    integrityReport: {
      hasPatterns,
      summary,
      details,
    },
  };
}

export async function getParentProfiles() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const profiles = await prisma.profile.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      ...PARENT_PROFILE_SELECT,
      integrityEvents: {
        ...PARENT_PROFILE_SELECT.integrityEvents,
        where: { createdAt: { gte: thirtyDaysAgo } },
      },
    },
  });

  return profiles.map(mapParentProfile);
}

export async function getParentProfile(profileId: number) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: {
      ...PARENT_PROFILE_SELECT,
      integrityEvents: {
        ...PARENT_PROFILE_SELECT.integrityEvents,
        where: { createdAt: { gte: thirtyDaysAgo } },
      },
    },
  });

  if (!profile) return null;
  const writingPayload = await buildParentWritingReport(profileId);
  return {
    ...mapParentProfile(profile),
    ...writingPayload,
  };
}
