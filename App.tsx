import React, { useState, useMemo } from 'react';
import { INITIAL_STUDENTS } from './constants';
import { Student, AttendanceStats as StatsType } from './types';
import { QuickEntry } from './components/QuickEntry';
import { AttendanceStats } from './components/AttendanceStats';
import { 
  Calendar, 
  Search, 
  RotateCcw, 
  Copy, 
  Check, 
  Download, 
  CheckSquare, 
  Square,
  ArrowUpDown,
  GraduationCap,
  ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const App: React.FC = () => {
  // Helper to format today's date as DD/MM/YY
  const getTodayFormatted = () => {
    const d = new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  };

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'present' | 'absent' | 'od'>('all');
  const [selectedDate, setSelectedDate] = useState(getTodayFormatted());
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  
  // Roster Multi-select state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Sorting
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Calculates stats including the OD portion
  const stats: StatsType = useMemo(() => {
    const total = students.length;
    const present = students.filter(s => s.status === 'present').length;
    const absent = students.filter(s => s.status === 'absent').length;
    const od = students.filter(s => s.status === 'od').length;
    
    const percentage = total > 0 ? (present / total) * 100 : 0;
    return { total, present, absent, od, percentage };
  }, [students]);

  // Handle single student status assignment
  const handleSetStatus = (id: string, status: 'present' | 'absent' | 'od') => {
    setStudents(prev => prev.map(s => 
      s.id === id ? { ...s, status } : s
    ));
  };

  // Process bulk input from our upgraded QuickEntry component
  const handleProcessBulk = (absents: string[], ods: string[]) => {
    setStudents(prev => prev.map(s => {
      // Check absolute tail compatibility (e.g. input is "54" and student ID ends with "054")
      const matchesAbsent = absents.some(input => {
        const padded = input.padStart(3, '0');
        return s.id === input || s.id.endsWith(padded);
      });

      if (matchesAbsent) {
        return { ...s, status: 'absent' as const };
      }

      const matchesOd = ods.some(input => {
        const padded = input.padStart(3, '0');
        return s.id === input || s.id.endsWith(padded);
      });

      if (matchesOd) {
        return { ...s, status: 'od' as const };
      }

      return s;
    }));
  };

  // Toggle selection for a student row
  const toggleRowSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Toggle select all
  const isAllSelected = useMemo(() => {
    return students.length > 0 && selectedIds.length === students.length;
  }, [students, selectedIds]);

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(students.map(s => s.id));
    }
  };

  // Bulk actions on chosen ones
  const handleBulkStatusChange = (status: 'present' | 'absent' | 'od') => {
    if (selectedIds.length === 0) return;
    setStudents(prev => prev.map(s => 
      selectedIds.includes(s.id) ? { ...s, status } : s
    ));
    setSelectedIds([]);
  };

  const resetAllAttendance = () => {
    if (window.confirm('Reset all class attendance back to Present?')) {
      setStudents(INITIAL_STUDENTS);
      setSelectedIds([]);
    }
  };

  // Generate formal text output matching the user's specific block
  const formalTextOutput = useMemo(() => {
    const absentList = students
      .filter(s => s.status === 'absent')
      .map(s => s.id)
      .join('\n');

    const odList = students
      .filter(s => s.status === 'od')
      .map(s => s.id)
      .join('\n');

    return `Date: ${selectedDate}
Total strength: ${stats.total}
No of students present: ${stats.present}
No of students absent: ${stats.absent}
No of students OD: ${stats.od}
Absent list:
${absentList || 'None'}

OD list:
${odList || 'None'}`;
  }, [students, stats, selectedDate]);

  // Filtering list
  const processedStudents = useMemo(() => {
    let list = students.filter(s => 
      s.name.toLowerCase().includes(search.toLowerCase()) || 
      s.id.includes(search)
    );

    if (statusFilter !== 'all') {
      list = list.filter(s => s.status === statusFilter);
    }

    // Sort by registration key numerical suffix
    list.sort((a, b) => {
      const numA = parseInt(a.id.slice(-3)) || 0;
      const numB = parseInt(b.id.slice(-3)) || 0;
      return sortOrder === 'asc' ? numA - numB : numB - numA;
    });

    return list;
  }, [students, search, statusFilter, sortOrder]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(formalTextOutput);
    setCopyStatus('copied');
    setTimeout(() => setCopyStatus('idle'), 1800);
  };

  // Exports text log as standard file download
  const downloadReportFile = () => {
    const cleanDate = selectedDate.replace(/\//g, '-');
    const blob = new Blob([formalTextOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance_report_${cleanDate}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans antialiased">
      {/* Premium Upgraded Navigation Bar - Fully Responsive Row */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b border-slate-200/60 px-4 py-3 sm:px-6 sm:py-4 flex flex-row justify-between items-center gap-2 shadow-sm transition-all duration-300">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2.5 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-lg sm:rounded-xl text-white shadow-md shadow-indigo-100">
            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <h1 className="text-sm sm:text-lg font-black tracking-tight text-slate-800 leading-none">AttendancePro</h1>
            <p className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 sm:mt-1">Academic Console</p>
          </div>
        </div>

        {/* Header interactive controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 justify-end">
          {/* Quick Configurable Date Setter */}
          <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200/60 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3.5 sm:py-2 hover:bg-slate-200/50 transition-colors">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              id="fld-selected-date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              placeholder="DD/MM/YY"
              title="Click to change local attendance date"
              className="text-[11px] sm:text-xs font-bold text-slate-700 bg-transparent outline-none w-16 sm:w-20 tracking-wider text-center"
            />
          </div>

          <button 
            onClick={resetAllAttendance}
            id="btn-global-reset"
            className="p-2 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg sm:rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            title="Reset Class"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Class</span>
          </button>
        </div>
      </header>

      {/* Main Structural Area */}
      <main className="max-w-7xl mx-auto px-4 py-4 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8">
          
          {/* Left Panel: Statistics and Parsing Utilities */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-6">
            <AttendanceStats stats={stats} />
            <QuickEntry onProcessBulk={handleProcessBulk} />

            {/* Structured Clipboard Formal Output Layout */}
            <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-100 shadow-sm" id="card-formal-output">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-indigo-500" />
                    Formal Print Log
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Copyable report layout</p>
                </div>
                
                <div className="flex gap-1.5">
                  <button 
                    onClick={copyToClipboard}
                    id="btn-copy-formal"
                    className={`flex items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all border duration-150 cursor-pointer ${
                      copyStatus === 'copied' 
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                    }`}
                  >
                    {copyStatus === 'copied' ? (
                      <>
                        <Check className="w-3 h-3" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy Text
                      </>
                    )}
                  </button>

                  <button
                    onClick={downloadReportFile}
                    title="Download Report File"
                    id="btn-download-log"
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 bg-white transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              
              {/* Output Slate Terminal */}
              <div className="relative font-mono">
                <pre className="bg-slate-900 text-slate-100 p-3 sm:p-4 rounded-xl font-mono text-[11px] sm:text-xs whitespace-pre-wrap overflow-x-auto border border-slate-800 leading-relaxed shadow-inner max-h-48 sm:max-h-72 overflow-y-auto">
                  {formalTextOutput}
                </pre>
                <div className="absolute top-2.5 right-2.5 bg-slate-800/80 text-slate-400 font-mono text-[8px] sm:text-[9px] px-2 py-0.5 rounded border border-slate-700 pointer-events-none uppercase">
                  Log Format
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Student list & mass operations */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Dynamic Controls Grid */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-sm">
              
              {/* Tab Filters */}
              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5" id="attendance-status-toggles">
                <button
                  onClick={() => setStatusFilter('all')}
                  id="filter-all"
                  className={`px-2.5 py-1.5 min-[380px]:px-3.5 min-[380px]:py-1.8 rounded-xl text-[11px] min-[380px]:text-xs font-bold transition-all duration-150 ${
                    statusFilter === 'all'
                      ? 'bg-slate-900 text-white font-extrabold shadow-sm'
                      : 'bg-slate-100/60 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All ({students.length})
                </button>
                <button
                  onClick={() => setStatusFilter('present')}
                  id="filter-present"
                  className={`px-2.5 py-1.5 min-[380px]:px-3.5 min-[380px]:py-1.8 rounded-xl text-[11px] min-[380px]:text-xs font-bold transition-all duration-150 flex items-center gap-1 sm:gap-1.5 ${
                    statusFilter === 'present'
                      ? 'bg-emerald-600 text-white font-extrabold shadow-sm'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100/60'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Present ({stats.present})
                </button>
                <button
                  onClick={() => setStatusFilter('absent')}
                  id="filter-absent"
                  className={`px-2.5 py-1.5 min-[380px]:px-3.5 min-[380px]:py-1.8 rounded-xl text-[11px] min-[380px]:text-xs font-bold transition-all duration-150 flex items-center gap-1 sm:gap-1.5 ${
                    statusFilter === 'absent'
                      ? 'bg-rose-600 text-white font-extrabold shadow-sm'
                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100/60'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  Absent ({stats.absent})
                </button>
                <button
                  onClick={() => setStatusFilter('od')}
                  id="filter-od"
                  className={`px-2.5 py-1.5 min-[380px]:px-3.5 min-[380px]:py-1.8 rounded-xl text-[11px] min-[380px]:text-xs font-bold transition-all duration-150 flex items-center gap-1 sm:gap-1.5 ${
                    statusFilter === 'od'
                      ? 'bg-violet-600 text-white font-extrabold shadow-sm'
                      : 'bg-violet-50 text-violet-700 hover:bg-violet-100/60'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                  OD ({stats.od})
                </button>
              </div>

              {/* Dynamic Filter / Search */}
              <div className="flex items-center gap-2 w-full sm:w-56 md:w-64 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  id="fld-search-students"
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or register..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 bg-slate-50 hover:bg-slate-50/50 focus:bg-white"
                />
              </div>
            </div>

            {/* List and Bulk Toolbar Frame */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden relative">
              
              {/* Header Columns details & Select All element */}
              <div className="p-3 sm:p-4 bg-slate-50/70 border-b border-slate-100/80 flex items-center justify-between text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                <div className="flex items-center gap-2 sm:gap-3">
                  <button 
                    onClick={handleSelectAll}
                    id="chk-box-select-all"
                    className="text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    {isAllSelected ? (
                      <CheckSquare className="w-4 h-4 text-indigo-600" />
                    ) : selectedIds.length > 0 ? (
                      <div className="w-4 h-4 bg-indigo-50 border border-indigo-300 rounded flex items-center justify-center">
                        <div className="w-2 h-0.5 bg-indigo-600 rounded-sm" />
                      </div>
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <button 
                    onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} 
                    className="flex items-center gap-1 hover:text-slate-800 transition-colors"
                    title="Sort list"
                  >
                    Register No.
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex-1 px-2 sm:px-4 md:px-6 text-left">Student Name</div>
                <div className="w-24 sm:w-28 text-center text-[10px]">Status Tracker</div>
              </div>

              {/* Scrollable Students List */}
              <div className="divide-y divide-slate-100 max-h-[480px] sm:max-h-[580px] overflow-y-auto">
                {processedStudents.length > 0 ? (
                  processedStudents.map((student) => {
                    const isSelected = selectedIds.includes(student.id);
                    return (
                      <div 
                        key={student.id} 
                        id={`student-row-${student.id}`}
                        className={`p-3 sm:p-4 flex items-center justify-between transition-all duration-150 group ${
                          student.status === 'absent' 
                            ? 'bg-rose-50/15 text-rose-950 hover:bg-rose-50/25' 
                            : student.status === 'od'
                            ? 'bg-violet-50/15 text-violet-950 hover:bg-violet-50/25'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 sm:gap-3">
                          <button 
                            onClick={() => toggleRowSelect(student.id)}
                            id={`select-chk-${student.id}`}
                            className="transition-colors"
                          >
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-indigo-600" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-300 group-hover:text-slate-400" />
                            )}
                          </button>
                          
                          {/* Full 13 Digit register number - made highly responsive to avoid overlap */}
                          <span className="font-mono text-[10px] sm:text-xs font-extrabold text-slate-700 tracking-tight sm:tracking-wider">
                            {student.id}
                          </span>
                        </div>

                        {/* Name aligned nicely, with responsive horizontal padding */}
                        <div className="flex-1 px-2 sm:px-4 md:px-6 text-xs sm:text-sm font-semibold text-slate-800 text-left truncate">
                          {student.name}
                        </div>

                        {/* 3-State Triple Segment Controller - Made ultra-compact and alignment friendly */}
                        <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
                          <button
                            onClick={() => handleSetStatus(student.id, 'present')}
                            title="Mark Present"
                            id={`pill-p-${student.id}`}
                            className={`px-1.8 py-0.8 min-[380px]:px-2.5 min-[380px]:py-1 rounded text-[9px] sm:text-[10px] font-black tracking-wide transition-all ${
                              student.status === 'present'
                                ? 'bg-emerald-500 text-white shadow-sm'
                                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            P
                          </button>
                          <button
                            onClick={() => handleSetStatus(student.id, 'absent')}
                            title="Mark Absent"
                            id={`pill-a-${student.id}`}
                            className={`px-1.8 py-0.8 min-[380px]:px-2.5 min-[380px]:py-1 rounded text-[9px] sm:text-[10px] font-black tracking-wide transition-all ${
                              student.status === 'absent'
                                ? 'bg-rose-500 text-white shadow-sm'
                                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            A
                          </button>
                          <button
                            onClick={() => handleSetStatus(student.id, 'od')}
                            title="Mark On Duty"
                            id={`pill-od-${student.id}`}
                            className={`px-1.8 py-0.8 min-[380px]:px-2.5 min-[380px]:py-1 rounded text-[9px] sm:text-[10px] font-black tracking-wide transition-all ${
                              student.status === 'od'
                                ? 'bg-violet-500 text-white shadow-sm'
                                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            OD
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-20 text-center text-slate-400 italic text-sm">
                    No classroom records matched your filter criteria.
                  </div>
                )}
              </div>
            </div>

            {/* Mass Selection Action Overlay bar (Floating overlay) */}
            <AnimatePresence>
              {selectedIds.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 50, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 40, scale: 0.95 }}
                  className="fixed bottom-6 left-4 right-4 md:left-auto md:right-auto md:w-full max-w-md mx-auto bg-slate-900 border border-slate-800 text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-3 z-50"
                  id="selection-bar"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-[10px] font-bold border border-indigo-500/40">
                      {selectedIds.length}
                    </div>
                    <span className="text-xs font-bold text-slate-300">assigned rows</span>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-1.5">
                    <button
                      onClick={() => handleBulkStatusChange('present')}
                      className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all"
                    >
                      Present
                    </button>
                    <button
                      onClick={() => handleBulkStatusChange('absent')}
                      className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 bg-rose-600 hover:bg-rose-700 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all"
                    >
                      Absent
                    </button>
                    <button
                      onClick={() => handleBulkStatusChange('od')}
                      className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 bg-violet-600 hover:bg-violet-700 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all"
                    >
                      On Duty
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
