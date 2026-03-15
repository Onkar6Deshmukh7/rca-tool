export type ScopingQuestion = {
  id: string;
  question: string;
  type: 'text' | 'select';
  options?: string[];
};

export type RootCause = {
  cause: string;
  evidence: string;
  likelihood: 'High' | 'Medium' | 'Low';
  recommendation: string;
};

export type RCAReport = {
  problemStatement: string;
  dataObservations: string[];
  rootCauses: RootCause[];
  frameworkSummary: string;
};

export type PastSession = {
  id: string;
  date: string;
  metricType: string;
  problemStatement: string;
  frameworkUsed: string;
  topRootCause: string;
  industry: string;
};

export type SessionState = {
  rawData: object[];
  columns: string[];
  scopingAnswers: Record<string, string>;
  confirmedFramework: string;
  rcaReport: RCAReport | null;
  pastSessions: PastSession[];
};

