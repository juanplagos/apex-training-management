import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Clock, 
  Dumbbell, 
  Edit, 
  Trash2
} from 'lucide-react';
import { WorkoutRoutine } from '../../types';

interface RoutineListProps {
  routines: WorkoutRoutine[];
  onOpenCreateRoutine: () => void;
  onEditRoutine: (routineId: string) => void;
  onDeleteRoutine: (routineId: string) => void;
}

export const RoutineList: React.FC<RoutineListProps> = ({
  routines,
  onOpenCreateRoutine,
  onEditRoutine,
  onDeleteRoutine,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const categories = ['Todos', ...Array.from(new Set(routines.map(r => r.category)))];

  const filtered = routines.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
                          r.description.toLowerCase().includes(search.toLowerCase()) ||
                          r.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchesCat = selectedCategory === 'Todos' || r.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2 uppercase italic">
            <BookOpen className="w-6 h-6 text-[#10b981]" />
            Fichas de Treino
          </h1>
          <p className="text-slate-400 text-xs mt-1 font-medium">
            Protocolos de treino, programas de hipertrofia e fichas personalizadas
          </p>
        </div>

        <button
          onClick={onOpenCreateRoutine}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-slate-950 font-black text-xs uppercase tracking-wider transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Novo Treino
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar treinos por nome, tag ou foco..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#10b981]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-[#10b981] text-slate-950 font-bold shadow-md shadow-[#10b981]/10'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Routine Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.length === 0 ? (
          <div className="col-span-full bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
            <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-200">Nenhum treino encontrado com os filtros selecionados.</p>
          </div>
        ) : (
          filtered.map((routine) => (
            <div
              key={routine.id}
              className="bg-slate-900/90 border border-slate-800 hover:border-[#10b981]/50 rounded-2xl p-5 shadow-lg transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-extrabold uppercase tracking-wider">
                    {routine.category}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 font-mono">
                    {routine.difficulty}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white hover:text-[#10b981] transition-colors">
                    {routine.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {routine.description}
                  </p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {routine.tags.map((tag, idx) => (
                    <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800 font-mono">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Stats Footer */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    ~{routine.estimatedDurationMinutes} min
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Dumbbell className="w-3.5 h-3.5 text-slate-500" />
                    {routine.exercises.length} Exercícios
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    onClick={() => onDeleteRoutine(routine.id)}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-colors"
                    title="Excluir treino"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onEditRoutine(routine.id)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs border border-slate-700 transition-all"
                  >
                    <Edit className="w-3.5 h-3.5 text-[#10b981]" />
                    Editar Ficha
                  </button>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
};
