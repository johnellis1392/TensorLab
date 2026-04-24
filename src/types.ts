export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Research Frontier' | 'Meta-Layer';

export interface GameMetadata {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  category: string;
  icon?: string;
}

export interface GameProgress {
  unlocked: boolean;
  highScore: number;
  completed: boolean;
  score: number;
}

export interface GlobalState {
  progress: Record<string, GameProgress>;
}
