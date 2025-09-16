export interface Center {
  id: number;
  name: string;
  location: string;
  blogUrl: string;
  threadsUrl?: string;
}

export interface WeeklyProgress {
  [key: number]: {
    blog: number;
    threads: number;
  };
}

export interface HistoryEntry {
  weekOf: string; // ISO date string (YYYY-MM-DD) for the start of the week (Sunday)
  progress: WeeklyProgress;
}

export interface BusinessModel {
  purpose: string;
  mainServices: string;
  vision: string;
  mission: string;
  coreValues: string;
  shortTermGoal: string;
  midTermGoal: string;
  longTermGoal: string;
  detailedPlan: string;
  actionPlan: string;
  mainCampaign: string;
  detailedContent: string;
}

export interface MarketingChecklist {
  [key: string]: boolean;
}
