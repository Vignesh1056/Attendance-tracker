import React, { useState } from 'react';
import { ListChecks } from 'lucide-react';

interface QuickEntryProps {
  onProcessBulk: (absents: string[], ods: string[]) => void;
}

export const QuickEntry: React.FC<QuickEntryProps> = ({ onProcessBulk }) => {
  const [bulkAbsents, setBulkAbsents] = useState('');
  const [bulkOds, setBulkOds] = useState('');

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const absents = bulkAbsents.split(/[\s,]+/).filter(id => id.trim() !== '');
    const ods = bulkOds.split(/[\s,]+/).filter(id => id.trim() !== '');
    
    onProcessBulk(absents, ods);
    setBulkAbsents('');
    setBulkOds('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
      <div className="p-6 bg-slate-50/50 border-b border-slate-100">
        <h3 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2">
          <ListChecks className="w-4 h-4 text-indigo-500" />
          Bulk Attendance Entry
        </h3>
        <p className="text-xs text-slate-500 mt-1">Efficiently mark multiple students by roster numbers or IDs</p>
      </div>

      <div className="p-6">
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Mark Absents
            </label>
            <textarea
              rows={2}
              value={bulkAbsents}
              onChange={(e) => setBulkAbsents(e.target.value)}
              placeholder="Paste or type numbers (e.g. 54, 64, 66)"
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all resize-none bg-slate-50 hover:bg-slate-50/50 focus:bg-white duration-150 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Mark On Duty (OD)
            </label>
            <textarea
              rows={2}
              value={bulkOds}
              onChange={(e) => setBulkOds(e.target.value)}
              placeholder="Paste or type numbers (e.g. 86, 89, 68)"
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500/10 focus:border-violet-500 outline-none transition-all resize-none bg-slate-50 hover:bg-slate-50/50 focus:bg-white duration-150 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={!bulkAbsents.trim() && !bulkOds.trim()}
            className="w-full py-3 bg-slate-900 text-white font-bold text-sm rounded-xl hover:bg-slate-800 active:bg-slate-950 transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Apply Attendance Changes
          </button>
        </form>
      </div>
    </div>
  );
};
