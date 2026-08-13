import React from 'react';
import { 
  Dumbbell, 
  Users, 
  Calendar, 
  BookOpen, 
  Eye, 
  Plus,
  Flame,
  UserCheck
} from 'lucide-react';
import { Client } from '../types';

interface HeaderProps {
  activeTab: 'dashboard' | 'clients' | 'routines' | 'exercises' | 'schedule' | 'client-portal';
  setActiveTab: (tab: 'dashboard' | 'clients' | 'routines' | 'exercises' | 'schedule' | 'client-portal') => void;
  clients: Client[];
  selectedClientForPortalId: string;
  setSelectedClientForPortalId: (id: string) => void;
  onOpenAddClient: () => void;
  onOpenCreateRoutine: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  clients,
  selectedClientForPortalId,
  setSelectedClientForPortalId,
  onOpenAddClient,
}) => {
  const isClientPortal = activeTab === 'client-portal';

  return (
    <header className="sticky top-0 z-40 bg-[#020617]/95 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-6 py-2.5 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('dashboard')} 
          className="flex items-center gap-2.5 cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#10b981] text-slate-950 font-black flex items-center justify-center text-base shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <Dumbbell className="w-4 h-4 text-slate-950" />
          </div>
          <div>
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-white uppercase italic">APEX</span>
            <span className="text-[9px] sm:text-[10px] ml-1.5 px-1.5 py-0.5 rounded bg-[#10b98122] text-[#10b981] border border-[#10b98155] font-black uppercase">
              PRO
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        {!isClientPortal && (
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-[#10b981] text-slate-950 font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Visão Geral
            </button>

            <button
              onClick={() => setActiveTab('clients')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'clients'
                  ? 'bg-[#10b981] text-slate-950 font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Alunos
            </button>

            <button
              onClick={() => setActiveTab('routines')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'routines'
                  ? 'bg-[#10b981] text-slate-950 font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Treinos
            </button>

            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'schedule'
                  ? 'bg-[#10b981] text-slate-950 font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Agenda
            </button>

            <button
              onClick={() => setActiveTab('exercises')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'exercises'
                  ? 'bg-[#10b981] text-slate-950 font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Dumbbell className="w-3.5 h-3.5" />
              Exercícios
            </button>
          </nav>
        )}

        {/* Mode & Actions Bar */}
        <div className="flex items-center gap-2">
          
          {/* Trainer vs Client Toggle */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                !isClientPortal 
                  ? 'bg-slate-800 text-slate-100 border border-slate-700/50'
                  : 'text-slate-400'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-[#10b981]" />
              <span className="hidden sm:inline">Treinador</span>
            </button>

            <button
              onClick={() => setActiveTab('client-portal')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                isClientPortal 
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Portal do Aluno</span>
              <span className="sm:hidden">Portal</span>
            </button>
          </div>

          {isClientPortal ? (
            <select
              value={selectedClientForPortalId}
              onChange={(e) => setSelectedClientForPortalId(e.target.value)}
              className="bg-[#020617] border border-slate-800 rounded-xl px-2 py-1 text-xs text-cyan-300 font-bold focus:outline-none max-w-[120px] sm:max-w-none truncate"
            >
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          ) : (
            <button
              onClick={onOpenAddClient}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10b981] text-slate-950 font-black text-xs uppercase tracking-wider hover:bg-[#0ea5e9] transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Novo Aluno</span>
            </button>
          )}

        </div>
      </div>

      {/* Mobile Bottom Tab Bar for Quick Access */}
      {!isClientPortal && (
        <nav className="flex lg:hidden items-center justify-around mt-2 pt-2 border-t border-slate-800/80">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
              activeTab === 'dashboard' ? 'text-[#10b981]' : 'text-slate-400'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Início</span>
          </button>

          <button
            onClick={() => setActiveTab('clients')}
            className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
              activeTab === 'clients' ? 'text-[#10b981]' : 'text-slate-400'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Alunos</span>
          </button>

          <button
            onClick={() => setActiveTab('routines')}
            className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
              activeTab === 'routines' ? 'text-[#10b981]' : 'text-slate-400'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Treinos</span>
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
              activeTab === 'schedule' ? 'text-[#10b981]' : 'text-slate-400'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Agenda</span>
          </button>

          <button
            onClick={() => setActiveTab('exercises')}
            className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
              activeTab === 'exercises' ? 'text-[#10b981]' : 'text-slate-400'
            }`}
          >
            <Dumbbell className="w-4 h-4" />
            <span>Exercícios</span>
          </button>
        </nav>
      )}
    </header>
  );
};
