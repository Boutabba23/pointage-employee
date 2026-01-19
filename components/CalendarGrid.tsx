
import React from 'react';
import { Agent, DayStatus } from '../types';
import { ChevronLeft, ChevronRight, Briefcase, Home } from 'lucide-react';
import { MONTHS_FR } from '../constants';

interface Props {
  agent: Agent;
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  attendance: { [dateStr: string]: DayStatus };
  onToggleDay: (dateStr: string) => void;
}

export const CalendarGrid: React.FC<Props> = ({ agent, currentMonth, onMonthChange, attendance, onToggleDay }) => {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // Pour le calendrier principal, on garde l'affichage du mois civil pour la saisie, 
  // mais on ajoute une indication visuelle pour la période 21-20
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const adjustedPadding = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const prevMonth = () => onMonthChange(new Date(year, month - 1, 1));
  const nextMonth = () => onMonthChange(new Date(year, month + 1, 1));

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const paddingDays = Array.from({ length: adjustedPadding }, (_, i) => i);
  const DAYS_ORDER = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  return (
    <div className="w-full overflow-x-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
        <div className="max-w-full overflow-hidden">
          <h2 className="text-xl md:text-2xl font-bold text-white truncate">{agent.name}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-[10px] font-bold rounded uppercase border border-indigo-500/30">
              Saisie en cours
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between md:justify-end gap-2 md:gap-4 bg-slate-800 p-1 rounded-xl border border-slate-700">
          <button onClick={prevMonth} className="p-2 hover:bg-slate-700 text-slate-300 rounded-lg"><ChevronLeft size={20}/></button>
          <span className="font-bold min-w-[120px] md:min-w-[140px] text-center text-sm md:text-base text-slate-200">
            {MONTHS_FR[month]} {year}
          </span>
          <button onClick={nextMonth} className="p-2 hover:bg-slate-700 text-slate-300 rounded-lg"><ChevronRight size={20}/></button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 md:gap-2 mb-4">
        {DAYS_ORDER.map(day => (
          <div key={day} className="text-center font-bold text-slate-500 text-[10px] md:text-xs uppercase py-2">
            {day}
          </div>
        ))}

        {paddingDays.map(d => (
          <div key={`pad-${d}`} className="h-16 md:h-28 bg-slate-950/20 rounded-lg border border-transparent opacity-10"></div>
        ))}

        {days.map(day => {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const status = attendance[dateStr] || 'WORK';
          const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
          
          // Indiquer si le jour fait partie de la période de paie 21->20
          const isPayPeriod = day >= 21 || day <= 20;

          return (
            <button
              key={day}
              onClick={() => onToggleDay(dateStr)}
              className={`h-16 md:h-28 p-1 md:p-2 rounded-lg md:rounded-xl border-2 transition-all flex flex-col justify-between items-center group relative ${
                status === 'WORK' 
                  ? 'border-indigo-900/30 bg-indigo-900/10' 
                  : 'border-amber-900/30 bg-amber-900/10'
              } ${isToday ? 'ring-2 ring-indigo-500 border-indigo-500 z-10' : ''} ${!isPayPeriod ? 'opacity-40 grayscale-[0.5]' : ''}`}
            >
              <div className="w-full flex justify-between items-start">
                <span className={`text-[10px] md:text-sm font-black ${status === 'WORK' ? 'text-indigo-400' : 'text-amber-400'}`}>
                  {day}
                </span>
                {day === 21 && <span className="text-[8px] bg-indigo-600 text-white px-1 rounded font-bold">DEBUT</span>}
                {day === 20 && <span className="text-[8px] bg-red-600 text-white px-1 rounded font-bold">FIN</span>}
              </div>
              
              <div className="flex flex-col items-center justify-center">
                {status === 'WORK' ? (
                  <>
                    <Briefcase size={14} className="text-indigo-500 md:hidden" />
                    <span className="hidden md:block text-2xl font-black text-indigo-300">8</span>
                  </>
                ) : (
                  <>
                    <Home size={14} className="text-amber-500 md:hidden" />
                    <span className="hidden md:block text-2xl font-black text-amber-300">RH</span>
                  </>
                )}
              </div>

              <div className="md:hidden flex gap-0.5">
                <div className={`w-1 h-1 rounded-full ${status === 'WORK' ? 'bg-indigo-500' : 'bg-amber-500'}`}></div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 p-4 bg-slate-800/50 rounded-xl border border-slate-700 text-[10px] md:text-sm">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded bg-indigo-500"></div>
            <span className="text-slate-300">8 : Journée de travail</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded bg-amber-500"></div>
            <span className="text-slate-300">RH : Repos / Récupération</span>
          </div>
        </div>
        <div className="flex flex-col justify-center border-t md:border-t-0 md:border-l border-slate-700 pt-2 md:pt-0 md:pl-4">
          <p className="text-indigo-400 font-bold uppercase text-[9px] tracking-widest mb-1">Information Paie</p>
          <p className="text-slate-400 italic">Le récapitulatif comptabilise les jours du 21 au 20 de chaque mois.</p>
        </div>
      </div>
    </div>
  );
};
