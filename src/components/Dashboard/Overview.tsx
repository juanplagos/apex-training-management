import React from 'react';
import { 
  Users, 
  Dumbbell, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Calendar, 
  ArrowRight, 
  Plus, 
  AlertTriangle,
  MapPin,
  Play,
  Check,
  BookOpen
} from 'lucide-react';
import { Client, DashboardStats, ScheduleSession, WorkoutLog, WorkoutRoutine } from '../../types';

interface OverviewProps {
  stats: DashboardStats;
  clients: Client[];
  schedule: ScheduleSession[];
  workoutLogs: WorkoutLog[];
  routines: WorkoutRoutine[];
  onSelectClient: (clientId: string) => void;
  onSelectRoutine: (routineId: string) => void;
  onOpenAddClient: () => void;
  onOpenCreateRoutine: () => void;
  onUpdateSessionStatus: (sessionId: string, status: ScheduleSession['status']) => void;
  onSwitchToClientPortal: (clientId: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  stats,
  clients,
  schedule,
  workoutLogs,
  routines,
  onSelectClient,
  onSelectRoutine,
  onOpenAddClient,
  onOpenCreateRoutine,
  onUpdateSessionStatus,
  onSwitchToClientPortal,
}) => {
  // Filter today's sessions
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = schedule.filter(s => s.date === todayStr);

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Treinador */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#10b98122] border border-[#10b98155] text-[#10b981] text-[10px] font-black uppercase tracking-wider mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-ping" />
              Painel do Treinador
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white uppercase italic">
              Bom dia, Treinador
            </h1>
            <p className="text-slate-400 text-xs mt-1 font-medium">
              <span className="text-[#10b981] font-bold">{todaySessions.length} sessões</span> agendadas para hoje •{' '}
              <span className="text-cyan-400 font-bold">{clients.length} alunos</span> ativos na plataforma
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenCreateRoutine}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-[#10b981]" />
              Novo Treino
            </button>
            <button
              onClick={onOpenAddClient}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.25)] transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Novo Aluno
            </button>
          </div>
        </div>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Métrica 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm hover:border-slate-700 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Alunos Ativos</span>
              <div className="p-2 rounded-xl bg-[#10b98122] text-[#10b981]">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">{stats.activeClients}</div>
          </div>
          <div>
            <div className="w-full bg-slate-800 h-1.5 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-[#10b981] w-[85%]" />
            </div>
            <div className="flex items-center gap-1 text-[10px] text-[#10b981] font-bold uppercase tracking-wider mt-2">
              <TrendingUp className="w-3 h-3" />
              <span>+2 este mês</span>
            </div>
          </div>
        </div>

        {/* Métrica 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm hover:border-slate-700 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Treinos/Semana</span>
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                <Dumbbell className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">{stats.workoutsThisWeek}</div>
          </div>
          <div>
            <div className="w-full bg-slate-800 h-1.5 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-400 w-[94%]" />
            </div>
            <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-bold uppercase tracking-wider mt-2">
              <CheckCircle2 className="w-3 h-3" />
              <span>{stats.clientComplianceRate}% Adesão</span>
            </div>
          </div>
        </div>

        {/* Métrica 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm hover:border-slate-700 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Horas de Treino</span>
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">{stats.totalTrainingHours}h</div>
          </div>
          <div>
            <div className="w-full bg-slate-800 h-1.5 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-purple-400 w-[78%]" />
            </div>
            <div className="text-[10px] text-purple-300 font-bold uppercase tracking-wider mt-2">
              Total Mensal
            </div>
          </div>
        </div>

        {/* Métrica 4 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm hover:border-slate-700 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Faturamento</span>
              <div className="p-2 rounded-xl bg-[#10b98122] text-[#10b981] font-extrabold text-xs">
                R$
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#10b981] font-mono">R${stats.monthlyRevenue.toLocaleString('pt-BR')}</div>
          </div>
          <div>
            <div className="w-full bg-slate-800 h-1.5 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-[#10b981] w-[90%]" />
            </div>
            <div className="flex items-center gap-1 text-[10px] text-[#10b981] font-bold uppercase tracking-wider mt-2">
              <TrendingUp className="w-3 h-3" />
              <span>+12% vs mês anterior</span>
            </div>
          </div>
        </div>

      </div>

      {/* Grid Principal: Sessões do Dia & Atalhos de Treinos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Agenda do Dia */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#10b981]" />
              <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white italic">Sessões de Hoje</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#10b98122] text-[#10b981] border border-[#10b98155] font-extrabold">
                {todaySessions.length}
              </span>
            </div>
            <span className="text-xs text-slate-500 font-mono font-bold uppercase">
              {new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}
            </span>
          </div>

          <div className="space-y-3">
            {todaySessions.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-slate-400">
                <Calendar className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-bold uppercase tracking-wider text-slate-300">Nenhuma sessão agendada para hoje.</p>
              </div>
            ) : (
              todaySessions.map((session) => (
                <div 
                  key={session.id}
                  className="group relative bg-slate-900 border border-slate-800 hover:border-[#10b981]/50 rounded-2xl p-4 transition-all duration-200"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    
                    {/* Horário e Aluno */}
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center justify-center bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 min-w-[70px]">
                        <span className="text-xs font-black text-[#10b981] font-mono">{session.startTime}</span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase">até {session.endTime}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <img 
                          src={session.clientAvatar} 
                          alt={session.clientName} 
                          className="w-10 h-10 rounded-xl object-cover border border-slate-800"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 
                              onClick={() => onSelectClient(session.clientId)}
                              className="text-sm font-black text-white hover:text-[#10b981] transition-colors cursor-pointer uppercase"
                            >
                              {session.clientName}
                            </h3>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider ${
                              session.status === 'Completed'
                                ? 'bg-[#10b98122] text-[#10b981] border border-[#10b98155]'
                                : session.status === 'In Progress'
                                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 animate-pulse'
                                : 'bg-slate-800 text-slate-400'
                            }`}>
                              {session.status === 'Completed' ? 'Concluído' : session.status === 'In Progress' ? 'Em Andamento' : 'Agendado'}
                            </span>
                          </div>

                          <p className="text-xs text-slate-400 mt-0.5 font-medium">
                            {session.routineTitle || 'Treino Personalizado'}
                          </p>

                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1 font-mono">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{session.location}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Ações rápidas */}
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => onSwitchToClientPortal(session.clientId)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all text-xs flex items-center gap-1 font-bold uppercase tracking-wider"
                        title="Abrir no portal do aluno"
                      >
                        <Play className="w-3.5 h-3.5 text-cyan-400" />
                        <span className="hidden sm:inline">Portal</span>
                      </button>

                      {session.status !== 'Completed' && (
                        <button
                          onClick={() => onUpdateSessionStatus(session.id, 'Completed')}
                          className="px-3 py-1.5 rounded-xl bg-[#10b98122] hover:bg-[#10b98133] text-[#10b981] border border-[#10b98155] text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Concluir
                        </button>
                      )}
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Treinos em Destaque */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white italic">Fichas de Treino</h2>
            </div>
            <button
              onClick={() => onOpenCreateRoutine()}
              className="text-xs text-[#10b981] hover:text-emerald-300 font-bold uppercase tracking-wider flex items-center gap-1"
            >
              Criar Treino
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {routines.slice(0, 3).map((routine) => (
              <div
                key={routine.id}
                onClick={() => onSelectRoutine(routine.id)}
                className="bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 transition-all duration-200 cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-white uppercase hover:text-cyan-400 transition-colors">
                    {routine.title}
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                    {routine.exercises.length} exerc.
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-1">{routine.description}</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase font-mono">
                  <span>⏱️ {routine.estimatedDurationMinutes} min</span>
                  <span>•</span>
                  <span>⚡ {routine.difficulty}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Destaque dos Alunos */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white italic">Alunos Ativos</h2>
            <p className="text-xs text-slate-400 font-medium">Visão geral do progresso e alertas</p>
          </div>
          <button
            onClick={() => onSelectClient(clients[0]?.id || '')}
            className="text-xs text-[#10b981] hover:text-emerald-300 font-bold uppercase tracking-wider flex items-center gap-1"
          >
            Ver Lista Completa
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {clients.slice(0, 4).map((client) => {
            const hasActiveInjury = client.injuryNotes.some(i => !i.isResolved);
            const latestMetric = client.progressMetrics[client.progressMetrics.length - 1];

            return (
              <div 
                key={client.id}
                onClick={() => onSelectClient(client.id)}
                className="group bg-slate-900 border border-slate-800 hover:border-[#10b981]/50 rounded-2xl p-4 transition-all duration-200 cursor-pointer space-y-3"
              >
                <div className="flex items-center gap-3">
                  <img 
                    src={client.avatar} 
                    alt={client.name} 
                    className="w-10 h-10 rounded-xl object-cover border border-slate-800"
                  />
                  <div>
                    <h3 className="text-sm font-black text-white uppercase group-hover:text-[#10b981] transition-colors">
                      {client.name}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider line-clamp-1">
                      {client.primaryGoal}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 text-center">
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">Peso</span>
                    <span className="text-xs font-black text-white font-mono">
                      {latestMetric ? `${latestMetric.weightLbs} kg` : 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">% Gordura</span>
                    <span className="text-xs font-black text-[#10b981] font-mono">
                      {latestMetric?.bodyFatPercentage ? `${latestMetric.bodyFatPercentage}%` : 'N/A'}
                    </span>
                  </div>
                </div>

                {hasActiveInjury ? (
                  <div className="flex items-center gap-1.5 text-[10px] text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20 font-bold uppercase tracking-wider">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span className="truncate">{client.injuryNotes[0]?.title}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5 font-mono">
                    <span className="text-slate-500 font-bold uppercase">Treinos:</span>
                    <span className="font-extrabold text-slate-200">{client.assignedRoutineIds.length}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
