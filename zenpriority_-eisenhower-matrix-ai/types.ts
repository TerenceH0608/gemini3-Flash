
export enum Quadrant {
  DO_FIRST = 'Q1', // Important & Urgent
  SCHEDULE = 'Q2', // Important & Not Urgent
  DELEGATE = 'Q3', // Not Important & Urgent
  ELIMINATE = 'Q4' // Not Important & Not Urgent
}

export interface Task {
  id: string;
  title: string;
  description: string;
  quadrant: Quadrant;
  isCompleted: boolean;
  dueDate?: string;
  createdAt: number;
  subTasks?: { id: string; text: string; completed: boolean }[];
}

export interface AICoachState {
  isThinking: boolean;
  suggestion?: string;
  error?: string;
}
