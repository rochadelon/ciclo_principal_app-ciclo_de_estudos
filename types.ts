
export interface Subject {
  id: string;
  name: string;
  weight: number;
  color: string;
  topics?: string[];
  difficulty?: number; // 1-5
  priority?: 'low' | 'medium' | 'high';
}

export interface CalculatedCycle {
  subjectId: string;
  name: string;
  weight: number;
  hours: number;
  percentage: number;
  color: string;
  topics?: string[];
  // Index signature required for Recharts compatibility
  [key: string]: any;
}

export interface StudyInsight {
  title: string;
  advice: string;
  prioritySubject: string;
}

export interface StudySession {
  sessionNumber: number;
  subjectName: string;
  difficulty: number;
  priority: string;
  durationMinutes: number;
  goal: string;
  focusType: string;
}

export interface DailyStudyPlan {
  summary: string;
  sessions: StudySession[];
  instructions: string[];
}

export interface StudyProfile {
  id: string;
  name: string;
  subjects: Subject[];
  completedBlocks: Record<string, boolean>;
  manualFocusId: string | null;
  workDuration: number;
  breakDuration: number;
  createdAt: number;
}
