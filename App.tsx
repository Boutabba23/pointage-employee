
import React, { useState, useEffect } from 'react';
import { Agent, AttendanceData, DayStatus } from './types';
import { AgentManager } from './components/AgentManager';
import { CalendarGrid } from './components/CalendarGrid';
import { AttendanceSummary } from './components/AttendanceSummary';
import { Users, Calendar, ClipboardList, Database, RefreshCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from './lib/supabase';

const App: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [attendance, setAttendance] = useState<AttendanceData>({});
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'agents' | 'calendar' | 'summary'>('agents');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Define selectedAgent by finding it in the agents array
  const selectedAgent = agents.find(a => a.id === selectedAgentId);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Récupérer les agents
      const { data: agentsData, error: agentsError } = await supabase
        .from('agents')
        .select('*')
        .order('name');
      
      if (agentsError) throw agentsError;
      setAgents(agentsData || []);
      if (agentsData && agentsData.length > 0) {
        setSelectedAgentId(agentsData[0].id);
      }

      // 2. Récupérer les pointages
      const { data: attendanceData, error: attendanceError } = await supabase
        .from('attendance')
        .select('*');
      
      if (attendanceError) throw attendanceError;

      const formattedAttendance: AttendanceData = {};
      attendanceData?.forEach(record => {
        if (!formattedAttendance[record.agent_id]) {
          formattedAttendance[record.agent_id] = {};
        }
        formattedAttendance[record.agent_id][record.date] = record.status as DayStatus;
      });
      setAttendance(formattedAttendance);

    } catch (err: any) {
      console.error('Erreur Supabase:', err);
      setError(err.message || "Impossible de charger les données. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAgent = async (name: string) => {
    setSyncing(true);
    try {
      const { data, error: addError } = await supabase
        .from('agents')
        .insert([{ name }])
        .select();

      if (addError) throw addError;
      if (data) {
        setAgents(prev => [...prev, data[0]]);
        if (!selectedAgentId) setSelectedAgentId(data[0].id);
      }
    } catch (err: any) {
      alert("Erreur lors de l'ajout: " + err.message);
    }
    setSyncing(false);
  };

  const handleDeleteAgent = async (id: string) => {
    if (!confirm("Attention : Cela supprimera définitivement l'agent et tous ses pointages. Continuer ?")) return;
    setSyncing(true);
    try {
      const { error: delError } = await supabase.from('agents').delete().eq('id', id);
      if (delError) throw delError;
      setAgents(prev => prev.filter(a => a.id !== id));
      if (selectedAgentId === id) setSelectedAgentId(null);
    } catch (err: any) {
      alert("Erreur lors de la suppression: " + err.message);
    }
    setSyncing(false);
  };

  const toggleDayStatus = async (agentId: string, dateStr: string) => {
    const agentData = attendance[agentId] || {};
    const currentStatus = agentData[dateStr] || 'WORK';
    const newStatus: DayStatus = currentStatus === 'WORK' ? 'REST' : 'WORK';

    setSyncing(true);
    // Mise à jour locale (optimiste)
    setAttendance(prev => ({
      ...prev,
      [agentId]: { ...agentData, [dateStr]: newStatus }
    }));

    try {
      const { error: upsertError } = await supabase
        .from('attendance')
        .upsert({ 
          agent_id: agentId, 
          date: dateStr, 
          status: newStatus 
        }, { onConflict: 'agent_id, date' });

      if (upsertError) throw upsertError;
    } catch (err: any) {
      // Rollback en cas d'erreur
      setAttendance(prev => ({
        ...prev,
        [agentId]: { ...agentData, [dateStr]: currentStatus }
      }));
      alert("Échec de sauvegarde : " + err.message);
    }
    setSyncing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-6">
        <RefreshCcw className="animate-spin text-indigo-500 mb-4" size={48} />
        <p className="text-slate-400 font-medium">Connexion à votre base de données...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row text-slate-200 pb-20 md:pb-0">
      {/* Sidebar Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-800 flex justify-around p-2 md:relative md:flex-col md:w-64 md:border-t-0 md:border-r md:p-6 md:justify-start md:gap-4 print:hidden">
        <div className="hidden md:flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg">
            <Database size={24} />
          </div>
          <div className="flex flex-col">
            <h1 className="font-bold text-lg text-white">Cloud Pointage</h1>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-bold">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              BASE PRÊTE
            </span>
          </div>
        </div>

        {[
          { id: 'agents', icon: Users, label: 'Agents' },
          { id: 'calendar', icon: Calendar, label: 'Pointage' },
          { id: 'summary', icon: ClipboardList, label: 'Tableau' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 px-3 py-2 md:px-4 md:py-3 rounded-xl transition-all flex-1 md:flex-none ${
              activeTab === tab.id 
                ? 'bg-indigo-600/20 text-indigo-400 font-semibold border border-indigo-500/30' 
                : 'text-slate-500 md:text-slate-400 hover:bg-slate-800'
            }`}
          >
            <tab.icon size={22} />
            <span className="text-[10px] md:text-sm font-medium">{tab.label}</span>
          </button>
        ))}
      </nav>

      <main className="flex-1 p-3 md:p-8 w-full overflow-x-hidden relative">
        {/* Sync Indicator */}
        <div className="fixed top-4 right-4 z-[100] flex items-center gap-2">
          {syncing ? (
            <div className="bg-slate-800/90 border border-slate-700 px-3 py-1.5 rounded-full flex items-center gap-2 text-[10px] font-bold text-indigo-400 shadow-2xl backdrop-blur-sm">
              <RefreshCcw size={12} className="animate-spin" /> SAUVEGARDE...
            </div>
          ) : (
            <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full flex items-center gap-2 text-[10px] font-bold text-emerald-400 shadow-xl backdrop-blur-sm">
              <CheckCircle2 size={12} /> À JOUR
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-400 text-sm">
            <AlertCircle size={20} />
            <p>{error}</p>
            <button onClick={fetchData} className="ml-auto underline font-bold">Réessayer</button>
          </div>
        )}

        <div className="bg-slate-900 rounded-2xl shadow-xl border border-slate-800 min-h-[calc(100vh-140px)] md:min-h-[600px] p-4 md:p-6 print:border-none print:shadow-none print:p-0 print:bg-white">
          {activeTab === 'agents' && (
            <AgentManager agents={agents} onAdd={handleAddAgent} onDelete={handleDeleteAgent} />
          )}

          {activeTab === 'calendar' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 mb-4 print:hidden">
                {agents.map(agent => (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                      selectedAgentId === agent.id 
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {agent.name}
                  </button>
                ))}
              </div>

              {selectedAgent ? (
                <CalendarGrid
                  agent={selectedAgent}
                  currentMonth={currentMonth}
                  onMonthChange={setCurrentMonth}
                  attendance={attendance[selectedAgent.id] || {}}
                  onToggleDay={(date) => toggleDayStatus(selectedAgent.id, date)}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-[400px] text-slate-700 text-center">
                  <Users size={48} className="mb-4 opacity-10" />
                  <p className="text-lg">Sélectionnez un agent pour commencer le pointage.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'summary' && (
            <AttendanceSummary 
              agents={agents} 
              attendance={attendance} 
              currentMonth={currentMonth} 
              onMonthChange={setCurrentMonth} 
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
