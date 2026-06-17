import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { AttendanceStats as StatsType } from '../types';
import { CheckCircle2, XCircle, Award, Users, Percent } from 'lucide-react';

interface AttendanceStatsProps {
  stats: StatsType;
}

export const AttendanceStats: React.FC<AttendanceStatsProps> = ({ stats }) => {
  const data = [
    { name: 'Present', value: stats.present, color: '#10b981' }, // emerald-500
    { name: 'Absent', value: stats.absent, color: '#f43f5e' },   // rose-500
    { name: 'On Duty (OD)', value: stats.od, color: '#8b5cf6' },  // violet-500
  ].filter(d => d.value > 0); // Only show segments with > 0 values to keep the chart clean

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
      <div className="p-6 bg-slate-50/50 border-b border-slate-100">
        <h3 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-500" />
          Attendance Overview
        </h3>
        <p className="text-xs text-slate-500 mt-1">Real-time participation division</p>
      </div>

      <div className="p-6">
        {/* Core Multi-State Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6">
          <div className="bg-emerald-50/60 p-2.5 sm:p-3.5 rounded-xl border border-emerald-100 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[8px] min-[380px]:text-[10px] font-bold text-emerald-700 tracking-wider uppercase truncate">Present</span>
              <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-500 flex-shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-800 tracking-tight mt-2">{stats.present}</p>
          </div>

          <div className="bg-rose-50/60 p-2.5 sm:p-3.5 rounded-xl border border-rose-100 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[8px] min-[380px]:text-[10px] font-bold text-rose-700 tracking-wider uppercase truncate">Absent</span>
              <XCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-500 flex-shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-rose-800 tracking-tight mt-2">{stats.absent}</p>
          </div>

          <div className="bg-violet-50/60 p-2.5 sm:p-3.5 rounded-xl border border-violet-100 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[8px] min-[380px]:text-[10px] font-bold text-violet-700 tracking-wider uppercase truncate">On Duty</span>
              <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-violet-500 flex-shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-violet-800 tracking-tight mt-2">{stats.od}</p>
          </div>
        </div>

        {/* Recharts Pie Portion */}
        <div className="relative h-44 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius={50}
                outerRadius={68}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #f1f5f9',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                  fontSize: '12px',
                  fontFamily: 'Inter, sans-serif'
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Absolute Center Ratio Display */}
          <div className="absolute inset-x-0 mx-auto text-center pointer-events-none mt-1">
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">Rate</p>
            <p className="text-2xl font-black text-slate-800 tracking-tighter leading-none">
              {stats.percentage.toFixed(0)}%
            </p>
          </div>
        </div>

        {/* Custom Legend Row */}
        <div className="flex justify-center items-center gap-4 mt-2 py-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold text-slate-600">Present</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-xs font-semibold text-slate-600">Absent</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-violet-500" />
            <span className="text-xs font-semibold text-slate-600">OD</span>
          </div>
        </div>

        {/* Percentage Card */}
        <div className="mt-4 p-3 bg-indigo-50/40 rounded-xl border border-indigo-100/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-100/60 rounded-lg text-indigo-600">
              <Percent className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider">Attendance Percentage</p>
              <p className="text-xs text-slate-500">Based on regular attending force</p>
            </div>
          </div>
          <span className="text-lg font-extrabold text-indigo-800">
            {stats.percentage.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
};
