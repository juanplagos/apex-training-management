import { 
  Client, 
  Exercise, 
  WorkoutRoutine, 
  ScheduleSession, 
  WorkoutLog, 
  DashboardStats,
  ProgressMetric,
  InjuryNote
} from '../types';
import { 
  INITIAL_CLIENTS, 
  INITIAL_EXERCISES, 
  INITIAL_ROUTINES, 
  INITIAL_SCHEDULE, 
  INITIAL_LOGS, 
  INITIAL_STATS 
} from '../data/mockData';

const STORAGE_KEYS = {
  CLIENTS: 'apex_trainer_clients',
  EXERCISES: 'apex_trainer_exercises',
  ROUTINES: 'apex_trainer_routines',
  SCHEDULE: 'apex_trainer_schedule',
  LOGS: 'apex_trainer_logs',
  STATS: 'apex_trainer_stats',
};

// Helper to safely fetch from localStorage or initialize
function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (error) {
    console.warn(`Error reading localStorage key "${key}":`, error);
    return fallback;
  }
}

function setStored<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving to localStorage key "${key}":`, error);
  }
}

export class StorageService {
  // Clients
  static getClients(): Client[] {
    return getStored<Client[]>(STORAGE_KEYS.CLIENTS, INITIAL_CLIENTS);
  }

  static getClientById(id: string): Client | undefined {
    return this.getClients().find(c => c.id === id);
  }

  static saveClient(client: Client): Client {
    const clients = this.getClients();
    const index = clients.findIndex(c => c.id === client.id);
    if (index >= 0) {
      clients[index] = client;
    } else {
      clients.unshift(client);
    }
    setStored(STORAGE_KEYS.CLIENTS, clients);
    return client;
  }

  static addProgressMetric(clientId: string, metric: Omit<ProgressMetric, 'id'>): Client | undefined {
    const client = this.getClientById(clientId);
    if (!client) return undefined;

    const newMetric: ProgressMetric = {
      ...metric,
      id: `pm-${Date.now()}`
    };

    client.progressMetrics.push(newMetric);
    // Sort metrics by date ascending
    client.progressMetrics.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return this.saveClient(client);
  }

  static addInjuryNote(clientId: string, note: Omit<InjuryNote, 'id'>): Client | undefined {
    const client = this.getClientById(clientId);
    if (!client) return undefined;

    const newNote: InjuryNote = {
      ...note,
      id: `inj-${Date.now()}`
    };

    client.injuryNotes.unshift(newNote);
    return this.saveClient(client);
  }

  static toggleInjuryResolved(clientId: string, injuryId: string): Client | undefined {
    const client = this.getClientById(clientId);
    if (!client) return undefined;

    const note = client.injuryNotes.find(i => i.id === injuryId);
    if (note) {
      note.isResolved = !note.isResolved;
      this.saveClient(client);
    }
    return client;
  }

  // Exercises
  static getExercises(): Exercise[] {
    return getStored<Exercise[]>(STORAGE_KEYS.EXERCISES, INITIAL_EXERCISES);
  }

  static saveExercise(exercise: Exercise): Exercise {
    const exercises = this.getExercises();
    const index = exercises.findIndex(e => e.id === exercise.id);
    if (index >= 0) {
      exercises[index] = exercise;
    } else {
      exercises.unshift(exercise);
    }
    setStored(STORAGE_KEYS.EXERCISES, exercises);
    return exercise;
  }

  // Routines
  static getRoutines(): WorkoutRoutine[] {
    return getStored<WorkoutRoutine[]>(STORAGE_KEYS.ROUTINES, INITIAL_ROUTINES);
  }

  static getRoutineById(id: string): WorkoutRoutine | undefined {
    return this.getRoutines().find(r => r.id === id);
  }

  static saveRoutine(routine: WorkoutRoutine): WorkoutRoutine {
    const routines = this.getRoutines();
    const index = routines.findIndex(r => r.id === routine.id);
    if (index >= 0) {
      routines[index] = routine;
    } else {
      routines.unshift(routine);
    }
    setStored(STORAGE_KEYS.ROUTINES, routines);
    return routine;
  }

  static deleteRoutine(id: string): void {
    const routines = this.getRoutines().filter(r => r.id !== id);
    setStored(STORAGE_KEYS.ROUTINES, routines);
  }

  // Schedule
  static getSchedule(): ScheduleSession[] {
    return getStored<ScheduleSession[]>(STORAGE_KEYS.SCHEDULE, INITIAL_SCHEDULE);
  }

  static saveScheduleSession(session: ScheduleSession): ScheduleSession {
    const schedule = this.getSchedule();
    const index = schedule.findIndex(s => s.id === session.id);
    if (index >= 0) {
      schedule[index] = session;
    } else {
      schedule.unshift(session);
    }
    setStored(STORAGE_KEYS.SCHEDULE, schedule);
    return session;
  }

  static updateSessionStatus(id: string, status: ScheduleSession['status']): void {
    const schedule = this.getSchedule();
    const session = schedule.find(s => s.id === id);
    if (session) {
      session.status = status;
      setStored(STORAGE_KEYS.SCHEDULE, schedule);
    }
  }

  // Workout Logs
  static getLogs(): WorkoutLog[] {
    return getStored<WorkoutLog[]>(STORAGE_KEYS.LOGS, INITIAL_LOGS);
  }

  static saveLog(log: WorkoutLog): WorkoutLog {
    const logs = this.getLogs();
    const index = logs.findIndex(l => l.id === log.id);
    if (index >= 0) {
      logs[index] = log;
    } else {
      logs.unshift(log);
    }
    setStored(STORAGE_KEYS.LOGS, logs);

    // Update client stats
    const client = this.getClientById(log.clientId);
    if (client) {
      client.sessionsCompletedThisMonth += 1;
      client.lastActiveDate = new Date().toISOString().split('T')[0];
      this.saveClient(client);
    }

    return log;
  }

  // Stats
  static getStats(): DashboardStats {
    const clients = this.getClients();
    const activeCount = clients.filter(c => c.status === 'Active').length;

    const baseStats = getStored<DashboardStats>(STORAGE_KEYS.STATS, INITIAL_STATS);
    return {
      ...baseStats,
      activeClients: activeCount,
    };
  }

  // Reset to default seed data
  static resetToDefaults(): void {
    setStored(STORAGE_KEYS.CLIENTS, INITIAL_CLIENTS);
    setStored(STORAGE_KEYS.EXERCISES, INITIAL_EXERCISES);
    setStored(STORAGE_KEYS.ROUTINES, INITIAL_ROUTINES);
    setStored(STORAGE_KEYS.SCHEDULE, INITIAL_SCHEDULE);
    setStored(STORAGE_KEYS.LOGS, INITIAL_LOGS);
    setStored(STORAGE_KEYS.STATS, INITIAL_STATS);
  }
}
