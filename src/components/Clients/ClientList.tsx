import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  AlertTriangle, 
  ChevronRight, 
  Mail, 
  Calendar, 
  X,
  UserCheck
} from 'lucide-react';
import { Client, ClientStatus } from '../../types';

interface ClientListProps {
  clients: Client[];
  onSelectClient: (clientId: string) => void;
  onAddClient: (newClient: Client) => void;
  onSwitchToPortal: (clientId: string) => void;
}

export const ClientList: React.FC<ClientListProps> = ({
  clients,
  onSelectClient,
  onAddClient,
  onSwitchToPortal,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'Todos'>('Todos');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Client Form State
  const [newClientData, setNewClientData] = useState({
    name: '',
    email: '',
    phone: '',
    primaryGoal: '',
    status: 'Active' as ClientStatus,
    initialWeightLbs: 80,
    initialBodyFat: 18,
    trainerNotes: '',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  });

  const filteredClients = clients.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
                          c.primaryGoal.toLowerCase().includes(search.toLowerCase()) ||
                          c.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'Todos' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientData.name.trim()) return;

    const created: Client = {
      id: `c-${Date.now()}`,
      name: newClientData.name,
      email: newClientData.email || `${newClientData.name.toLowerCase().replace(/\s+/g, '.')}@exemplo.com`,
      phone: newClientData.phone || '(11) 99999-0000',
      avatar: newClientData.avatar,
      status: newClientData.status,
      primaryGoal: newClientData.primaryGoal || 'Hipertrofia e Condicionamento',
      assignedRoutineIds: ['rot-1'],
      injuryNotes: [],
      progressMetrics: [
        {
          id: `pm-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          weightLbs: Number(newClientData.initialWeightLbs) || 80,
          bodyFatPercentage: Number(newClientData.initialBodyFat) || 18,
        }
      ],
      startDate: new Date().toISOString().split('T')[0],
      lastActiveDate: new Date().toISOString().split('T')[0],
      weeklyTargetSessions: 3,
      sessionsCompletedThisMonth: 0,
      trainerNotes: newClientData.trainerNotes || 'Novo aluno cadastrado.',
    };

    onAddClient(created);
    setIsAddModalOpen(false);
    setNewClientData({
      name: '',
      email: '',
      phone: '',
      primaryGoal: '',
      status: 'Active',
      initialWeightLbs: 80,
      initialBodyFat: 18,
      trainerNotes: '',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tighter uppercase italic flex items-center gap-2">
            <Users className="w-7 h-7 text-[#10b981]" />
            Lista de Alunos
          </h1>
          <p className="text-slate-400 text-xs mt-1 font-medium">
            Gerencie seus alunos, acompanhe o progresso e atribua treinos personalizados
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Novo Aluno
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800">
        
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nome, e-mail ou objetivo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#020617] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#10b981] transition-all font-medium"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'Todos', label: 'Todos' },
            { id: 'Active', label: 'Ativos' },
            { id: 'Onboarding', label: 'Adaptação' },
            { id: 'Paused', label: 'Pausados' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setStatusFilter(item.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                statusFilter === item.id
                  ? 'bg-[#10b981] text-slate-950 font-black shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                  : 'bg-[#020617] text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

      </div>

      {/* Client Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredClients.length === 0 ? (
          <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
            <Users className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-200 uppercase">Nenhum aluno encontrado.</p>
            <p className="text-xs text-slate-500 mt-1">Tente ajustar a busca ou cadastrar um novo aluno.</p>
          </div>
        ) : (
          filteredClients.map((client) => {
            const activeInjuries = client.injuryNotes.filter(i => !i.isResolved);
            const latestMetric = client.progressMetrics[client.progressMetrics.length - 1];

            return (
              <div
                key={client.id}
                className="group relative bg-slate-900 border border-slate-800 hover:border-[#10b981]/50 rounded-2xl p-5 shadow-xl transition-all duration-200 flex flex-col justify-between space-y-4"
              >
                
                {/* Header Info */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={client.avatar} 
                        alt={client.name} 
                        className="w-12 h-12 rounded-2xl object-cover border-2 border-slate-800 group-hover:border-[#10b981]/50 transition-colors"
                      />
                      <div>
                        <h3 
                          onClick={() => onSelectClient(client.id)}
                          className="text-base font-black text-white group-hover:text-[#10b981] transition-colors cursor-pointer uppercase flex items-center gap-2"
                        >
                          {client.name}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 font-mono">
                          <Mail className="w-3 h-3 text-slate-500" />
                          <span className="truncate">{client.email}</span>
                        </div>
                      </div>
                    </div>

                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-widest ${
                      client.status === 'Active'
                        ? 'bg-[#10b98122] text-[#10b981] border border-[#10b98155]'
                        : client.status === 'Onboarding'
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {client.status === 'Active' ? 'Ativo' : client.status === 'Onboarding' ? 'Adaptação' : 'Pausado'}
                    </span>
                  </div>

                  {/* Goal Badge */}
                  <div className="bg-[#020617] p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block">Objetivo Principal</span>
                    <p className="text-xs font-bold text-slate-200 mt-0.5">{client.primaryGoal}</p>
                  </div>
                </div>

                {/* Metrics Stats Banner */}
                <div className="grid grid-cols-3 gap-2 bg-[#020617] p-3 rounded-2xl border border-slate-800 text-center">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Peso</span>
                    <span className="text-xs font-black text-white font-mono">
                      {latestMetric ? `${latestMetric.weightLbs} kg` : 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">% Gordura</span>
                    <span className="text-xs font-black text-[#10b981] font-mono">
                      {latestMetric?.bodyFatPercentage ? `${latestMetric.bodyFatPercentage}%` : 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Treinos</span>
                    <span className="text-xs font-black text-cyan-400 font-mono">
                      {client.assignedRoutineIds.length}
                    </span>
                  </div>
                </div>

                {/* Injury Alert or Last Active */}
                {activeInjuries.length > 0 ? (
                  <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 font-bold uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span className="truncate">{activeInjuries[0].title}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-mono">
                    <span className="flex items-center gap-1 text-slate-500 uppercase text-[10px] font-bold">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      Aluno desde:
                    </span>
                    <span className="font-extrabold text-slate-300">{client.startDate}</span>
                  </div>
                )}

                {/* Footer Action Buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <button
                    onClick={() => onSwitchToPortal(client.id)}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-bold uppercase tracking-wider flex items-center gap-1"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Portal
                  </button>

                  <button
                    onClick={() => onSelectClient(client.id)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-[#10b981] text-slate-100 hover:text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all"
                  >
                    Detalhes
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Add Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 lg:p-8 max-w-lg w-full space-y-6 shadow-2xl relative animate-scaleIn">
            
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Cadastrar Novo Aluno</h2>
                <p className="text-xs text-slate-400">Preencha os dados e métricas iniciais do aluno</p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClientSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carlos Silva"
                  value={newClientData.name}
                  onChange={(e) => setNewClientData({ ...newClientData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">E-mail</label>
                  <input
                    type="email"
                    placeholder="carlos@exemplo.com"
                    value={newClientData.email}
                    onChange={(e) => setNewClientData({ ...newClientData, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Telefone</label>
                  <input
                    type="text"
                    placeholder="(11) 99999-0000"
                    value={newClientData.phone}
                    onChange={(e) => setNewClientData({ ...newClientData, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Objetivo Principal</label>
                <input
                  type="text"
                  placeholder="Ex: Hipertrofia, Perda de Peso, Condicionamento"
                  value={newClientData.primaryGoal}
                  onChange={(e) => setNewClientData({ ...newClientData, primaryGoal: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Status</label>
                  <select
                    value={newClientData.status}
                    onChange={(e) => setNewClientData({ ...newClientData, status: e.target.value as ClientStatus })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Active">Ativo</option>
                    <option value="Onboarding">Adaptação</option>
                    <option value="Paused">Pausado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Peso (kg)</label>
                  <input
                    type="number"
                    value={newClientData.initialWeightLbs}
                    onChange={(e) => setNewClientData({ ...newClientData, initialWeightLbs: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Gordura %</label>
                  <input
                    type="number"
                    value={newClientData.initialBodyFat}
                    onChange={(e) => setNewClientData({ ...newClientData, initialBodyFat: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Observações Iniciais</label>
                <textarea
                  rows={2}
                  placeholder="Histórico médico, restrições, horários preferidos..."
                  value={newClientData.trainerNotes}
                  onChange={(e) => setNewClientData({ ...newClientData, trainerNotes: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
                >
                  Cadastrar Aluno
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
