import { useEffect, useState } from 'react';
import {
  AppState,
  CertLevel,
  DomainCategory,
  ExamResultRecord,
  LabAttemptRecord,
  SRSRecord,
  StudyPlanConfig,
  TutorMessage,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'netmaster_cisco_state_v1';

const todayStr = () => new Date().toISOString().slice(0, 10);

export const INITIAL_STATE: AppState = {
  theme: 'dark',
  profile: {
    name: 'Network Engineer',
    email: 'learner@netmaster.local',
    activeCert: 'CCNA',
    passingScorePercent: 80,
  },
  studyPlan: {
    dailyMinutes: 60,
    track: 'CCNA_90',
    startDate: todayStr(),
  },
  completedLessons: [],
  completedLabs: [],
  labAttempts: {},
  completedCli: {},
  completedTickets: {},
  examHistory: [],
  srsCards: {},
  studyMinutesLogged: 0,
  streakDays: 1,
  lastStudyDate: todayStr(),
  tutorHistory: [],
  domainMastery: {
    Fundamentals: 0,
    Switching: 0,
    Routing: 0,
    Services: 0,
    Security: 0,
    Automation: 0,
    Design: 0,
    Troubleshooting: 0,
  },
};

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: { ...INITIAL_STATE.profile, ...(parsed.profile ?? {}) },
      studyPlan: { ...INITIAL_STATE.studyPlan, ...(parsed.studyPlan ?? {}) },
      labAttempts: parsed.labAttempts ?? {},
      domainMastery: { ...INITIAL_STATE.domainMastery, ...(parsed.domainMastery ?? {}) },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const touchStreak = (prev: AppState): { streakDays: number; lastStudyDate: string } => {
    const today = todayStr();
    if (prev.lastStudyDate === today) {
      return { streakDays: prev.streakDays, lastStudyDate: today };
    }
    const prevDate = new Date(prev.lastStudyDate);
    const curDate = new Date(today);
    const diffDays = Math.round((curDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    return {
      streakDays: diffDays === 1 ? prev.streakDays + 1 : 1,
      lastStudyDate: today,
    };
  };

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  const setActiveCert = (activeCert: CertLevel) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, activeCert } }));
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const updateStudyPlan = (patch: Partial<StudyPlanConfig>) => {
    setState((prev) => ({ ...prev, studyPlan: { ...prev.studyPlan, ...patch } }));
  };

  const markLessonComplete = (lessonId: string, domain: DomainCategory, minutes = 20) => {
    setState((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      const streak = touchStreak(prev);
      return {
        ...prev,
        ...streak,
        completedLessons: [...prev.completedLessons, lessonId],
        studyMinutesLogged: prev.studyMinutesLogged + minutes,
        domainMastery: {
          ...prev.domainMastery,
          [domain]: Math.min(100, (prev.domainMastery[domain] ?? 0) + 18),
        },
      };
    });
  };

  const recordCliCompletion = (scenarioId: string, score: number) => {
    setState((prev) => {
      const streak = touchStreak(prev);
      const best = Math.max(prev.completedCli[scenarioId] ?? 0, score);
      return {
        ...prev,
        ...streak,
        completedCli: { ...prev.completedCli, [scenarioId]: best },
        studyMinutesLogged: prev.studyMinutesLogged + 15,
        domainMastery: {
          ...prev.domainMastery,
          Switching: Math.min(100, prev.domainMastery.Switching + 8),
          Routing: Math.min(100, prev.domainMastery.Routing + 8),
        },
      };
    });
  };

  const recordLabCompleted = (labId: string) => {
    setState((prev) => {
      if (prev.completedLabs.includes(labId)) return prev;
      const streak = touchStreak(prev);
      return {
        ...prev,
        ...streak,
        completedLabs: [...prev.completedLabs, labId],
        studyMinutesLogged: prev.studyMinutesLogged + 20,
      };
    });
  };

  const recordLabAttempt = (attempt: LabAttemptRecord) => {
    setState((prev) => {
      const streak = touchStreak(prev);
      const prevBest = prev.labAttempts[attempt.scenarioId]?.percent ?? -1;
      const shouldKeep = attempt.percent >= prevBest;
      const nextLabs =
        attempt.percent >= 70 && !prev.completedLabs.includes(attempt.scenarioId)
          ? [...prev.completedLabs, attempt.scenarioId]
          : prev.completedLabs;
      return {
        ...prev,
        ...streak,
        completedLabs: nextLabs,
        labAttempts: shouldKeep
          ? { ...prev.labAttempts, [attempt.scenarioId]: attempt }
          : prev.labAttempts,
        studyMinutesLogged: prev.studyMinutesLogged + Math.max(5, Math.round(attempt.durationSec / 60)),
        domainMastery: {
          ...prev.domainMastery,
          Routing: Math.min(100, prev.domainMastery.Routing + (attempt.percent >= 70 ? 6 : 2)),
          Troubleshooting: Math.min(100, prev.domainMastery.Troubleshooting + (attempt.faultResolved ? 10 : 2)),
        },
      };
    });
  };

  const recordTicketSolved = (ticketId: string, score: number, domain: DomainCategory) => {
    setState((prev) => {
      const streak = touchStreak(prev);
      return {
        ...prev,
        ...streak,
        completedTickets: {
          ...prev.completedTickets,
          [ticketId]: { score: Math.max(prev.completedTickets[ticketId]?.score ?? 0, score), solvedAt: Date.now() },
        },
        studyMinutesLogged: prev.studyMinutesLogged + 20,
        domainMastery: {
          ...prev.domainMastery,
          Troubleshooting: Math.min(100, prev.domainMastery.Troubleshooting + 20),
          [domain]: Math.min(100, (prev.domainMastery[domain] ?? 0) + 12),
        },
      };
    });
  };

  const recordExamResult = (result: ExamResultRecord) => {
    setState((prev) => {
      const streak = touchStreak(prev);
      const nextMastery = { ...prev.domainMastery };
      Object.entries(result.domainBreakdown).forEach(([dom, val]) => {
        if (val.total > 0) {
          const pct = Math.round((val.correct / val.total) * 100);
          const key = dom as DomainCategory;
          nextMastery[key] = Math.round((nextMastery[key] ?? 0) * 0.4 + pct * 0.6);
        }
      });
      return {
        ...prev,
        ...streak,
        examHistory: [result, ...prev.examHistory].slice(0, 30),
        studyMinutesLogged: prev.studyMinutesLogged + Math.max(5, Math.round(result.durationSec / 60)),
        domainMastery: nextMastery,
      };
    });
  };

  const reviewFlashcard = (cardId: string, quality: 1 | 3 | 4 | 5) => {
    setState((prev) => {
      const current: SRSRecord = prev.srsCards[cardId] ?? {
        cardId,
        intervalDays: 0,
        easeFactor: 2.5,
        repetitions: 0,
        nextReviewAt: Date.now(),
      };
      let intervalDays = 1;
      let repetitions = current.repetitions;
      let easeFactor = current.easeFactor;

      if (quality < 3) {
        repetitions = 0;
        intervalDays = 1;
      } else {
        if (repetitions === 0) intervalDays = 1;
        else if (repetitions === 1) intervalDays = 4;
        else intervalDays = Math.round(current.intervalDays * easeFactor);
        repetitions += 1;
        easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
      }

      const updated: SRSRecord = {
        cardId,
        intervalDays,
        easeFactor,
        repetitions,
        nextReviewAt: Date.now() + intervalDays * 24 * 60 * 60 * 1000,
      };

      const streak = touchStreak(prev);
      return {
        ...prev,
        ...streak,
        srsCards: { ...prev.srsCards, [cardId]: updated },
      };
    });
  };

  const appendTutorMessages = (msgs: TutorMessage[]) => {
    setState((prev) => ({
      ...prev,
      tutorHistory: [...prev.tutorHistory, ...msgs].slice(-40),
    }));
  };

  const clearTutorHistory = () => {
    setState((prev) => ({ ...prev, tutorHistory: [] }));
  };

  const exportProgressJson = (): string => JSON.stringify(state, null, 2);

  const importProgressJson = (raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.profile) return false;
      setState({
        ...INITIAL_STATE,
        ...parsed,
        profile: { ...INITIAL_STATE.profile, ...parsed.profile },
        studyPlan: { ...INITIAL_STATE.studyPlan, ...(parsed.studyPlan ?? {}) },
        domainMastery: { ...INITIAL_STATE.domainMastery, ...(parsed.domainMastery ?? {}) },
      });
      return true;
    } catch {
      return false;
    }
  };

  const resetAllProgress = () => {
    setState({ ...INITIAL_STATE, theme: state.theme });
  };

  return {
    state,
    toggleTheme,
    setActiveCert,
    updateProfile,
    updateStudyPlan,
    markLessonComplete,
    recordCliCompletion,
    recordLabCompleted,
    recordLabAttempt,
    recordTicketSolved,
    recordExamResult,
    reviewFlashcard,
    appendTutorMessages,
    clearTutorHistory,
    exportProgressJson,
    importProgressJson,
    resetAllProgress,
  };
}
