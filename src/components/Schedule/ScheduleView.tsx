import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  MapPin, 
  Check, 
  X,
  Play
} from 'lucide-react';
import { Client, ScheduleSession, WorkoutRoutine } from '../../types';

interface ScheduleViewProps {
  schedule: ScheduleSession[];
  clients: Client[];
  routines: WorkoutRoutine[];
  onSaveSession: (session: ScheduleSession) => void;
  onUpdateSessionStatus: (id: string, status: ScheduleSession['status']) => void;
  onSelectClient: (clientId: string) => void;
  onSwitchToPortal: (clientId: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedule,
  clients,
  routines,
  onSaveSession,
  onUpdateSessionStatus,
  onSelectClient,
  onSwitchToPortal,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);

  // Session form
  const [sessionForm, setSessionForm] = useState({
    clientId: clients[0]?.id || '',
    routineId: routines[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '11:00',
    location: 'Academia Principal',
    notes: '',
  });

  const dailySessions = schedule.filter(s => s.date === selectedDate);

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.id === sessionForm.clientId);
    const routine = routines.find(r => r.id === sessionForm.routineId);
    if (!client) return;

    const newSession: ScheduleSession = {
      id: `sess-${Date.now()}`,
      clientId: client.id,
      clientName: client.name,
      clientAvatar: client.avatar,
      routineId: routine?.id,
      routineTitle: routine?.title || 'Sessão de Personal Trainer',
      date: sessionForm.date,
      startTime: sessionForm.startTime,
      endTime: sessionForm.endTime,
      status: 'Scheduled',
      location: sessionForm.location,
      notes: sessionForm.notes,
    };

    onSaveSession(newSession);
    setIsBookModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-[#10b981]" />
            Agenda de Treinos
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Agende sessões com alunos, defina locais e acompanhe o status em tempo real
          </p>
        </div>

        <button
          onClick={() => setIsBookModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-slate-950 font-black text-xs uppercase tracking-wider transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Agendar Sessão
        </button>
      </div>

      {/* Date Picker Bar */}
      <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-3">
          <CalendarIcon className="w-5 h-5 text-[#10b981]" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Data:</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-bold font-mono focus:outline-none focus:border-[#10b981]"
          />
        </div>

        <span className="text-xs font-bold text-[#10b981] font-mono">
          {dailySessions.length} Agendamentos
        </span>
      </div>

      {/* Sessions Timeline */}
      <div className="space-y-4">
        {dailySessions.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400">
            <CalendarIcon className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-200">Nenhum treino agendado para {selectedDate}.</p>
            <button
              onClick={() => setIsBookModalOpen(true)}
              className="mt-3 px-4 py-2 rounded-xl bg-[#10b981] text-slate-950 font-bold text-xs"
            >
              + Agendar Sessão
            </button>
          </div>
        ) : (
          dailySessions.map((session) => (
            <div
              key={session.id}
              className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-3 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                <div className="flex items-center gap-4">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-center min-w-[80px]">
                    <span className="text-sm font-black text-[#10b981] font-mono block">{session.startTime}</span>
                    <span className="text-[10px] text-slate-500 font-medium">até {session.endTime}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <img 
                      src={session.clientAvatar} 
                      alt={session.clientName} 
                      className="w-12 h-12 rounded-xl object-cover border border-slate-800"
                    />
                    <div>
                      <h3 
                        onClick={() => onSelectClient(session.clientId)}
                        className="text-base font-bold text-white hover:text-[#10b981] cursor-pointer transition-colors"
                      >
                        {session.clientName}
                      </h3>
                      <p className="text-xs text-slate-400 font-medium">{session.routineTitle}</p>
                      
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{session.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => onSwitchToPortal(session.clientId)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 flex items-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5 text-cyan-400" />
                    Portal do Aluno
                  </button>

                  {session.status !== 'Completed' && (
                    <button
                      onClick={() => onUpdateSessionStatus(session.id, 'Completed')}
                      className="px-3.5 py-1.5 rounded-xl bg-[#10b981] text-slate-950 font-bold text-xs flex items-center gap-1 shadow-md shadow-[#10b981]/10"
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

      {/* Book Session Modal */}
      {isBookModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Agendar Treino do Aluno</h2>
              <button onClick={() => setIsBookModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Selecione o Aluno *</label>
                <select
                  value={sessionForm.clientId}
                  onChange={(e) => setSessionForm({ ...sessionForm, clientId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.status === 'Active' ? 'Ativo' : c.status})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Ficha de Treino</label>
                <select
                  value={sessionForm.routineId}
                  onChange={(e) => setSessionForm({ ...sessionForm, routineId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                >
                  {routines.map(r => (
                    <option key={r.id} value={r.id}>{r.title} (~{r.estimatedDurationMinutes}m)</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Data</label>
                  <input
                    type="date"
                    value={sessionForm.date}
                    onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Início</label>
                  <input
                    type="time"
                    value={sessionForm.startTime}
                    onChange={(e) => setSessionForm({ ...sessionForm, startTime: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Término</label>
                  <input
                    type="time"
                    value={sessionForm.endTime}
                    onChange={(e) => setSessionForm({ ...sessionForm, endTime: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-1.5 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Local</label>
                <input
                  type="text"
                  placeholder="Ex: Academia Principal, Estúdio B, Online"
                  value={sessionForm.location}
                  onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBookModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#10b981] text-slate-950 font-bold text-xs"
                >
                  Confirmar Agendamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
