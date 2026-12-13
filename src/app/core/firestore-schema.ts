import { Timestamp } from 'firebase/firestore';

/**
 * Meta anual de leitura do usuário.
 */
export interface UserGoal {
  year: number;
  target: number;
}

/**
 * Preferências de utilização dos recursos de IA.
 */
export interface UserAiPreferences {
  allowReviewAnalysis: boolean;
  allowReviewAnalysisAt: Timestamp | null;
}

/**
 * Informações de sequência de leitura.
 */
export interface UserStreak {
  longest: number;
  updatedAt: Timestamp;
}

/**
 * Documento persistido em users/{uid}.
 */
export interface UserDoc {
  displayName?: string;
  createdAt: Timestamp;
  goal: UserGoal;
  aiPreferences: UserAiPreferences;
  streak?: UserStreak | null;
}
