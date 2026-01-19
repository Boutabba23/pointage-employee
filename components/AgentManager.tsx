
import React, { useState } from 'react';
import { Agent } from '../types';
import { UserPlus, Trash2, Search, Loader2 } from 'lucide-react';

interface Props {
  agents: Agent[];
  onAdd: (name: string) => void;
  onDelete: (id: string) => void;
}

export const AgentManager: React.FC<Props> = ({ agents, onAdd, onDelete }) => {
  const [name, setName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await onAdd(name.trim());
        setName('');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const filteredAgents = agents.filter(agent =>
    agent.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-xl mx-auto">
      <h2 className="text-2xl font-bold text-white mb-6">Gestion des Agents</h2>
      
      <form onSubmit={handleSubmit} className="flex gap-2 mb-8">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isSubmitting}
          placeholder="Nom complet de l'agent..."
          className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none placeholder:text-slate-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-indigo-500/20 disabled:bg-slate-700"
        >
          {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <UserPlus size={20} />}
          {isSubmitting ? 'Ajout...' : 'Ajouter'}
        </button>
      </form>

      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
          <Search size={18} />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher un agent..."
          className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl focus:ring-2 focus:ring-slate-700 focus:outline-none placeholder:text-slate-600 text-sm"
        />
      </div>

      <div className="space-y-3">
        {filteredAgents.length === 0 ? (
          <p className="text-center text-slate-500 py-10 italic">
            {searchQuery ? "Aucun agent ne correspond à votre recherche." : "Aucun agent ajouté pour le moment."}
          </p>
        ) : (
          filteredAgents.map(agent => (
            <div key={agent.id} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 group">
              <span className="font-medium text-slate-200">{agent.name}</span>
              <button
                onClick={() => onDelete(agent.id)}
                className="text-slate-500 hover:text-red-400 p-2 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
