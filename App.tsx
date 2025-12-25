
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Calculator, 
  BookOpen, 
  Clock, 
  Sparkles, 
  BrainCircuit,
  Layers,
  X,
  Check,
  ListPlus,
  RotateCcw,
  CheckCircle2,
  Circle,
  Settings2,
  Play,
  Pause,
  Timer,
  Coffee,
  Volume2,
  VolumeX,
  History,
  TrendingUp,
  StickyNote,
  Save,
  Edit3,
  ChevronUp,
  ChevronDown,
  Target,
  FolderOpen,
  Layout,
  PlusCircle,
  FileText,
  AlignLeft
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip
} from 'recharts';
import { Subject, CalculatedCycle, StudyInsight, StudyProfile } from './types';
import { getStudyInsights } from './services/geminiService';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

interface StudyLog {
  id: string;
  subjectName: string;
  type: 'work' | 'break';
  durationMinutes: number;
  timestamp: number;
  notes?: string;
}

const App: React.FC = () => {
  // --- Gerenciamento de Perfis (Ciclos) ---
  const [profiles, setProfiles] = useState<StudyProfile[]>(() => {
    const savedProfiles = localStorage.getItem('study_profiles');
    if (savedProfiles) {
      return JSON.parse(savedProfiles);
    }
    // Migração de dados antigos para o primeiro perfil
    const oldSubjects = localStorage.getItem('study_subjects');
    const oldCompleted = localStorage.getItem('completed_blocks');
    const oldWork = localStorage.getItem('pomo_work_min');
    const oldBreak = localStorage.getItem('pomo_break_min');

    const defaultProfile: StudyProfile = {
      id: 'default-1',
      name: 'Ciclo Principal',
      subjects: oldSubjects ? JSON.parse(oldSubjects) : [
        { id: '1', name: 'Português', weight: 1, color: COLORS[0] },
        { id: '2', name: 'Matemática', weight: 2, color: COLORS[1] }
      ],
      completedBlocks: oldCompleted ? JSON.parse(oldCompleted) : {},
      manualFocusId: null,
      workDuration: oldWork ? Number(oldWork) : 25,
      breakDuration: oldBreak ? Number(oldBreak) : 5,
      createdAt: Date.now()
    };
    return [defaultProfile];
  });

  const [currentProfileId, setCurrentProfileId] = useState<string>(() => {
    return localStorage.getItem('current_profile_id') || profiles[0].id;
  });

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // --- Estados Locais (Sincronizados com o Perfil Atual) ---
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [completedBlocks, setCompletedBlocks] = useState<Record<string, boolean>>({});
  const [manualFocusId, setManualFocusId] = useState<string | null>(null);
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);

  // Carrega dados do perfil selecionado para o estado local
  useEffect(() => {
    const profile = profiles.find(p => p.id === currentProfileId) || profiles[0];
    if (profile) {
      setSubjects(profile.subjects);
      setCompletedBlocks(profile.completedBlocks);
      setManualFocusId(profile.manualFocusId);
      setWorkDuration(profile.workDuration);
      setBreakDuration(profile.breakDuration);
      localStorage.setItem('current_profile_id', profile.id);
    }
  }, [currentProfileId]);

  // Salva alterações do estado local para a lista de perfis e localStorage
  useEffect(() => {
    setProfiles(prevProfiles => {
      const updatedProfiles = prevProfiles.map(p => {
        if (p.id === currentProfileId) {
          return {
            ...p,
            subjects,
            completedBlocks,
            manualFocusId,
            workDuration,
            breakDuration
          };
        }
        return p;
      });
      localStorage.setItem('study_profiles', JSON.stringify(updatedProfiles));
      return updatedProfiles;
    });
  }, [subjects, completedBlocks, manualFocusId, workDuration, breakDuration, currentProfileId]);

  // --- Outros Estados ---
  const [insights, setInsights] = useState<StudyInsight | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Importação Geral
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  
  // Tópicos Específicos
  const [topicModalSubjectId, setTopicModalSubjectId] = useState<string | null>(null);
  const [topicText, setTopicText] = useState('');

  const [showSettings, setShowSettings] = useState(false);

  // --- Estados do Pomodoro ---
  const [timerMode, setTimerMode] = useState<'work' | 'break'>('work');
  const [timeLeft, setTimeLeft] = useState(workDuration * 60);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentSessionNotes, setCurrentSessionNotes] = useState('');
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [tempNoteText, setTempNoteText] = useState('');

  const [studyLogs, setStudyLogs] = useState<StudyLog[]>(() => {
    const saved = localStorage.getItem('study_logs');
    return saved ? JSON.parse(saved) : [];
  });
  
  const timerRef = useRef<any>(null);
  const lastTickRef = useRef<number>(Date.now());

  // --- Efeitos Auxiliares ---
  useEffect(() => {
    localStorage.setItem('study_logs', JSON.stringify(studyLogs));
  }, [studyLogs]);

  useEffect(() => {
    if (!isTimerActive) {
      setTimeLeft(timerMode === 'work' ? workDuration * 60 : breakDuration * 60);
    }
  }, [workDuration, breakDuration, timerMode, isTimerActive]);

  useEffect(() => {
    if (isTimerActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerActive, timeLeft]);

  // --- Profile Handlers ---
  const handleCreateProfile = () => {
    const newProfile: StudyProfile = {
      id: Math.random().toString(36).substr(2, 9),
      name: `Novo Ciclo ${profiles.length + 1}`,
      subjects: [
        { id: Math.random().toString(36).substr(2, 9), name: 'Nova Matéria', weight: 1, color: COLORS[0] }
      ],
      completedBlocks: {},
      manualFocusId: null,
      workDuration: 25,
      breakDuration: 5,
      createdAt: Date.now()
    };
    setProfiles([...profiles, newProfile]);
    setCurrentProfileId(newProfile.id);
    setIsProfileMenuOpen(false);
  };

  const handleDeleteProfile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (profiles.length <= 1) {
      alert("Você precisa ter pelo menos um ciclo de estudos.");
      return;
    }
    if (confirm("Tem certeza que deseja excluir este ciclo e todo seu progresso?")) {
      const newProfiles = profiles.filter(p => p.id !== id);
      setProfiles(newProfiles);
      if (currentProfileId === id) {
        setCurrentProfileId(newProfiles[0].id);
      }
    }
  };

  const handleRenameProfile = (name: string) => {
    setProfiles(prev => prev.map(p => p.id === currentProfileId ? { ...p, name } : p));
  };

  // --- Handlers de Tópicos ---
  const openTopicModal = (subject: Subject) => {
    setTopicModalSubjectId(subject.id);
    setTopicText(subject.topics ? subject.topics.join('\n') : '');
  };

  const saveTopics = () => {
    if (!topicModalSubjectId) return;

    const lines = topicText.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    // Atualiza a disciplina com os tópicos e ajusta o peso se necessário
    setSubjects(prev => prev.map(s => {
      if (s.id === topicModalSubjectId) {
        // Se adicionou tópicos, sugere ajustar o peso para cobrir todos os tópicos
        const newWeight = lines.length > 0 ? lines.length : s.weight;
        return { 
          ...s, 
          topics: lines,
          weight: newWeight 
        };
      }
      return s;
    }));

    setTopicModalSubjectId(null);
    setTopicText('');
  };

  // --- Memos de Cálculo ---
  const calculatedData = useMemo((): CalculatedCycle[] => {
    const totalWeight = subjects.reduce((sum, s) => sum + s.weight, 0);
    return subjects.map(s => {
      const minutesPerWeight = workDuration;
      const totalMinutes = s.weight * minutesPerWeight;
      const hours = totalMinutes / 60;
      const totalCycleMinutes = totalWeight * minutesPerWeight;
      const percentage = totalCycleMinutes > 0 ? (totalMinutes / totalCycleMinutes) * 100 : 0;
      return {
        subjectId: s.id,
        name: s.name || 'Sem nome',
        weight: s.weight,
        hours: hours,
        percentage: parseFloat(percentage.toFixed(1)),
        color: s.color,
        topics: s.topics
      };
    });
  }, [subjects, workDuration]);

  const allPossibleBlocks = useMemo(() => {
    const blocks: { id: string; name: string; topic?: string; color: string; step: string }[] = [];
    calculatedData.forEach((item, idx) => {
      for (let i = 0; i < item.weight; i++) {
        const topicName = item.topics && item.topics[i] ? item.topics[i] : undefined;
        blocks.push({
          id: `${item.subjectId}-${i}`,
          name: item.name,
          topic: topicName,
          color: item.color,
          step: `${idx + 1}.${i + 1}`
        });
      }
    });
    return blocks;
  }, [calculatedData]);

  const nextStudyBlock = useMemo(() => {
    if (manualFocusId && !completedBlocks[manualFocusId]) {
      const manualBlock = allPossibleBlocks.find(b => b.id === manualFocusId);
      if (manualBlock) return manualBlock;
    }
    return allPossibleBlocks.find(b => !completedBlocks[b.id]);
  }, [allPossibleBlocks, completedBlocks, manualFocusId]);

  // --- Handlers Pomodoro ---
  const addLog = (type: 'work' | 'break', subjectName: string, durationMin: number, notes?: string) => {
    if (durationMin < 0.1) return; 
    const newLog: StudyLog = {
      id: Math.random().toString(36).substr(2, 9),
      subjectName,
      type,
      durationMinutes: parseFloat(durationMin.toFixed(1)),
      timestamp: Date.now(),
      notes: notes || currentSessionNotes.trim()
    };
    setStudyLogs(prev => [newLog, ...prev].slice(0, 100));
    setCurrentSessionNotes('');
  };

  const handleTimerComplete = () => {
    setIsTimerActive(false);
    const duration = timerMode === 'work' ? workDuration : breakDuration;
    
    // Constrói o nome do log. Se tiver tópico, inclui.
    let logName = 'Descanso';
    if (timerMode === 'work') {
      if (nextStudyBlock) {
        logName = nextStudyBlock.topic 
          ? `${nextStudyBlock.name}: ${nextStudyBlock.topic}` 
          : nextStudyBlock.name;
      } else {
        logName = 'Estudo Livre';
      }
    }

    addLog(timerMode, logName, duration);

    if (soundEnabled) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play().catch(() => {});
    }

    if (timerMode === 'work') {
      alert("Sessão de Foco concluída! Hora de um descanso.");
      setTimerMode('break');
      setTimeLeft(breakDuration * 60);
    } else {
      alert("Descanso finalizado! Pronto para focar?");
      setTimerMode('work');
      setTimeLeft(workDuration * 60);
    }
  };

  const toggleTimer = () => {
    if (!isTimerActive) {
      lastTickRef.current = Date.now();
    }
    setIsTimerActive(!isTimerActive);
  };
  
  const resetTimer = () => {
    setIsTimerActive(false);
    setTimeLeft(timerMode === 'work' ? workDuration * 60 : breakDuration * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- Handlers Estudo ---
  const toggleBlock = (blockId: string) => {
    const isNowDone = !completedBlocks[blockId];
    setCompletedBlocks(prev => ({
      ...prev,
      [blockId]: isNowDone
    }));

    if (isNowDone && manualFocusId === blockId) {
      setManualFocusId(null);
    }

    if (isNowDone && isTimerActive && timerMode === 'work') {
      const block = allPossibleBlocks.find(b => b.id === blockId);
      const fullTime = workDuration * 60;
      const elapsedSeconds = fullTime - timeLeft;
      const elapsedMinutes = elapsedSeconds / 60;

      const blockName = block ? (block.topic ? `${block.name}: ${block.topic}` : block.name) : 'Disciplina';
      addLog('work', blockName, elapsedMinutes);
      
      if (confirm(`Bloco "${blockName}" concluído! Deseja reiniciar o cronômetro para o próximo bloco?`)) {
        resetTimer();
      }
    }
  };

  const startEditLog = (log: StudyLog) => {
    setEditingLogId(log.id);
    setTempNoteText(log.notes || '');
  };

  const saveLogEdit = () => {
    if (!editingLogId) return;
    setStudyLogs(prev => prev.map(log => 
      log.id === editingLogId ? { ...log, notes: tempNoteText } : log
    ));
    setEditingLogId(null);
  };

  const addSubject = () => {
    const newSubject: Subject = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      weight: 1,
      color: COLORS[subjects.length % COLORS.length]
    };
    setSubjects([...subjects, newSubject]);
  };

  const removeSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
    const newCompleted = { ...completedBlocks };
    Object.keys(newCompleted).forEach(key => {
      if (key.startsWith(`${id}-`)) delete newCompleted[key];
    });
    setCompletedBlocks(newCompleted);
  };

  const moveSubject = (index: number, direction: -1 | 1) => {
    setSubjects(prev => {
      const newArr = [...prev];
      if (direction === -1 && index > 0) {
        [newArr[index], newArr[index - 1]] = [newArr[index - 1], newArr[index]];
      } else if (direction === 1 && index < newArr.length - 1) {
        [newArr[index], newArr[index + 1]] = [newArr[index + 1], newArr[index]];
      }
      return newArr;
    });
  };

  const updateSubject = (id: string, updates: Partial<Subject>) => {
    setSubjects(subjects.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const resetCycle = () => {
    if (confirm("Deseja marcar todos os blocos deste ciclo como não concluídos?")) {
      setCompletedBlocks({});
      setManualFocusId(null);
    }
  };

  const handlePromptImport = () => {
    if (!importText.trim()) return;
    const importedData: Record<string, number> = {};
    const lines = importText.split('\n');
    lines.forEach(line => {
      const name = line.trim();
      if (name) importedData[name] = (importedData[name] || 0) + 1;
    });
    const newSubjects: Subject[] = Object.entries(importedData).map(([name, weight], index) => ({
      id: Math.random().toString(36).substr(2, 9),
      name,
      weight: Math.min(weight, 100),
      color: COLORS[(subjects.length + index) % COLORS.length]
    }));
    setSubjects([...subjects, ...newSubjects]);
    setImportText('');
    setShowImport(false);
  };

  const totalCycleHours = useMemo(() => {
    return calculatedData.reduce((sum, d) => sum + d.hours, 0);
  }, [calculatedData]);

  const completedCount = useMemo(() => {
    return allPossibleBlocks.filter(b => completedBlocks[b.id]).length;
  }, [allPossibleBlocks, completedBlocks]);

  const progressPercentage = useMemo(() => {
    if (allPossibleBlocks.length === 0) return 0;
    return Math.round((completedCount / allPossibleBlocks.length) * 100);
  }, [completedCount, allPossibleBlocks]);

  const pomodoroProgress = 100 - (timeLeft / (timerMode === 'work' ? workDuration * 60 : breakDuration * 60)) * 100;

  const handleGetInsights = async () => {
    if (subjects.length === 0) return;
    setIsGenerating(true);
    const result = await getStudyInsights(subjects, totalCycleHours);
    setInsights(result);
    setIsGenerating(false);
  };

  const currentProfile = profiles.find(p => p.id === currentProfileId);

  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      
      {/* Barra de Progresso Pomodoro no Topo */}
      <div className="fixed top-0 left-0 w-full h-1 z-[60]">
        <div 
          className={`h-full transition-all duration-1000 ${timerMode === 'work' ? 'bg-indigo-600' : 'bg-emerald-500'}`}
          style={{ width: `${pomodoroProgress}%` }}
        />
      </div>

      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-indigo-200 shadow-lg cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
              <BookOpen className="text-white w-6 h-6" />
            </div>
            <div className="relative">
              <div 
                className="flex items-center gap-2 cursor-pointer group"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              >
                <div>
                   <h1 className="text-xl font-bold text-slate-900 leading-none flex items-center gap-2">
                     {currentProfile?.name} 
                     <ChevronDown size={16} className={`text-slate-400 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                   </h1>
                   <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">CyclePro Blocks</span>
                </div>
              </div>

              {/* Menu de Ciclos */}
              {isProfileMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsProfileMenuOpen(false)}></div>
                  <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-20 animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 mb-2 flex justify-between items-center">
                      <span>Meus Ciclos</span>
                      <button 
                        onClick={handleCreateProfile}
                        className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                      >
                        <PlusCircle size={14}/> Novo
                      </button>
                    </div>
                    
                    <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-1">
                      {profiles.map(profile => (
                        <div 
                          key={profile.id}
                          className={`
                            group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all
                            ${currentProfileId === profile.id ? 'bg-indigo-50 text-indigo-900' : 'hover:bg-slate-50 text-slate-600'}
                          `}
                          onClick={() => {
                            setCurrentProfileId(profile.id);
                            setIsProfileMenuOpen(false);
                          }}
                        >
                          <div className="flex items-center gap-3">
                             {currentProfileId === profile.id ? <FolderOpen size={16} className="text-indigo-600" /> : <Layout size={16} className="text-slate-300" />}
                             <span className="text-sm font-bold truncate max-w-[140px]">{profile.name}</span>
                          </div>
                          {profiles.length > 1 && (
                            <button 
                              onClick={(e) => handleDeleteProfile(profile.id, e)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-300 hover:text-red-500 rounded-lg hover:bg-white transition-all"
                              title="Excluir Ciclo"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-100 px-2 pb-1">
                       <label className="text-[10px] font-bold text-slate-400 uppercase">Renomear Atual</label>
                       <input 
                         type="text" 
                         value={currentProfile?.name}
                         onChange={(e) => handleRenameProfile(e.target.value)}
                         className="w-full text-sm font-bold text-slate-800 border-none focus:ring-0 bg-transparent p-0 mt-1 placeholder:text-slate-300"
                         placeholder="Nome do Ciclo"
                         onClick={(e) => e.stopPropagation()}
                       />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Pomodoro Centralizado no Header */}
          <div className="hidden md:flex items-center bg-slate-100 rounded-2xl p-1.5 border border-slate-200 shadow-inner">
            <div className={`flex items-center gap-3 px-4 py-1.5 rounded-xl transition-all ${timerMode === 'work' ? 'bg-white shadow-sm' : 'bg-transparent text-slate-400'}`}>
               {timerMode === 'work' ? <Timer size={18} className="text-indigo-600" /> : <Coffee size={18} />}
               <span className="font-mono text-xl font-bold w-16 tabular-nums text-slate-800">
                 {formatTime(timeLeft)}
               </span>
            </div>
            <div className="flex items-center px-1">
              <button 
                onClick={toggleTimer}
                className={`p-2 rounded-xl transition-all ${isTimerActive ? 'text-amber-600 hover:bg-amber-50' : 'text-indigo-600 hover:bg-indigo-50'}`}
              >
                {isTimerActive ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
              </button>
              <button 
                onClick={resetTimer}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200"
              >
                <RotateCcw size={18} />
              </button>
              <button 
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 text-slate-400 hover:text-indigo-600 rounded-xl"
              >
                {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2.5 rounded-xl transition-all ${showSettings ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}
              title="Configurações"
            >
              <Settings2 size={20} />
            </button>
          </div>
        </div>
        
        {nextStudyBlock && (
          <div className="bg-indigo-50 border-t border-indigo-100 px-4 py-2 text-center overflow-hidden">
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isTimerActive ? 'bg-indigo-400' : 'bg-slate-300'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isTimerActive ? 'bg-indigo-500' : 'bg-slate-400'}`}></span>
                </span>
                {timerMode === 'work' ? 'Foco Atual' : 'Descanso Ativo'}: 
                <span className="text-indigo-900 ml-1">
                  {timerMode === 'work' 
                    ? (nextStudyBlock.topic ? `${nextStudyBlock.name}: ${nextStudyBlock.topic}` : nextStudyBlock.name) 
                    : 'Pausa para café/alongamento'
                  }
                </span>
              </p>
              
              <div className="flex items-center gap-2 bg-white/50 px-2 rounded-lg border border-indigo-100/50">
                 <StickyNote size={12} className="text-indigo-400" />
                 <input 
                   type="text" 
                   value={currentSessionNotes}
                   onChange={(e) => setCurrentSessionNotes(e.target.value)}
                   placeholder="Adicionar nota rápida..."
                   className="bg-transparent border-none text-[10px] py-1 focus:ring-0 placeholder:text-slate-300 w-40 text-indigo-900"
                 />
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Inputs & Settings */}
        <div className="lg:col-span-5 space-y-6">
          
          {showSettings && (
            <section className="bg-white rounded-2xl shadow-md border-2 border-indigo-100 p-6 animate-in slide-in-from-top duration-300 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings2 className="text-indigo-600" size={20} />
                  <h2 className="text-lg font-bold text-slate-800">Tempos do Ciclo</h2>
                </div>
                <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>

              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 space-y-1">
                 <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Aviso de Integração</p>
                 <p className="text-xs text-indigo-900 leading-relaxed font-medium">Cada unidade de <b>peso</b> das disciplinas agora equivale exatamente a 1 sessão de foco do Pomodoro.</p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Tempo de Foco (Min)</label>
                    <div className="flex items-center gap-2">
                       <input 
                        type="number" min="1" max="120"
                        value={workDuration}
                        onChange={(e) => setWorkDuration(Number(e.target.value))}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-indigo-600 focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                      <span className="text-xs font-bold text-slate-400">min</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Tempo de Pausa (Min)</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" min="1" max="60"
                        value={breakDuration}
                        onChange={(e) => setBreakDuration(Number(e.target.value))}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-emerald-600 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                      <span className="text-xs font-bold text-slate-400">min</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="text-indigo-600" size={24} />
              <h2 className="text-lg font-semibold text-slate-800">Status do Ciclo</h2>
            </div>
            <div className="bg-slate-50 rounded-xl p-6 text-center border-2 border-dashed border-slate-200">
              <div className="text-5xl font-black text-indigo-600 mb-1">{totalCycleHours.toFixed(1)}h</div>
              <p className="text-slate-500 font-medium text-sm">Tempo Total da Volta</p>
              
              {allPossibleBlocks.length > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mb-1">
                    <span>Progresso Real</span>
                    <span>{progressPercentage}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="h-full bg-indigo-600 transition-all duration-500 ease-out" 
                      style={{ width: `${progressPercentage}%` }} 
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2 font-medium">
                    {completedCount} de {allPossibleBlocks.length} sessões concluídas
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Calculator className="text-indigo-600" size={24} />
                <h2 className="text-lg font-semibold text-slate-800">Disciplinas</h2>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowImport(!showImport)}
                  className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                >
                  <ListPlus size={20} />
                </button>
                <button 
                  onClick={addSubject}
                  className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            {/* Modal de Importação Geral */}
            {showImport && (
              <div className="mb-6 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Colar Lista de Matérias</h3>
                  <button onClick={() => setShowImport(false)} className="text-emerald-400 hover:text-emerald-600">
                    <X size={16} />
                  </button>
                </div>
                <textarea 
                  className="w-full h-32 p-3 text-sm bg-white border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                  placeholder="Matéria 1&#10;Matéria 2..."
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                />
                <button 
                  onClick={handlePromptImport}
                  className="w-full mt-3 bg-emerald-600 text-white py-2.5 rounded-lg text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-700 shadow-lg shadow-emerald-100"
                >
                  <Check size={14} /> Processar
                </button>
              </div>
            )}
            
            {/* Modal de Tópicos por Disciplina */}
            {topicModalSubjectId && (
              <div className="mb-6 p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl animate-in fade-in zoom-in duration-200 relative z-20">
                <div className="flex justify-between items-center mb-3">
                   <div className="flex items-center gap-2">
                      <FileText size={16} className="text-indigo-600" />
                      <h3 className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">
                        Tópicos: {subjects.find(s => s.id === topicModalSubjectId)?.name}
                      </h3>
                   </div>
                   <button onClick={() => setTopicModalSubjectId(null)} className="text-indigo-400 hover:text-indigo-600">
                     <X size={16} />
                   </button>
                </div>
                <div className="bg-white/50 p-2 rounded-lg border border-indigo-100/50 mb-2">
                  <p className="text-[10px] text-indigo-500 font-medium">Cada linha corresponderá a um bloco. O peso será ajustado automaticamente.</p>
                </div>
                <textarea 
                  className="w-full h-40 p-3 text-sm bg-white border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                  placeholder="Tópico 1 (Ex: Crase)&#10;Tópico 2 (Ex: Regência)..."
                  value={topicText}
                  onChange={(e) => setTopicText(e.target.value)}
                />
                <button 
                  onClick={saveTopics}
                  className="w-full mt-3 bg-indigo-600 text-white py-2.5 rounded-lg text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-100"
                >
                  <Save size={14} /> Salvar Tópicos
                </button>
              </div>
            )}

            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {subjects.map((subject, index) => (
                <div key={subject.id} className="group relative flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-transparent hover:border-slate-200 hover:bg-white transition-all">
                  <div className="flex flex-col gap-0.5">
                    <button 
                      onClick={() => moveSubject(index, -1)} 
                      disabled={index === 0}
                      className="text-slate-300 hover:text-indigo-600 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronUp size={16} />
                    </button>
                    <button 
                      onClick={() => moveSubject(index, 1)} 
                      disabled={index === subjects.length - 1}
                      className="text-slate-300 hover:text-indigo-600 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>
                  
                  <div className="w-1.5 h-12 rounded-full" style={{ backgroundColor: subject.color }} />
                  
                  <div className="flex-1 space-y-1">
                    <input 
                      type="text" 
                      value={subject.name}
                      onChange={(e) => updateSubject(subject.id, { name: e.target.value })}
                      className="w-full bg-transparent border-none text-slate-800 font-bold focus:ring-0 p-0 text-sm"
                      placeholder="Nome da disciplina"
                    />
                    <div className="flex items-center justify-between">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Peso: {subject.weight} sessões</span>
                       <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded">{(subject.weight * workDuration)} min</span>
                    </div>
                    <input 
                      type="range" min="1" max="20" step="1"
                      value={subject.weight}
                      onChange={(e) => updateSubject(subject.id, { weight: parseInt(e.target.value) })}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                  
                  <button 
                    onClick={() => openTopicModal(subject)}
                    className={`p-2 rounded-lg transition-all ${subject.topics && subject.topics.length > 0 ? 'text-indigo-600 bg-indigo-50' : 'text-slate-300 hover:text-indigo-600 hover:bg-slate-100'}`}
                    title="Configurar Tópicos dos Blocos"
                  >
                    <AlignLeft size={16} />
                  </button>
                  
                  <button onClick={() => removeSubject(subject.id)} className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Histórico de Sessões */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 overflow-hidden">
             <div className="flex items-center gap-2 mb-4">
                <History className="text-indigo-600" size={20} />
                <h2 className="text-lg font-semibold text-slate-800">Log de Atividade</h2>
                {studyLogs.length > 0 && (
                  <button onClick={() => setStudyLogs([])} className="ml-auto text-[10px] font-bold text-slate-400 hover:text-red-500 uppercase tracking-widest">Limpar</button>
                )}
             </div>
             <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                {studyLogs.length === 0 ? (
                  <p className="text-center py-8 text-slate-400 text-xs italic">Nenhum registro hoje. Comece a focar!</p>
                ) : (
                  studyLogs.map(log => (
                    <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                       <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${log.type === 'work' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'}`}>
                              {log.type === 'work' ? <TrendingUp size={14} /> : <Coffee size={14} />}
                          </div>
                          <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-slate-800 truncate">{log.subjectName}</p>
                              <p className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                          </div>
                          <div className="text-right flex items-center gap-2">
                              <span className={`text-xs font-black ${log.type === 'work' ? 'text-indigo-600' : 'text-emerald-600'}`}>
                                {log.durationMinutes} min
                              </span>
                              <button 
                                onClick={() => startEditLog(log)}
                                className="p-1 text-slate-300 hover:text-indigo-500 transition-colors"
                              >
                                <Edit3 size={12} />
                              </button>
                          </div>
                       </div>
                       
                       {(log.notes || editingLogId === log.id) && (
                         <div className="bg-white/50 p-2 rounded-lg border border-slate-100 relative group/note">
                            {editingLogId === log.id ? (
                               <div className="flex flex-col gap-2">
                                  <textarea 
                                    autoFocus
                                    className="w-full bg-white border border-indigo-100 rounded p-2 text-xs text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 min-h-[60px]"
                                    value={tempNoteText}
                                    onChange={(e) => setTempNoteText(e.target.value)}
                                  />
                                  <div className="flex justify-end gap-2">
                                     <button onClick={() => setEditingLogId(null)} className="text-[10px] font-bold text-slate-400 uppercase">Cancelar</button>
                                     <button onClick={saveLogEdit} className="bg-indigo-600 text-white px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1"><Save size={10}/> Salvar</button>
                                  </div>
                               </div>
                            ) : (
                               <p className="text-[10px] text-slate-500 leading-relaxed">
                                  <span className="font-bold text-indigo-400 mr-1 uppercase">Nota:</span>
                                  {log.notes}
                               </p>
                            )}
                         </div>
                       )}
                    </div>
                  ))
                )}
             </div>
          </section>
        </div>

        {/* Right Column: Visualization & Blocks */}
        <div className="lg:col-span-7 space-y-6">
          
          <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-lg font-bold text-slate-800 mb-8 flex items-center gap-2">Carga Horária do Ciclo</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={calculatedData} cx="50%" cy="50%" innerRadius={75} outerRadius={105} paddingAngle={5} dataKey="hours">
                      {calculatedData.map((entry, index) => <Cell key={index} fill={entry.color} strokeWidth={0} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {calculatedData.map((item) => (
                  <div key={item.subjectId} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-sm font-bold text-slate-700 truncate">{item.name}</span>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-black text-slate-900">{(item.hours * 60).toFixed(0)} min</p>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{item.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
              <div className="flex items-center gap-2">
                <Layers className="text-indigo-600" size={18} />
                <h3 className="font-bold text-slate-800">Cadeia de Blocos</h3>
              </div>
              <div className="flex gap-2">
                 <button onClick={resetCycle} className="flex items-center gap-1.5 text-[10px] font-black text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-full transition-all uppercase tracking-widest border border-indigo-100">
                  <RotateCcw size={12} /> Reiniciar
                </button>
              </div>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {allPossibleBlocks.map((block) => {
                  const isDone = completedBlocks[block.id];
                  const isCurrent = nextStudyBlock?.id === block.id;
                  const isManualFocus = manualFocusId === block.id;

                  return (
                    <div 
                      key={block.id}
                      onClick={() => toggleBlock(block.id)}
                      className={`
                        group relative p-5 rounded-2xl border-l-4 shadow-sm cursor-pointer transition-all duration-300
                        ${isDone ? 'bg-slate-50 border-slate-200 opacity-50 grayscale' : 'bg-white hover:translate-y-[-4px] hover:shadow-xl'}
                        ${isCurrent && !isDone ? 'ring-2 ring-indigo-500 ring-offset-4' : ''}
                      `}
                      style={{ borderLeftColor: isDone ? '#cbd5e1' : block.color }}
                    >
                      {isCurrent && !isDone && (
                        <div className={`absolute -top-3 left-1/2 -translate-x-1/2 ${isManualFocus ? 'bg-amber-500' : 'bg-indigo-600'} text-white px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1`}>
                          {isManualFocus && <Target size={8} />}
                          Próximo
                        </div>
                      )}
                      
                      {!isDone && !isCurrent && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setManualFocusId(block.id);
                          }}
                          className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-indigo-600 bg-white/50 hover:bg-white rounded-full transition-all"
                          title="Definir como foco atual"
                        >
                          <Target size={16} />
                        </button>
                      )}

                      <div className="flex justify-between items-start mb-2">
                         <span className="text-[10px] font-black text-slate-400 uppercase">Bloco {block.step}</span>
                         {isDone ? <CheckCircle2 className="text-emerald-500" size={18} /> : <Circle className="text-slate-200 group-hover:text-indigo-200" size={18} />}
                      </div>
                      
                      <h4 className={`text-sm font-bold truncate ${isDone ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {block.name}
                      </h4>
                      {/* Exibir Tópico Específico se houver */}
                      {block.topic && (
                         <p className={`text-xs mt-0.5 font-semibold truncate ${isDone ? 'text-slate-300 line-through' : 'text-indigo-700'}`}>
                           {block.topic}
                         </p>
                      )}

                      <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-indigo-500">
                        <Timer size={12} /> {workDuration} min de Foco
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <button 
            onClick={handleGetInsights}
            disabled={isGenerating || subjects.length === 0}
            className="w-full bg-slate-900 text-white p-4 rounded-3xl flex items-center justify-center gap-3 font-bold uppercase tracking-widest text-xs shadow-xl hover:bg-black transition-all disabled:opacity-50"
          >
            {isGenerating ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> : <BrainCircuit size={18} />}
            Estratégia de Ciclo (IA)
          </button>

          {insights && (
            <div className="bg-white border border-indigo-100 rounded-3xl p-8 shadow-xl shadow-indigo-50/50 animate-in slide-in-from-bottom duration-500">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-amber-50 p-2 rounded-xl">
                  <Sparkles className="text-amber-500 animate-pulse" size={24} />
                </div>
                <h3 className="font-black text-sm uppercase tracking-widest text-indigo-900">{insights.title}</h3>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-6 italic">"{insights.advice}"</p>
              <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                 <span className="text-[10px] font-black text-indigo-400 uppercase block mb-1 tracking-tighter">Sugestão de Foco</span>
                 <p className="text-indigo-900 font-bold text-lg">{insights.prioritySubject}</p>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default App;
