import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Dumbbell, 
  Save, 
  Clock, 
  X, 
  Search
} from 'lucide-react';
import { Exercise, RoutineExerciseItem, WorkoutRoutine } from '../../types';

interface RoutineBuilderProps {
  initialRoutine?: WorkoutRoutine;
  exerciseLibrary: Exercise[];
  onSaveRoutine: (routine: WorkoutRoutine) => void;
  onCancel: () => void;
}

export const RoutineBuilder: React.FC<RoutineBuilderProps> = ({
  initialRoutine,
  exerciseLibrary,
  onSaveRoutine,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialRoutine?.title || 'Novo Treino Personalizado');
  const [description, setDescription] = useState(initialRoutine?.description || 'Programa de treino focado em progressão de carga.');
  const [category, setCategory] = useState(initialRoutine?.category || 'Força e Condicionamento');
  const [difficulty, setDifficulty] = useState<WorkoutRoutine['difficulty']>(initialRoutine?.difficulty || 'Intermediário');
  const [estimatedDuration, setEstimatedDuration] = useState(initialRoutine?.estimatedDurationMinutes || 60);
  const [exercises, setExercises] = useState<RoutineExerciseItem[]>(initialRoutine?.exercises || []);

  // Exercise picker drawer state
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerCategory, setPickerCategory] = useState<string>('Todos');

  const handleAddExerciseFromLibrary = (ex: Exercise) => {
    const newItem: RoutineExerciseItem = {
      id: `re-item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      exerciseId: ex.id,
      exerciseName: ex.name,
      category: ex.category,
      sets: 3,
      reps: '8-10',
      targetRpe: 8,
      targetWeightLbs: 60,
      restSeconds: ex.defaultRestSeconds || 90,
      notes: ex.cues?.[0] || 'Foco no controle de cadência.',
    };

    setExercises([...exercises, newItem]);
    setIsPickerOpen(false);
  };

  const handleMoveExercise = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === exercises.length - 1)) return;
    const updated = [...exercises];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setExercises(updated);
  };

  const handleRemoveExercise = (id: string) => {
    setExercises(exercises.filter(e => e.id !== id));
  };

  const handleUpdateItem = (id: string, field: keyof RoutineExerciseItem, value: any) => {
    setExercises(exercises.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleSave = () => {
    if (!title.trim()) return;

    const routineToSave: WorkoutRoutine = {
      id: initialRoutine?.id || `rot-${Date.now()}`,
      title,
      description,
      category,
      difficulty,
      estimatedDurationMinutes: Number(estimatedDuration),
      exercises,
      createdAt: initialRoutine?.createdAt || new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      tags: Array.from(new Set(exercises.map(e => e.category))),
    };

    onSaveRoutine(routineToSave);
  };

  const filteredLibrary = exerciseLibrary.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(pickerSearch.toLowerCase()) ||
                          ex.primaryMuscle.toLowerCase().includes(pickerSearch.toLowerCase());
    const matchesCat = pickerCategory === 'Todos' || ex.category === pickerCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl">
        <div>
          <span className="text-[10px] text-[#10b981] font-extrabold uppercase tracking-wider block mb-1">
            Editor de Treinos
          </span>
          <h1 className="text-2xl font-black text-white">{initialRoutine ? 'Editar Ficha de Treino' : 'Criar Nova Ficha de Treino'}</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
          >
            Cancelar
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-slate-950 font-black text-xs uppercase tracking-wider transition-all"
          >
            <Save className="w-4 h-4" />
            Salvar Treino
          </button>
        </div>
      </div>

      {/* Routine Metadata Configuration */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Informações Gerais</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Título do Treino *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-bold text-white focus:outline-none focus:border-[#10b981]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#10b981]"
            >
              <option value="Força e Condicionamento">Força e Condicionamento</option>
              <option value="Hipertrofia">Hipertrofia</option>
              <option value="Mobilidade">Mobilidade</option>
              <option value="Resistência">Resistência</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Nível de Dificuldade</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#10b981]"
            >
              <option value="Iniciante">Iniciante</option>
              <option value="Intermediário">Intermediário</option>
              <option value="Avançado">Avançado</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Descrição / Orientação do Treinador</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-[#10b981]"
          />
        </div>
      </div>

      {/* Modular Exercise List Builder */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Sequência de Exercícios ({exercises.length})</h2>
            <p className="text-xs text-slate-400">Configure séries, repetições, carga alvo, RPE e tempo de descanso</p>
          </div>

          <button
            onClick={() => setIsPickerOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs border border-slate-700 transition-all"
          >
            <Plus className="w-4 h-4 text-[#10b981]" />
            Adicionar Exercício da Biblioteca
          </button>
        </div>

        {exercises.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-3">
            <Dumbbell className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-base font-bold text-slate-200">Sua ficha de exercícios está vazia.</p>
            <p className="text-xs text-slate-500">Clique abaixo para escolher exercícios da biblioteca.</p>
            <button
              onClick={() => setIsPickerOpen(true)}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#10b981] text-slate-950 font-bold text-xs"
            >
              + Selecionar Exercícios
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {exercises.map((item, index) => (
              <div 
                key={item.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 transition-all"
              >
                
                {/* Block Header */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-slate-950 border border-slate-800 text-[#10b981] font-mono text-xs font-bold flex items-center justify-center">
                      #{index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white">{item.exerciseName}</h3>
                      <span className="text-[10px] text-slate-400 font-medium">{item.category}</span>
                    </div>
                  </div>

                  {/* Ordering & Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleMoveExercise(index, 'up')}
                      disabled={index === 0}
                      className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveExercise(index, 'down')}
                      disabled={index === exercises.length - 1}
                      className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleRemoveExercise(item.id)}
                      className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-red-400 hover:bg-red-500/20 ml-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Config Controls Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Séries</label>
                    <input
                      type="number"
                      value={item.sets}
                      onChange={(e) => handleUpdateItem(item.id, 'sets', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs font-bold text-white text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Repetições Alvo</label>
                    <input
                      type="text"
                      value={item.reps}
                      onChange={(e) => handleUpdateItem(item.id, 'reps', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs font-bold text-white text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Carga Alvo (kg)</label>
                    <input
                      type="number"
                      value={item.targetWeightLbs || ''}
                      onChange={(e) => handleUpdateItem(item.id, 'targetWeightLbs', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs font-bold text-[#10b981] text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">RPE Alvo (1-10)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      max="10"
                      value={item.targetRpe}
                      onChange={(e) => handleUpdateItem(item.id, 'targetRpe', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs font-bold text-amber-400 text-center"
                    />
                  </div>
                </div>

                {/* Notes & Rest Interval */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Observações do exercício (ex: cadência 3-0-1-0)"
                      value={item.notes || ''}
                      onChange={(e) => handleUpdateItem(item.id, 'notes', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-[#10b981]"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="text-[10px] text-slate-400 uppercase font-bold shrink-0">Descanso:</span>
                    <select
                      value={item.restSeconds}
                      onChange={(e) => handleUpdateItem(item.id, 'restSeconds', Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-1.5 text-xs text-slate-200"
                    >
                      <option value={30}>30 seg</option>
                      <option value={60}>60 seg</option>
                      <option value={90}>90 seg</option>
                      <option value={120}>120 seg</option>
                      <option value={180}>180 seg</option>
                    </select>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Exercise Library Picker Drawer/Modal */}
      {isPickerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl w-full space-y-4 max-h-[85vh] flex flex-col">
            
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Selecionar Exercício</h2>
                <p className="text-xs text-slate-400">Escolha exercícios para adicionar à sequência deste treino</p>
              </div>
              <button onClick={() => setIsPickerOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search & Category filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar exercício por nome ou músculo..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#10b981]"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {['Todos', 'Força', 'Hipertrofia', 'Cardio', 'Mobilidade'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setPickerCategory(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      pickerCategory === cat
                        ? 'bg-[#10b981] text-slate-950 font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercise List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredLibrary.map((ex) => (
                <div
                  key={ex.id}
                  onClick={() => handleAddExerciseFromLibrary(ex)}
                  className="p-3 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-[#10b981]/40 rounded-2xl cursor-pointer flex items-center justify-between transition-all"
                >
                  <div>
                    <h3 className="text-xs font-bold text-white">{ex.name}</h3>
                    <p className="text-[11px] text-slate-400">{ex.category} • {ex.primaryMuscle} • {ex.equipment}</p>
                  </div>
                  <button className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30">
                    + Adicionar
                  </button>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
