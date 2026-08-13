import React, { useState, useEffect } from 'react';
import { StorageService } from './lib/storage';
import { Header } from './components/Header';
import { Overview } from './components/Dashboard/Overview';
import { ClientList } from './components/Clients/ClientList';
import { ClientDetail } from './components/Clients/ClientDetail';
import { RoutineList } from './components/Routines/RoutineList';
import { RoutineBuilder } from './components/Routines/RoutineBuilder';
import { ExerciseLibrary } from './components/Exercises/ExerciseLibrary';
import { ScheduleView } from './components/Schedule/ScheduleView';
import { ClientPortal } from './components/ClientPortal/ClientPortal';
import { Client, Exercise, WorkoutRoutine, ScheduleSession, WorkoutLog, DashboardStats, ProgressMetric, InjuryNote } from './types';

export default function App() {
  // State loaded from StorageService
  const [clients, setClients] = useState<Client[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [routines, setRoutines] = useState<WorkoutRoutine[]>([]);
  const [schedule, setSchedule] = useState<ScheduleSession[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);
  const [stats, setStats] = useState<DashboardStats>(StorageService.getStats());

  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients' | 'routines' | 'exercises' | 'schedule' | 'client-portal'>('dashboard');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedClientForPortalId, setSelectedClientForPortalId] = useState<string>('c-1');
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [isCreatingRoutine, setIsCreatingRoutine] = useState(false);

  // Search Query
  const [searchQuery, setSearchQuery] = useState('');

  // Load initial data
  useEffect(() => {
    const loadedClients = StorageService.getClients();
    const loadedExercises = StorageService.getExercises();
    const loadedRoutines = StorageService.getRoutines();
    const loadedSchedule = StorageService.getSchedule();
    const loadedLogs = StorageService.getLogs();
    const loadedStats = StorageService.getStats();

    setClients(loadedClients);
    setExercises(loadedExercises);
    setRoutines(loadedRoutines);
    setSchedule(loadedSchedule);
    setWorkoutLogs(loadedLogs);
    setStats(loadedStats);

    if (loadedClients.length > 0) {
      setSelectedClientForPortalId(loadedClients[0].id);
    }
  }, []);

  // Sync state helpers
  const refreshState = () => {
    setClients(StorageService.getClients());
    setExercises(StorageService.getExercises());
    setRoutines(StorageService.getRoutines());
    setSchedule(StorageService.getSchedule());
    setWorkoutLogs(StorageService.getLogs());
    setStats(StorageService.getStats());
  };

  // Client Handlers
  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId);
    setActiveTab('clients');
  };

  const handleAddClient = (newClient: Client) => {
    StorageService.saveClient(newClient);
    refreshState();
  };

  const handleUpdateClient = (updatedClient: Client) => {
    StorageService.saveClient(updatedClient);
    refreshState();
  };

  const handleAddMetric = (clientId: string, metric: Omit<ProgressMetric, 'id'>) => {
    StorageService.addProgressMetric(clientId, metric);
    refreshState();
  };

  const handleAddInjury = (clientId: string, injury: Omit<InjuryNote, 'id'>) => {
    StorageService.addInjuryNote(clientId, injury);
    refreshState();
  };

  const handleToggleInjuryResolved = (clientId: string, injuryId: string) => {
    StorageService.toggleInjuryResolved(clientId, injuryId);
    refreshState();
  };

  // Exercise Handlers
  const handleAddExercise = (exercise: Exercise) => {
    StorageService.saveExercise(exercise);
    refreshState();
  };

  // Routine Handlers
  const handleSaveRoutine = (routine: WorkoutRoutine) => {
    StorageService.saveRoutine(routine);
    refreshState();
    setIsCreatingRoutine(false);
    setEditingRoutineId(null);
    setActiveTab('routines');
  };

  const handleDeleteRoutine = (routineId: string) => {
    StorageService.deleteRoutine(routineId);
    refreshState();
  };

  const handleEditRoutine = (routineId: string) => {
    setEditingRoutineId(routineId);
    setIsCreatingRoutine(true);
    setActiveTab('routines');
  };

  // Schedule Handlers
  const handleSaveSession = (session: ScheduleSession) => {
    StorageService.saveScheduleSession(session);
    refreshState();
  };

  const handleUpdateSessionStatus = (id: string, status: ScheduleSession['status']) => {
    StorageService.updateSessionStatus(id, status);
    refreshState();
  };

  // Log Handlers
  const handleSaveLog = (log: WorkoutLog) => {
    StorageService.saveLog(log);
    refreshState();
  };

  // Mode Switcher
  const handleSwitchToClientPortal = (clientId: string) => {
    setSelectedClientForPortalId(clientId);
    setActiveTab('client-portal');
  };

  const selectedClientDetail = clients.find(c => c.id === selectedClientId);
  const selectedClientPortal = clients.find(c => c.id === selectedClientForPortalId) || clients[0];
  const editingRoutine = routines.find(r => r.id === editingRoutineId);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      
      {/* App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'clients') setSelectedClientId(null);
          if (tab !== 'routines') setIsCreatingRoutine(false);
        }}
        clients={clients}
        selectedClientForPortalId={selectedClientForPortalId}
        setSelectedClientForPortalId={setSelectedClientForPortalId}
        onOpenAddClient={() => {
          setActiveTab('clients');
          setSelectedClientId(null);
        }}
        onOpenCreateRoutine={() => {
          setIsCreatingRoutine(true);
          setEditingRoutineId(null);
          setActiveTab('routines');
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        
        {/* DASHBOARD OVERVIEW TAB */}
        {activeTab === 'dashboard' && (
          <Overview
            stats={stats}
            clients={clients}
            schedule={schedule}
            workoutLogs={workoutLogs}
            routines={routines}
            onSelectClient={handleSelectClient}
            onSelectRoutine={(id) => handleEditRoutine(id)}
            onOpenAddClient={() => { setActiveTab('clients'); setSelectedClientId(null); }}
            onOpenCreateRoutine={() => { setIsCreatingRoutine(true); setEditingRoutineId(null); setActiveTab('routines'); }}
            onUpdateSessionStatus={handleUpdateSessionStatus}
            onSwitchToClientPortal={handleSwitchToClientPortal}
          />
        )}

        {/* CLIENT MANAGEMENT TAB */}
        {activeTab === 'clients' && (
          selectedClientId && selectedClientDetail ? (
            <ClientDetail
              client={selectedClientDetail}
              allRoutines={routines}
              allLogs={workoutLogs}
              onBack={() => setSelectedClientId(null)}
              onUpdateClient={handleUpdateClient}
              onAddMetric={handleAddMetric}
              onAddInjury={handleAddInjury}
              onToggleInjuryResolved={handleToggleInjuryResolved}
              onSwitchToPortal={handleSwitchToClientPortal}
              onOpenRoutineBuilder={(routineId) => {
                if (routineId) setEditingRoutineId(routineId);
                setIsCreatingRoutine(true);
                setActiveTab('routines');
              }}
            />
          ) : (
            <ClientList
              clients={clients}
              onSelectClient={handleSelectClient}
              onAddClient={handleAddClient}
              onSwitchToPortal={handleSwitchToClientPortal}
            />
          )
        )}

        {/* WORKOUT ROUTINES TAB */}
        {activeTab === 'routines' && (
          isCreatingRoutine ? (
            <RoutineBuilder
              initialRoutine={editingRoutine}
              exerciseLibrary={exercises}
              onSaveRoutine={handleSaveRoutine}
              onCancel={() => { setIsCreatingRoutine(false); setEditingRoutineId(null); }}
            />
          ) : (
            <RoutineList
              routines={routines}
              onOpenCreateRoutine={() => { setIsCreatingRoutine(true); setEditingRoutineId(null); }}
              onEditRoutine={handleEditRoutine}
              onDeleteRoutine={handleDeleteRoutine}
            />
          )
        )}

        {/* EXERCISE LIBRARY TAB */}
        {activeTab === 'exercises' && (
          <ExerciseLibrary
            exercises={exercises}
            onAddExercise={handleAddExercise}
          />
        )}

        {/* SCHEDULE TAB */}
        {activeTab === 'schedule' && (
          <ScheduleView
            schedule={schedule}
            clients={clients}
            routines={routines}
            onSaveSession={handleSaveSession}
            onUpdateSessionStatus={handleUpdateSessionStatus}
            onSelectClient={handleSelectClient}
            onSwitchToPortal={handleSwitchToClientPortal}
          />
        )}

        {/* CLIENT PORTAL PREVIEW TAB */}
        {activeTab === 'client-portal' && selectedClientPortal && (
          <ClientPortal
            client={selectedClientPortal}
            assignedRoutines={routines.filter(r => selectedClientPortal.assignedRoutineIds.includes(r.id))}
            onSaveLog={handleSaveLog}
            onSwitchToTrainerMode={() => setActiveTab('dashboard')}
          />
        )}

      </main>

    </div>
  );
}
