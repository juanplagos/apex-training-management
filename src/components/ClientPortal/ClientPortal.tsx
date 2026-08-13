import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Clock, 
  Dumbbell, 
  Star, 
  Check, 
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Client, WorkoutRoutine, WorkoutLog, CompletedSetLog, ExerciseLog } from '../../types';

interface ClientPortalProps {
  client: Client;
  assignedRoutines: WorkoutRoutine[];
  onSaveLog: (log: WorkoutLog) => void;
  onSwitchToTrainerMode: () => void;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({
  client,
  assignedRoutines,
  onSaveLog,
  onSwitchToTrainerMode,
}) => {
  const [selectedRoutine, setSelectedRoutine] = useState<WorkoutRoutine | null>(
    assignedRoutines[0] || null
  );

  // Active workout session logging state
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);

  // Exercise set logs state: { [exerciseId]: CompletedSetLog[] }
  const [exerciseLogsState, setExerciseLogsState] = useState<{ [exerciseId: string]: CompletedSetLog[] }>({});

  // Rest Timer State
  const [restTimerSeconds, setRestTimerSeconds] = useState<number | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Post Workout Modal
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [sessionOverallRpe, setSessionOverallRpe] = useState(8);
  const [feelingRating, setFeelingRating] = useState(5);

  const [sessionCompleted, setSessionCompleted] = useState(false);

  // Sync selected routine if assigned routines change
  useEffect(() => {
    if (!selectedRoutine && assignedRoutines.length > 0) {
      setSelectedRoutine(assignedRoutines[0]);
    }
  }, [assignedRoutines, selectedRoutine]);

  // Rest timer interval countdown
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && restTimerSeconds !== null && restTimerSeconds > 0) {
      interval = setInterval(() => {
        setRestTimerSeconds(prev => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (restTimerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, restTimerSeconds]);

  const handleStartWorkout = () => {
    if (!selectedRoutine) return;

    // Initialize set logs state for each exercise in routine
    const initialLogs: { [exId: string]: CompletedSetLog[] } = {};
    selectedRoutine.exercises.forEach(ex => {
      const sets: CompletedSetLog[] = [];
      for (let i = 1; i <= ex.sets; i++) {
        sets.push({
          setNumber: i,
          targetReps: ex.reps,
          actualReps: parseInt(ex.reps) || 8,
          targetWeightLbs: ex.targetWeightLbs || 40,
          actualWeightLbs: ex.targetWeightLbs || 40,
          targetRpe: ex.targetRpe,
          actualRpe: ex.targetRpe,
          completed: false,
        });
      }
      initialLogs[ex.id] = sets;
    });

    setExerciseLogsState(initialLogs);
    setIsSessionActive(true);
    setActiveExerciseIndex(0);
    setSessionCompleted(false);
  };

  const handleToggleSetComplete = (exId: string, setIdx: number) => {
    const sets = [...(exerciseLogsState[exId] || [])];
    const isNowCompleted = !sets[setIdx].completed;
    sets[setIdx].completed = isNowCompleted;

    setExerciseLogsState({
      ...exerciseLogsState,
      [exId]: sets,
    });

    // If completed set, trigger rest timer!
    if (isNowCompleted) {
      const currentEx = selectedRoutine?.exercises.find(e => e.id === exId);
      const restTime = currentEx?.restSeconds || 60;
      setRestTimerSeconds(restTime);
      setIsTimerRunning(true);
    }
  };

  const handleSetFieldChange = (exId: string, setIdx: number, field: keyof CompletedSetLog, value: any) => {
    const sets = [...(exerciseLogsState[exId] || [])];
    sets[setIdx] = { ...sets[setIdx], [field]: value };
    setExerciseLogsState({
      ...exerciseLogsState,
      [exId]: sets,
    });
  };

  const handleFinishWorkoutClick = () => {
    setIsFinishModalOpen(true);
  };

  const handleSubmitFinalLog = () => {
    if (!selectedRoutine) return;

    // Calculate total volume
    let totalVolume = 0;
    const compiledLogs: ExerciseLog[] = selectedRoutine.exercises.map(ex => {
      const sets = exerciseLogsState[ex.id] || [];
      sets.forEach(s => {
        if (s.completed) {
          totalVolume += (s.actualReps * s.actualWeightLbs);
        }
      });
      return {
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        sets,
      };
    });

    const newWorkoutLog: WorkoutLog = {
      id: `log-${Date.now()}`,
      routineId: selectedRoutine.id,
      routineTitle: selectedRoutine.title,
      clientId: client.id,
      clientName: client.name,
      date: new Date().toISOString().split('T')[0],
      durationMinutes: selectedRoutine.estimatedDurationMinutes,
      overallRpe: sessionOverallRpe,
      totalVolumeLbs: totalVolume,
      exerciseLogs: compiledLogs,
    };

    onSaveLog(newWorkoutLog);
    setIsFinishModalOpen(false);
    setIsSessionActive(false);
    setSessionCompleted(true);

    // Trigger celebratory confetti!
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const activeExercise = selectedRoutine?.exercises[activeExerciseIndex];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn pb-12">
      
      {/* Mobile-First Header Switcher Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-cyan-500/30 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <img 
              src={client.avatar} 
              alt={client.name} 
              className="w-14 h-14 rounded-2xl object-cover border-2 border-cyan-400 shadow-md shadow-cyan-500/20"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold uppercase">
                  Portal do Aluno
                </span>
                <span className="text-xs text-slate-400">Vendo como {client.name}</span>
              </div>
              <h1 className="text-xl font-extrabold text-white mt-1">Treino Recomendado</h1>
            </div>
          </div>

          <button
            onClick={onSwitchToTrainerMode}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700"
          >
            ← Modo Treinador
          </button>
        </div>
      </div>

      {/* Routine Selector Dropdown if multiple assigned */}
      {!isSessionActive && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Selecionar Treino:</span>
          <select
            value={selectedRoutine?.id || ''}
            onChange={(e) => {
              const found = assignedRoutines.find(r => r.id === e.target.value);
              if (found) setSelectedRoutine(found);
            }}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-cyan-300 font-bold focus:outline-none"
          >
            {assignedRoutines.map(r => (
              <option key={r.id} value={r.id}>{r.title} (~{r.estimatedDurationMinutes}min)</option>
            ))}
          </select>
        </div>
      )}

      {/* Celebration Card after Workout Submission */}
      {sessionCompleted && (
        <div className="bg-gradient-to-r from-emerald-950/80 to-slate-900 border border-emerald-500/40 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto text-2xl font-bold">
            🏆
          </div>
          <h2 className="text-2xl font-black text-white">Treino Registrado com Sucesso!</h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            Excelente trabalho! O registro de suas séries e esforço foi salvo.
          </p>
          <button
            onClick={() => setSessionCompleted(false)}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
          >
            Voltar ao Painel
          </button>
        </div>
      )}

      {/* PRE-WORKOUT VIEW */}
      {!isSessionActive && !sessionCompleted && selectedRoutine && (
        <div className="space-y-6">
          
          {/* Routine Hero Banner */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase">
                {selectedRoutine.category}
              </span>
              <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-500" /> ~{selectedRoutine.estimatedDurationMinutes} min</span>
                <span className="flex items-center gap-1"><Dumbbell className="w-3.5 h-3.5 text-slate-500" /> {selectedRoutine.exercises.length} Exercícios</span>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-black text-white">{selectedRoutine.title}</h2>
              <p className="text-xs text-slate-300 mt-1">{selectedRoutine.description}</p>
            </div>

            <button
              onClick={handleStartWorkout}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-sm tracking-wider uppercase shadow-xl shadow-emerald-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              Iniciar Treino Agora
            </button>
          </div>

          {/* Exercise Preview List */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Lista de Exercícios ({selectedRoutine.exercises.length})</h3>
            {selectedRoutine.exercises.map((ex, idx) => (
              <div key={ex.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{ex.exerciseName}</h4>
                    <p className="text-xs text-slate-400">{ex.sets} séries x {ex.reps} reps • Carga: {ex.targetWeightLbs || 0} kg</p>
                  </div>
                </div>

                <span className="text-xs font-bold text-amber-400 font-mono">
                  RPE {ex.targetRpe}
                </span>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ACTIVE WORKOUT SESSION LOGGER MODE */}
      {isSessionActive && selectedRoutine && (
        <div className="space-y-6">
          
          {/* Active Top Navigation Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4 sticky top-16 z-30 shadow-2xl">
            <div>
              <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider block">Em Treino • {selectedRoutine.title}</span>
              <h2 className="text-sm font-bold text-white">Exercício {activeExerciseIndex + 1} de {selectedRoutine.exercises.length}</h2>
            </div>

            <button
              onClick={handleFinishWorkoutClick}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs shadow-md shadow-emerald-500/20"
            >
              Concluir & Finalizar
            </button>
          </div>

          {/* Rest Timer Floating Bar if active */}
          {restTimerSeconds !== null && restTimerSeconds > 0 && (
            <div className="bg-gradient-to-r from-cyan-950 to-slate-900 border border-cyan-500/40 rounded-2xl p-4 flex items-center justify-between text-cyan-300 shadow-xl animate-scaleIn">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-cyan-400 animate-spin" />
                <div>
                  <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">Descanso Em Andamento</span>
                  <span className="text-lg font-black font-mono text-white">{restTimerSeconds}s Restantes</span>
                </div>
              </div>

              <button
                onClick={() => { setRestTimerSeconds(null); setIsTimerRunning(false); }}
                className="px-3 py-1 rounded-lg bg-slate-800 text-xs text-slate-300 hover:text-white"
              >
                Pular Descanso
              </button>
            </div>
          )}

          {/* Exercise Card List */}
          {activeExercise && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-2xl">
              
              {/* Exercise Title & Cue */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase">
                    {activeExercise.category}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">RPE Alvo: {activeExercise.targetRpe}</span>
                </div>

                <h3 className="text-2xl font-black text-white">{activeExercise.exerciseName}</h3>

                {activeExercise.notes && (
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                    <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{activeExercise.notes}</span>
                  </div>
                )}
              </div>

              {/* Set Logging Table */}
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-2 text-[10px] text-slate-500 font-mono uppercase font-bold px-2">
                  <span className="col-span-2">Série</span>
                  <span className="col-span-3 text-center">Carga (kg)</span>
                  <span className="col-span-3 text-center">Reps</span>
                  <span className="col-span-4 text-center">Status</span>
                </div>

                {(exerciseLogsState[activeExercise.id] || []).map((set, setIdx) => (
                  <div 
                    key={setIdx}
                    className={`grid grid-cols-12 gap-2 items-center p-3 rounded-2xl border transition-all ${
                      set.completed 
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-white' 
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="col-span-2 font-mono font-bold text-xs text-emerald-400">
                      #{set.setNumber}
                    </span>

                    <div className="col-span-3">
                      <input
                        type="number"
                        value={set.actualWeightLbs}
                        onChange={(e) => handleSetFieldChange(activeExercise.id, setIdx, 'actualWeightLbs', Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl py-1.5 text-center text-xs font-bold text-white font-mono"
                      />
                    </div>

                    <div className="col-span-3">
                      <input
                        type="number"
                        value={set.actualReps}
                        onChange={(e) => handleSetFieldChange(activeExercise.id, setIdx, 'actualReps', Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl py-1.5 text-center text-xs font-bold text-white font-mono"
                      />
                    </div>

                    <div className="col-span-4 flex items-center justify-center">
                      <button
                        onClick={() => handleToggleSetComplete(activeExercise.id, setIdx)}
                        className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                          set.completed 
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' 
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {set.completed ? 'Feito' : 'Marcar'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation Between Exercises */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <button
                  onClick={() => setActiveExerciseIndex(Math.max(0, activeExerciseIndex - 1))}
                  disabled={activeExerciseIndex === 0}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold disabled:opacity-30"
                >
                  ← Exercício Anterior
                </button>

                {activeExerciseIndex < selectedRoutine.exercises.length - 1 ? (
                  <button
                    onClick={() => setActiveExerciseIndex(activeExerciseIndex + 1)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                  >
                    Próximo Exercício →
                  </button>
                ) : (
                  <button
                    onClick={handleFinishWorkoutClick}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20"
                  >
                    Finalizar Treino
                  </button>
                )}
              </div>

            </div>
          )}

        </div>
      )}

      {/* Post Workout Feedback Modal */}
      {isFinishModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 lg:p-8 max-w-md w-full space-y-6 shadow-2xl animate-scaleIn">
            
            <div>
              <h2 className="text-xl font-bold text-white">Treino Concluído!</h2>
              <p className="text-xs text-slate-400">Avalie a intensidade da sua sessão</p>
            </div>

            {/* Overall RPE Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300 uppercase">RPE Geral da Sessão (1-10)</label>
                <span className="text-sm font-black text-amber-400 font-mono">{sessionOverallRpe}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={sessionOverallRpe}
                onChange={(e) => setSessionOverallRpe(Number(e.target.value))}
                className="w-full accent-amber-400 bg-slate-950"
              />
            </div>

            {/* Feeling Rating Stars */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300 uppercase">Nível de Disposição</label>
              <div className="flex items-center justify-center gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    onClick={() => setFeelingRating(star)}
                    className={`w-6 h-6 cursor-pointer transition-transform hover:scale-110 ${
                      star <= feelingRating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsFinishModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={handleSubmitFinalLog}
                className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20"
              >
                Salvar Registro
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
