import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Dumbbell, 
  Plus, 
  AlertTriangle, 
  TrendingUp, 
  UserCheck, 
  Mail, 
  Phone, 
  CheckCircle2, 
  Clock, 
  ShieldAlert,
  BookOpen,
  X
} from 'lucide-react';
import { Client, WorkoutRoutine, WorkoutLog, ProgressMetric, InjuryNote } from '../../types';

interface ClientDetailProps {
  client: Client;
  allRoutines: WorkoutRoutine[];
  allLogs: WorkoutLog[];
  onBack: () => void;
  onUpdateClient: (updatedClient: Client) => void;
  onAddMetric: (clientId: string, metric: Omit<ProgressMetric, 'id'>) => void;
  onAddInjury: (clientId: string, injury: Omit<InjuryNote, 'id'>) => void;
  onToggleInjuryResolved: (clientId: string, injuryId: string) => void;
  onSwitchToPortal: (clientId: string) => void;
  onOpenRoutineBuilder: (routineId?: string) => void;
}

export const ClientDetail: React.FC<ClientDetailProps> = ({
  client,
  allRoutines,
  allLogs,
  onBack,
  onUpdateClient,
  onAddMetric,
  onAddInjury,
  onToggleInjuryResolved,
  onSwitchToPortal,
  onOpenRoutineBuilder,
}) => {
  const [activeTab, setActiveTab] = useState<'programs' | 'progress' | 'history' | 'injuries'>('programs');
  
  // Modals state
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isAddMetricModalOpen, setIsAddMetricModalOpen] = useState(false);
  const [isAddInjuryModalOpen, setIsAddInjuryModalOpen] = useState(false);

  // New Metric state
  const [metricForm, setMetricForm] = useState({
    date: new Date().toISOString().split('T')[0],
    weightLbs: 80,
    bodyFatPercentage: 18,
    bench1RM: 100,
    squat1RM: 140,
    deadlift1RM: 180,
    notes: '',
  });

  // New Injury state
  const [injuryForm, setInjuryForm] = useState({
    date: new Date().toISOString().split('T')[0],
    title: '',
    description: '',
    severity: 'Moderada' as InjuryNote['severity'],
    affectedBodyPartsStr: '',
  });

  // Client workout history
  const clientLogs = allLogs.filter(l => l.clientId === client.id);

  // Client assigned routines objects
  const assignedRoutines = allRoutines.filter(r => client.assignedRoutineIds.includes(r.id));

  // Active un-resolved injuries
  const activeInjuries = client.injuryNotes.filter(i => !i.isResolved);

  const handleAssignRoutineToggle = (routineId: string) => {
    const current = [...client.assignedRoutineIds];
    const exists = current.includes(routineId);
    let updated: string[];
    if (exists) {
      updated = current.filter(id => id !== routineId);
    } else {
      updated = [...current, routineId];
    }
    onUpdateClient({
      ...client,
      assignedRoutineIds: updated,
    });
  };

  const handleMetricSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddMetric(client.id, {
      date: metricForm.date,
      weightLbs: Number(metricForm.weightLbs),
      bodyFatPercentage: Number(metricForm.bodyFatPercentage),
      bench1RM: Number(metricForm.bench1RM),
      squat1RM: Number(metricForm.squat1RM),
      deadlift1RM: Number(metricForm.deadlift1RM),
      notes: metricForm.notes,
    });
    setIsAddMetricModalOpen(false);
  };

  const handleInjurySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!injuryForm.title.trim()) return;

    onAddInjury(client.id, {
      date: injuryForm.date,
      title: injuryForm.title,
      description: injuryForm.description,
      severity: injuryForm.severity,
      affectedBodyParts: injuryForm.affectedBodyPartsStr.split(',').map(s => s.trim()).filter(Boolean),
      isResolved: false,
    });

    setIsAddInjuryModalOpen(false);
    setInjuryForm({
      date: new Date().toISOString().split('T')[0],
      title: '',
      description: '',
      severity: 'Moderada',
      affectedBodyPartsStr: '',
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Top Back Navigation & Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Alunos
        </button>

        <button
          onClick={() => onSwitchToPortal(client.id)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold text-xs hover:bg-cyan-500/30 shadow-lg shadow-cyan-500/10 transition-all"
        >
          <UserCheck className="w-4 h-4" />
          Ver como Aluno
        </button>
      </div>

      {/* Profile Header Hero Card */}
      <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 space-y-6 shadow-2xl">
        
        {/* Active Injury Warning Banner */}
        {activeInjuries.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                  Restrição de Lesão Ativa ({activeInjuries.length})
                </span>
                <span className="text-[10px] px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-extrabold uppercase tracking-wider">
                  Gravidade {activeInjuries[0].severity}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-200 mt-1 uppercase">{activeInjuries[0].title}</p>
              <p className="text-xs text-slate-400 font-medium">{activeInjuries[0].description}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          <div className="flex items-center gap-5">
            <img 
              src={client.avatar} 
              alt={client.name} 
              className="w-20 h-20 rounded-2xl object-cover border-2 border-[#10b981] shadow-xl shadow-[#10b981]/10"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white uppercase italic tracking-tighter">{client.name}</h1>
                <span className={`text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider ${
                  client.status === 'Active'
                    ? 'bg-[#10b98122] text-[#10b981] border border-[#10b98155]'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {client.status === 'Active' ? 'Ativo' : client.status === 'Onboarding' ? 'Adaptação' : 'Pausado'}
                </span>
              </div>

              <p className="text-xs text-[#10b981] font-bold uppercase tracking-wider">{client.primaryGoal}</p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1 font-mono">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  {client.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  {client.phone}
                </span>
              </div>
            </div>
          </div>

          {/* Key Quick Stats Pills */}
          <div className="grid grid-cols-3 gap-3 bg-[#020617] p-3.5 rounded-2xl border border-slate-800 text-center">
            <div className="px-3">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block">Peso Atual</span>
              <span className="text-base font-black text-white font-mono">
                {client.progressMetrics[client.progressMetrics.length - 1]?.weightLbs || 0} kg
              </span>
            </div>
            <div className="px-3 border-x border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block">Sessões/Mês</span>
              <span className="text-base font-black text-[#10b981] font-mono">
                {client.sessionsCompletedThisMonth}
              </span>
            </div>
            <div className="px-3">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block">Treinos</span>
              <span className="text-base font-black text-cyan-400 font-mono">
                {client.assignedRoutineIds.length}
              </span>
            </div>
          </div>

        </div>

        {/* Trainer Notes */}
        {client.trainerNotes && (
          <div className="bg-[#020617] p-4 rounded-2xl border border-slate-800 text-xs text-slate-300 font-medium">
            <span className="font-bold text-slate-500 block uppercase text-[10px] tracking-widest mb-1">
              Notas do Treinador:
            </span>
            {client.trainerNotes}
          </div>
        )}

      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('programs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'programs'
              ? 'bg-[#10b981] text-slate-950 font-black'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Treinos Atribuidos ({assignedRoutines.length})
        </button>

        <button
          onClick={() => setActiveTab('progress')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'progress'
              ? 'bg-[#10b981] text-slate-950 font-black'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Evolução & Gráficos
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'history'
              ? 'bg-[#10b981] text-slate-950 font-black'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          Histórico ({clientLogs.length})
        </button>

        <button
          onClick={() => setActiveTab('injuries')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'injuries'
              ? 'bg-[#10b981] text-slate-950 font-black'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          Lesões e Restrições ({client.injuryNotes.length})
        </button>
      </div>

      {/* TAB 1: ASSIGNED ROUTINES */}
      {activeTab === 'programs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Treinos Ativos</h2>
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
            >
              <Plus className="w-4 h-4 text-[#10b981]" />
              Atribuir / Gerenciar Treinos
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignedRoutines.length === 0 ? (
              <div className="col-span-full bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
                <BookOpen className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-200">Nenhum treino atribuído a este aluno.</p>
                <button
                  onClick={() => setIsAssignModalOpen(true)}
                  className="mt-3 px-4 py-2 rounded-xl bg-[#10b981] text-slate-950 font-bold text-xs"
                >
                  Atribuir Treino Agora
                </button>
              </div>
            ) : (
              assignedRoutines.map((routine) => (
                <div 
                  key={routine.id}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-[#10b981]/40 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase">
                        {routine.category}
                      </span>
                      <h3 className="text-base font-bold text-white mt-1">{routine.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">{routine.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950 p-2.5 rounded-xl">
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      ~{routine.estimatedDurationMinutes} min
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Dumbbell className="w-3.5 h-3.5 text-slate-500" />
                      {routine.exercises.length} Exercícios
                    </span>
                    <span className="font-semibold text-[#10b981]">{routine.difficulty}</span>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      onClick={() => onOpenRoutineBuilder(routine.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                    >
                      Editar Ficha
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PROGRESS & CHARTS */}
      {activeTab === 'progress' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Métricas de Desempenho</h2>
              <p className="text-xs text-slate-400">Histórico de peso, % de gordura e estimativa de carga máxima (1RM)</p>
            </div>
            <button
              onClick={() => setIsAddMetricModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-slate-950 font-black text-xs shadow-md shadow-[#10b981]/20"
            >
              <Plus className="w-4 h-4" />
              Registrar Métrica
            </button>
          </div>

          {/* Interactive SVG Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Chart 1: Body Weight & Body Fat Trend */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#10b981]" />
                  Evolução do Peso Corporal (kg)
                </h3>
                <span className="text-[10px] text-slate-500 uppercase font-mono">Últimas {client.progressMetrics.length} medições</span>
              </div>

              {/* Custom SVG Line Chart */}
              <div className="h-48 w-full relative pt-4 pb-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 120">
                  <defs>
                    <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Guide Lines */}
                  <line x1="0" y1="20" x2="300" y2="20" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />
                  <line x1="0" y1="60" x2="300" y2="60" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />
                  <line x1="0" y1="100" x2="300" y2="100" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />

                  {/* Data Points Calculation */}
                  {(() => {
                    const metrics = client.progressMetrics;
                    if (metrics.length === 0) return null;

                    const minW = Math.min(...metrics.map(m => m.weightLbs)) - 5;
                    const maxW = Math.max(...metrics.map(m => m.weightLbs)) + 5;
                    const rangeW = maxW - minW || 1;

                    const points = metrics.map((m, idx) => {
                      const x = (idx / Math.max(1, metrics.length - 1)) * 280 + 10;
                      const y = 100 - ((m.weightLbs - minW) / rangeW) * 80;
                      return { x, y, weight: m.weightLbs, date: m.date, fat: m.bodyFatPercentage };
                    });

                    const pathD = points.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
                    const areaD = `${pathD} L ${points[points.length - 1].x} 110 L ${points[0].x} 110 Z`;

                    return (
                      <>
                        <path d={areaD} fill="url(#weightGrad)" />
                        <path d={pathD} fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        {points.map((p, idx) => (
                          <g key={idx} className="group/pt cursor-pointer">
                            <circle cx={p.x} cy={p.y} r="5" fill="#020617" stroke="#10b981" strokeWidth="2.5" />
                            <text x={p.x} y={p.y - 10} textAnchor="middle" fill="#f8fafc" fontSize="9" className="font-mono font-bold">
                              {p.weight}kg
                            </text>
                            <text x={p.x} y="118" textAnchor="middle" fill="#64748b" fontSize="8" className="font-mono">
                              {p.date.slice(5)}
                            </text>
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>

            {/* Chart 2: 1RM Max Strength Progression */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-cyan-400" />
                  Estimativa de Carga Máxima (1RM kg)
                </h3>
                <div className="flex items-center gap-3 text-[10px]">
                  <span className="flex items-center gap-1 text-cyan-400 font-bold"><span className="w-2 h-2 rounded-full bg-cyan-400" />Supino</span>
                  <span className="flex items-center gap-1 text-[#10b981] font-bold"><span className="w-2 h-2 rounded-full bg-[#10b981]" />Agachamento</span>
                  <span className="flex items-center gap-1 text-purple-400 font-bold"><span className="w-2 h-2 rounded-full bg-purple-400" />Terra</span>
                </div>
              </div>

              <div className="h-48 w-full relative pt-4 pb-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 120">
                  <line x1="0" y1="20" x2="300" y2="20" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />
                  <line x1="0" y1="60" x2="300" y2="60" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />
                  <line x1="0" y1="100" x2="300" y2="100" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />

                  {(() => {
                    const metrics = client.progressMetrics.filter(m => m.bench1RM || m.squat1RM || m.deadlift1RM);
                    if (metrics.length === 0) return null;

                    const allValues = metrics.flatMap(m => [m.bench1RM || 0, m.squat1RM || 0, m.deadlift1RM || 0]);
                    const maxVal = Math.max(...allValues, 200);

                    const getLineD = (key: 'bench1RM' | 'squat1RM' | 'deadlift1RM') => {
                      return metrics.reduce((acc, m, idx) => {
                        const val = m[key] || 0;
                        const x = (idx / Math.max(1, metrics.length - 1)) * 280 + 10;
                        const y = 105 - (val / maxVal) * 85;
                        return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
                      }, '');
                    };

                    return (
                      <>
                        <path d={getLineD('bench1RM')} fill="none" stroke="#22d3ee" strokeWidth="2.5" />
                        <path d={getLineD('squat1RM')} fill="none" stroke="#10b981" strokeWidth="2.5" />
                        <path d={getLineD('deadlift1RM')} fill="none" stroke="#c084fc" strokeWidth="2.5" />

                        {metrics.map((m, idx) => {
                          const x = (idx / Math.max(1, metrics.length - 1)) * 280 + 10;
                          return (
                            <text key={idx} x={x} y="118" textAnchor="middle" fill="#64748b" fontSize="8" className="font-mono">
                              {m.date.slice(5)}
                            </text>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>

          </div>

          {/* Metrics History Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white">Histórico de Medições</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-mono uppercase text-[10px]">
                    <th className="pb-3">Data</th>
                    <th className="pb-3">Peso</th>
                    <th className="pb-3">% Gordura</th>
                    <th className="pb-3">Supino 1RM</th>
                    <th className="pb-3">Agachamento 1RM</th>
                    <th className="pb-3">Terra 1RM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                  {client.progressMetrics.slice().reverse().map((m) => (
                    <tr key={m.id} className="hover:bg-slate-800/30">
                      <td className="py-3 font-bold text-white">{m.date}</td>
                      <td className="py-3">{m.weightLbs} kg</td>
                      <td className="py-3 text-[#10b981]">{m.bodyFatPercentage ? `${m.bodyFatPercentage}%` : '—'}</td>
                      <td className="py-3 text-cyan-400">{m.bench1RM ? `${m.bench1RM} kg` : '—'}</td>
                      <td className="py-3 text-[#10b981]">{m.squat1RM ? `${m.squat1RM} kg` : '—'}</td>
                      <td className="py-3 text-purple-400">{m.deadlift1RM ? `${m.deadlift1RM} kg` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: WORKOUT HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white">Histórico de Treinos Realizados</h2>

          {clientLogs.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
              <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-200">Nenhum treino registrado ainda.</p>
            </div>
          ) : (
            clientLogs.map((log) => (
              <div 
                key={log.id}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">{log.routineTitle}</h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">Realizado em {log.date} • {log.durationMinutes} min</p>
                  </div>

                  <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full font-mono">
                    RPE {log.overallRpe}/10
                  </span>
                </div>

                {/* Exercises Logged Summary */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Séries e Cargas:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {log.exerciseLogs.map((ex, i) => (
                      <div key={i} className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 text-xs">
                        <span className="font-bold text-slate-200 block">{ex.exerciseName}</span>
                        <div className="flex flex-wrap gap-2 text-[11px] text-slate-400 font-mono mt-1">
                          {ex.sets.map((s, idx) => (
                            <span key={idx} className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                              S{s.setNumber}: {s.actualReps}x{s.actualWeightLbs}kg
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: INJURIES & FLAGS */}
      {activeTab === 'injuries' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Alertas de Lesões e Restrições</h2>
              <p className="text-xs text-slate-400">Mantenha a segurança do aluno ao prescrever os treinos</p>
            </div>
            <button
              onClick={() => setIsAddInjuryModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
            >
              <Plus className="w-4 h-4" />
              Adicionar Alerta
            </button>
          </div>

          <div className="space-y-3">
            {client.injuryNotes.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-[#10b981] mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-200">Nenhuma restrição registrada!</p>
              </div>
            ) : (
              client.injuryNotes.map((inj) => (
                <div 
                  key={inj.id}
                  className={`bg-slate-900/90 border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    inj.isResolved ? 'border-slate-800 opacity-60' : 'border-amber-500/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold uppercase ${
                        inj.severity === 'Alta' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        Gravidade {inj.severity}
                      </span>
                      <h3 className="text-sm font-bold text-white">{inj.title}</h3>
                      {inj.isResolved && (
                        <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded font-bold uppercase">
                          Resolvido
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-300">{inj.description}</p>
                    <p className="text-[11px] text-slate-500 font-mono">Registrado em {inj.date}</p>
                  </div>

                  <button
                    onClick={() => onToggleInjuryResolved(client.id, inj.id)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold self-start sm:self-center"
                  >
                    {inj.isResolved ? 'Reabrir Alerta' : 'Marcar Resolvido'}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Assign Routine Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 relative">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Atribuir Treinos para {client.name}</h2>
              <button onClick={() => setIsAssignModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {allRoutines.map((routine) => {
                const isAssigned = client.assignedRoutineIds.includes(routine.id);
                return (
                  <div
                    key={routine.id}
                    onClick={() => handleAssignRoutineToggle(routine.id)}
                    className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                      isAssigned 
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-white' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <h3 className="text-xs font-bold text-white">{routine.title}</h3>
                      <p className="text-[11px] text-slate-400">{routine.category} • ~{routine.estimatedDurationMinutes}min</p>
                    </div>
                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center text-xs font-bold ${
                      isAssigned ? 'bg-[#10b981] text-slate-950' : 'border border-slate-700'
                    }`}>
                      {isAssigned && '✓'}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#10b981] text-slate-950 font-bold text-xs"
              >
                Concluído
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Metric Modal */}
      {isAddMetricModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Registrar Métrica</h2>
              <button onClick={() => setIsAddMetricModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMetricSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Data</label>
                <input
                  type="date"
                  value={metricForm.date}
                  onChange={(e) => setMetricForm({ ...metricForm, date: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Peso (kg)</label>
                  <input
                    type="number"
                    value={metricForm.weightLbs}
                    onChange={(e) => setMetricForm({ ...metricForm, weightLbs: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">% Gordura</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.bodyFatPercentage}
                    onChange={(e) => setMetricForm({ ...metricForm, bodyFatPercentage: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Supino 1RM</label>
                  <input
                    type="number"
                    value={metricForm.bench1RM}
                    onChange={(e) => setMetricForm({ ...metricForm, bench1RM: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Agachamento 1RM</label>
                  <input
                    type="number"
                    value={metricForm.squat1RM}
                    onChange={(e) => setMetricForm({ ...metricForm, squat1RM: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Terra 1RM</label>
                  <input
                    type="number"
                    value={metricForm.deadlift1RM}
                    onChange={(e) => setMetricForm({ ...metricForm, deadlift1RM: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddMetricModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#10b981] text-slate-950 font-bold text-xs"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Injury Modal */}
      {isAddInjuryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Adicionar Alerta de Restrição/Lesão</h2>
              <button onClick={() => setIsAddInjuryModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInjurySubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Título da Lesão *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Tendinite Patelar Joelho Direito"
                  value={injuryForm.title}
                  onChange={(e) => setInjuryForm({ ...injuryForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Grau de Gravidade</label>
                <select
                  value={injuryForm.severity}
                  onChange={(e) => setInjuryForm({ ...injuryForm, severity: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                >
                  <option value="Baixa">Baixa (Atenção no aquecimento)</option>
                  <option value="Moderada">Moderada (Ajustar cargas e amplitude)</option>
                  <option value="Alta">Alta (Evitar sobrecarga direta)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Descrição e Cuidados</label>
                <textarea
                  rows={3}
                  placeholder="Restrições específicas ou gatilhos de dor..."
                  value={injuryForm.description}
                  onChange={(e) => setInjuryForm({ ...injuryForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddInjuryModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  Salvar Restrição
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
