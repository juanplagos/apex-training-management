export type ClientStatus = 'Active' | 'Paused' | 'Onboarding';

export type ExerciseCategory = 
  | 'Strength' 
  | 'Hypertrophy' 
  | 'Cardio' 
  | 'Mobility' 
  | 'Rehab' 
  | 'Core' 
  | 'Força' 
  | 'Mobilidade' 
  | 'Reabilitação'
  | string;

export type MuscleGroup = 
  | 'Chest' 
  | 'Back' 
  | 'Quads' 
  | 'Hamstrings' 
  | 'Shoulders' 
  | 'Biceps' 
  | 'Triceps' 
  | 'Abs' 
  | 'Glutes' 
  | 'Calves' 
  | 'Full Body'
  | 'Peitoral'
  | 'Costas'
  | 'Quadríceps'
  | 'Posteriores'
  | 'Ombros'
  | 'Bíceps'
  | 'Tríceps'
  | 'Abdômen'
  | 'Glúteos'
  | 'Corpo Todo'
  | string;

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  primaryMuscle: MuscleGroup;
  secondaryMuscles?: MuscleGroup[];
  equipment: string;
  videoUrl?: string;
  instructions: string;
  cues?: string[];
  defaultRestSeconds: number;
}

export interface RoutineExerciseItem {
  id: string; // unique instance id in routine
  exerciseId: string;
  exerciseName: string;
  category: ExerciseCategory;
  sets: number;
  reps: string; // e.g. "8-10" or "12" or "30s"
  targetRpe: number; // Rate of Perceived Exertion (1-10)
  targetWeightLbs?: number;
  restSeconds: number;
  notes?: string;
  supersetGroup?: string; // e.g., 'A', 'B'
}

export interface WorkoutRoutine {
  id: string;
  title: string;
  description: string;
  category: string;
  estimatedDurationMinutes: number;
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado' | 'Beginner' | 'Intermediate' | 'Advanced';
  exercises: RoutineExerciseItem[];
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

export interface ProgressMetric {
  id: string;
  date: string;
  weightLbs: number;
  bodyFatPercentage?: number;
  bench1RM?: number;
  squat1RM?: number;
  deadlift1RM?: number;
  ohp1RM?: number;
  notes?: string;
}

export interface InjuryNote {
  id: string;
  date: string;
  title: string;
  description: string;
  severity: 'Baixa' | 'Moderada' | 'Alta' | 'Low' | 'Moderate' | 'High';
  affectedBodyParts: string[];
  isResolved: boolean;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  status: ClientStatus;
  primaryGoal: string;
  assignedRoutineIds: string[];
  injuryNotes: InjuryNote[];
  progressMetrics: ProgressMetric[];
  startDate: string;
  lastActiveDate: string;
  weeklyTargetSessions: number;
  sessionsCompletedThisMonth: number;
  trainerNotes: string;
}

export interface ScheduleSession {
  id: string;
  clientId: string;
  clientName: string;
  clientAvatar: string;
  routineId?: string;
  routineTitle?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'In Progress';
  location: string;
  notes?: string;
}

export interface CompletedSetLog {
  setNumber: number;
  targetReps: string;
  actualReps: number;
  targetWeightLbs?: number;
  actualWeightLbs: number;
  targetRpe: number;
  actualRpe: number;
  completed: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: CompletedSetLog[];
  notes?: string;
}

export interface WorkoutLog {
  id: string;
  routineId: string;
  routineTitle: string;
  clientId: string;
  clientName: string;
  date: string; // YYYY-MM-DD or ISO string
  durationMinutes: number;
  overallRpe: number; // 1-10
  totalVolumeLbs: number;
  exerciseLogs: ExerciseLog[];
}

export interface DashboardStats {
  activeClients: number;
  workoutsThisWeek: number;
  monthlyRevenue: number;
  totalTrainingHours: number;
  clientComplianceRate: number; // percentage
}
