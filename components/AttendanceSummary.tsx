
import React from 'react';
import { Agent, AttendanceData } from '../types';
import { MONTHS_FR } from '../constants';
import { Download, FileText, ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface Props {
  agents: Agent[];
  attendance: AttendanceData;
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
}

export const AttendanceSummary: React.FC<Props> = ({ agents, attendance, currentMonth, onMonthChange }) => {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // Calcul de la période : du 21 du mois précédent au 20 du mois en cours
  const getPeriodRange = () => {
    const start = new Date(year, month - 1, 21);
    const end = new Date(year, month, 20);
    return { start, end };
  };

  const { start: periodStart, end: periodEnd } = getPeriodRange();

  const getWeeksInPeriod = () => {
    const weeks = [];
    let currentDay = new Date(periodStart);
    
    // Aligner sur le lundi précédent pour commencer la ligne proprement
    const dayOfWeek = currentDay.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    currentDay.setDate(currentDay.getDate() + diff);

    while (currentDay <= periodEnd) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        week.push(new Date(currentDay));
        currentDay.setDate(currentDay.getDate() + 1);
      }
      weeks.push(week);
    }
    return weeks;
  };

  const weeks = getWeeksInPeriod();

  const handlePrint = () => window.print();

  const handleExportCSV = () => {
    let csvContent = "\uFEFF"; 
    csvContent += `RAPPORT DE POINTAGE;PERIODE DU 21 ${MONTHS_FR[periodStart.getMonth()].toUpperCase()} AU 20 ${MONTHS_FR[periodEnd.getMonth()].toUpperCase()} ${year}\n`;
    csvContent += `Généré le:;${new Date().toLocaleDateString('fr-FR')}\n\n`;

    agents.forEach(agent => {
      csvContent += `AGENT:;${agent.name.toUpperCase()}\n`;
      csvContent += "SEMAINE;LUNDI;MARDI;MERCREDI;JEUDI;VENDREDI;SAMEDI;DIMANCHE;TOTAL\n";
      
      const agentData = attendance[agent.id] || {};
      let totalPeriod = 0;

      weeks.forEach((week, index) => {
        let totalWeek = 0;
        const row = [`Semaine ${index + 1}`];
        
        week.forEach(date => {
          // On ne compte que si la date est dans la plage 21 -> 20
          if (date >= periodStart && date <= periodEnd) {
            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            const status = agentData[dateStr] || 'WORK';
            if (status === 'WORK') {
              row.push("8");
              totalWeek += 8;
            } else {
              row.push("RH");
            }
          } else {
            row.push("-");
          }
        });
        
        row.push(`${totalWeek}h`);
        totalPeriod += totalWeek;
        csvContent += row.join(";") + "\n";
      });
      
      csvContent += `TOTAL PERIODE;;;;;;;;${totalPeriod}h\n\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Pointage_21-20_${MONTHS_FR[month]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:mb-10">
        <div>
          <h2 className="text-2xl font-bold text-white print:text-black">Récapitulatif de Paie</h2>
          <div className="flex items-center gap-3 mt-2 print:hidden">
            <button onClick={() => onMonthChange(new Date(year, month - 1, 1))} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 border border-slate-700 transition-colors"><ChevronLeft size={18} /></button>
            <div className="text-center min-w-[200px]">
              <span className="text-indigo-400 font-bold block text-sm">Période du 21 {MONTHS_FR[periodStart.getMonth()]}</span>
              <span className="text-slate-400 text-xs">au 20 {MONTHS_FR[periodEnd.getMonth()]} {year}</span>
            </div>
            <button onClick={() => onMonthChange(new Date(year, month + 1, 1))} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 border border-slate-700 transition-colors"><ChevronRight size={18} /></button>
          </div>
          <p className="hidden print:block text-gray-700 font-bold text-lg">Période : 21 {MONTHS_FR[periodStart.getMonth()]} au 20 {MONTHS_FR[periodEnd.getMonth()]} {year}</p>
        </div>
        
        <div className="flex gap-2 print:hidden w-full md:w-auto">
          <button onClick={handleExportCSV} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-500/20 font-bold text-sm">
            <Download size={18} /> EXCEL
          </button>
          <button onClick={handlePrint} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20 font-bold text-sm">
            <FileText size={18} /> PDF
          </button>
        </div>
      </div>

      <div className="space-y-12">
        {agents.map(agent => {
          const agentData = attendance[agent.id] || {};
          let totalPeriod = 0;

          return (
            <div key={agent.id} className="bg-slate-800/30 rounded-2xl border border-slate-700/50 p-4 md:p-6 print:border-gray-300 print:p-2 print:break-inside-avoid shadow-lg">
              <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-3 print:border-gray-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/30">
                    <CalendarIcon size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-white print:text-black uppercase tracking-tight">{agent.name}</h3>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-800">
                      <th className="text-left py-3 px-2">Période</th>
                      {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
                        <th key={d} className="text-center py-3">{d}</th>
                      ))}
                      <th className="text-right py-3 px-2">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/30 print:divide-gray-200">
                    {weeks.map((week, wIndex) => {
                      let totalWeek = 0;
                      return (
                        <tr key={wIndex} className="group hover:bg-slate-700/10 transition-colors">
                          <td className="py-4 px-2 text-slate-400 font-bold text-[10px] uppercase italic">S{wIndex + 1}</td>
                          {week.map((date, dIndex) => {
                            const isInRange = date >= periodStart && date <= periodEnd;
                            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                            const status = agentData[dateStr] || 'WORK';
                            
                            if (isInRange && status === 'WORK') {
                              totalWeek += 8;
                              totalPeriod += 8;
                            }

                            return (
                              <td key={dIndex} className="py-4 text-center">
                                {!isInRange ? (
                                  <span className="text-slate-800 print:text-gray-100 text-[10px]">-</span>
                                ) : (
                                  <div className="flex flex-col items-center">
                                    <span className={`text-sm font-black ${status === 'WORK' ? 'text-indigo-400 print:text-blue-700' : 'text-amber-500 print:text-amber-600'}`}>
                                      {status === 'WORK' ? '8' : 'RH'}
                                    </span>
                                    <span className="text-[8px] font-medium text-slate-600 print:text-gray-400">{date.getDate()}/{date.getMonth() + 1}</span>
                                  </div>
                                )}
                              </td>
                            );
                          })}
                          <td className="py-4 px-2 text-right font-black text-indigo-300 print:text-black">
                            {totalWeek}h
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-indigo-500/10 print:bg-gray-100 border-t-2 border-indigo-500/30">
                      <td colSpan={8} className="py-4 px-4 font-black text-indigo-400 text-right uppercase text-[10px] print:text-black">TOTAL PÉRIODE (21-20)</td>
                      <td className="py-4 px-2 text-right font-black text-white text-xl print:text-black">{totalPeriod}h</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @media print {
          body { background: white !important; color: black !important; }
          .bg-slate-900, .bg-slate-950, .bg-slate-800, .bg-slate-800\\/30 { background: white !important; }
          .text-white, .text-slate-200, .text-slate-400, .text-indigo-400, .text-indigo-300 { color: black !important; }
          .border-slate-700, .border-slate-700\\/50, .border-slate-800 { border-color: #ddd !important; }
          nav, aside, button, .print\\:hidden { display: none !important; }
          main { width: 100% !important; padding: 0 !important; margin: 0 !important; }
          table { width: 100% !important; border: 1px solid #ddd; }
          tr { page-break-inside: avoid; }
        }
      `}</style>
    </div>
  );
};
