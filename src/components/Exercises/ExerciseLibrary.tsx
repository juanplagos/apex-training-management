import React, { useState } from 'react';
import { 
  Dumbbell, 
  Search, 
  Plus, 
  Clock, 
  X
} from 'lucide-react';
import { Exercise, ExerciseCategory, MuscleGroup } from '../../types';

interface ExerciseLibraryProps {
  exercises: Exercise[];
  onAddExercise: (exercise: Exercise) => void;
}

export const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({
  exercises,
  onAddExercise,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [selectedMuscle, setSelectedMuscle] = useState<string>('Todos');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Exercise Form
  const [form, setForm] = useState({
    name: '',
    category: 'Força' as ExerciseCategory,
    primaryMuscle: 'Peitoral' as MuscleGroup,
    equipment: 'Barra',
    defaultRestSeconds: 90,
    instructions: '',
    cuesStr: '',
  });

  const muscleGroups: MuscleGroup[] = [
    'Peitoral', 'Costas', 'Quadríceps', 'Posteriores', 'Ombros', 'Bíceps', 'Tríceps', 'Abdômen', 'Glúteos', 'Corpo Todo'
  ];

  const filtered = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase()) ||
                          ex.primaryMuscle.toLowerCase().includes(search.toLowerCase()) ||
                          ex.instructions.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'Todos' || ex.category === selectedCategory;
    const matchesMuscle = selectedMuscle === 'Todos' || ex.primaryMuscle === selectedMuscle;
    return matchesSearch && matchesCat && matchesMuscle;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const created: Exercise = {
      id: `ex-${Date.now()}`,
      name: form.name,
      category: form.category,
      primaryMuscle: form.primaryMuscle,
      equipment: form.equipment || 'Peso Corporal',
      defaultRestSeconds: Number(form.defaultRestSeconds) || 90,
      instructions: form.instructions || 'Execute o movimento com controle.',
      cues: form.cuesStr.split(',').map(s => s.trim()).filter(Boolean),
    };

    onAddExercise(created);
    setIsAddModalOpen(false);
    setForm({
      name: '',
      category: 'Força',
      primaryMuscle: 'Peitoral',
      equipment: 'Barra',
      defaultRestSeconds: 90,
      instructions: '',
      cuesStr: '',
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Dumbbell className="w-6 h-6 text-[#10b981]" />
            Biblioteca de Exercícios
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Catálogo completo de exercícios de força, mobilidade e reabilitação com instruções do treinador
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-slate-950 font-black text-xs uppercase tracking-wider transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Novo Exercício
        </button>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nome, músculo ou dica..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#10b981]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-semibold focus:outline-none focus:border-[#10b981]"
          >
            <option value="Todos">Todas Categoria</option>
            <option value="Força">Força</option>
            <option value="Hipertrofia">Hipertrofia</option>
            <option value="Cardio">Cardio</option>
            <option value="Mobilidade">Mobilidade</option>
            <option value="Reabilitação">Reabilitação</option>
          </select>

          <select
            value={selectedMuscle}
            onChange={(e) => setSelectedMuscle(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-semibold focus:outline-none focus:border-[#10b981]"
          >
            <option value="Todos">Todos Músculos</option>
            {muscleGroups.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.length === 0 ? (
          <div className="col-span-full bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
            <Dumbbell className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-200">Nenhum exercício encontrado com a busca.</p>
          </div>
        ) : (
          filtered.map((ex) => (
            <div 
              key={ex.id}
              className="bg-slate-900/90 border border-slate-800 hover:border-[#10b981]/50 rounded-2xl p-5 space-y-4 shadow-lg transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-extrabold uppercase tracking-wider">
                    {ex.category}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 font-mono">
                    {ex.equipment}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white">{ex.name}</h3>

                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-400 font-bold">
                    Alvo: {ex.primaryMuscle}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {ex.defaultRestSeconds}s Descanso
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 line-clamp-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                {ex.instructions}
              </p>

              {ex.cues && ex.cues.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-[#10b981] uppercase tracking-wider block">Dicas Posturais:</span>
                  <div className="flex flex-wrap gap-1">
                    {ex.cues.map((cue, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                        • {cue}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Custom Exercise Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Cadastrar Novo Exercício</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Nome do Exercício *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Remada Pendlay, Elevação Pélvica"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Categoria</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Força">Força</option>
                    <option value="Hipertrofia">Hipertrofia</option>
                    <option value="Cardio">Cardio</option>
                    <option value="Mobilidade">Mobilidade</option>
                    <option value="Reabilitação">Reabilitação</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Músculo Principal</label>
                  <select
                    value={form.primaryMuscle}
                    onChange={(e) => setForm({ ...form, primaryMuscle: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  >
                    {muscleGroups.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Equipamento Necessário</label>
                  <input
                    type="text"
                    placeholder="Ex: Halteres, Polia, Kettlebell"
                    value={form.equipment}
                    onChange={(e) => setForm({ ...form, equipment: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Tempo de Descanso (seg)</label>
                  <input
                    type="number"
                    value={form.defaultRestSeconds}
                    onChange={(e) => setForm({ ...form, defaultRestSeconds: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Instruções de Execução</label>
                <textarea
                  rows={2}
                  placeholder="Passo a passo da postura e trajetória do movimento..."
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Dicas Posturais (separadas por vírgula)</label>
                <input
                  type="text"
                  placeholder="Ex: Peito aberto, Empurre pelos calcanhares, Ative as escápulas"
                  value={form.cuesStr}
                  onChange={(e) => setForm({ ...form, cuesStr: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#10b981] text-slate-950 font-bold text-xs"
                >
                  Salvar Exercício
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
