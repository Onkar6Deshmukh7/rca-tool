import { create } from 'zustand';
import type { SessionState, RCAReport, PastSession } from '../types';

type SessionStore = SessionState & {
  setRawData: (data: object[], columns: string[]) => void;
  setScopingAnswers: (answers: Record<string, string>) => void;
  setConfirmedFramework: (framework: string) => void;
  setRcaReport: (report: RCAReport) => void;
  loadPastSessions: () => void;
  saveSession: (session: PastSession) => void;
  resetSession: () => void;
};

const INITIAL_STATE: SessionState = {
  rawData: [],
  columns: [],
  scopingAnswers: {},
  confirmedFramework: '',
  rcaReport: null,
  pastSessions: [],
};

export const useSessionStore = create<SessionStore>((set) => ({
  ...INITIAL_STATE,

  setRawData: (data: object[], columns: string[]) =>
    set(() => ({
      rawData: data,
      columns,
    })),

  setScopingAnswers: (answers: Record<string, string>) =>
    set(() => ({
      scopingAnswers: answers,
    })),

  setConfirmedFramework: (framework: string) =>
    set(() => ({
      confirmedFramework: framework,
    })),

  setRcaReport: (report: RCAReport) =>
    set(() => ({
      rcaReport: report,
    })),

  loadPastSessions: () => {
    if (typeof window === 'undefined') return;

    try {
      const stored = window.localStorage.getItem('rca_history');
      if (!stored) return;

      const parsed = JSON.parse(stored) as PastSession[];
      if (Array.isArray(parsed)) {
        set(() => ({ pastSessions: parsed }));
      }
    } catch {
      // ignore malformed localStorage
    }
  },

  saveSession: (session: PastSession) =>
    set((state: SessionState) => {
      if (typeof window === 'undefined') {
        return {};
      }

      const updated = [session, ...state.pastSessions].slice(0, 5);

      try {
        window.localStorage.setItem('rca_history', JSON.stringify(updated));
      } catch {
        // ignore storage failures
      }

      return { pastSessions: updated };
    }),

  resetSession: () =>
    set((state: SessionState) => ({
      ...state,
      rawData: [],
      columns: [],
      scopingAnswers: {},
      confirmedFramework: '',
      rcaReport: null,
    })),
}));

