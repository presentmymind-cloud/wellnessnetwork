import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CENTERS_DATA } from './constants';
import { WeeklyProgress, HistoryEntry, BusinessModel, MarketingChecklist } from './types';
import CenterCard from './components/CenterCard';
import AiHelper from './components/AiHelper';
import ProgressHistory from './components/ProgressHistory';
import { DownloadIcon, UploadIcon } from './components/icons';

const getStartOfWeek = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? 0 : 0); // Sunday is 0
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getWeekTitle = (startDate: Date): string => {
  const month = startDate.getMonth() + 1;
  const weekOfMonth = Math.ceil(startDate.getDate() / 7);
  return `${month}월 ${weekOfMonth}째주 활동 체크`;
};

const App: React.FC = () => {
  const [progress, setProgress] = useState<WeeklyProgress>({});
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [businessModels, setBusinessModels] = useState<{ [key: number]: BusinessModel }>({});
  const [marketingChecklists, setMarketingChecklists] = useState<{ [key: number]: MarketingChecklist }>({});
  const [weekTitle, setWeekTitle] = useState('');
  const [myCenterId, setMyCenterId] = useState<number | null>(null);

  useEffect(() => {
    const today = new Date();
    const currentWeekStart = getStartOfWeek(today);
    const currentWeekStartString = currentWeekStart.toISOString().split('T')[0];

    setWeekTitle(getWeekTitle(currentWeekStart));
    
    const savedMyCenterId = localStorage.getItem('myCenterId');
    if (savedMyCenterId) {
        setMyCenterId(JSON.parse(savedMyCenterId));
    }

    const savedBusinessModelsString = localStorage.getItem('businessModels');
    if (savedBusinessModelsString) {
      setBusinessModels(JSON.parse(savedBusinessModelsString));
    }

    const savedChecklistsString = localStorage.getItem('marketingChecklists');
    if (savedChecklistsString) {
      setMarketingChecklists(JSON.parse(savedChecklistsString));
    }

    const savedProgressString = localStorage.getItem('weeklyProgress');
    const savedHistoryString = localStorage.getItem('progressHistory');
    const lastCheckDateString = localStorage.getItem('lastCheckWeekStart');
    
    const savedProgress = savedProgressString ? JSON.parse(savedProgressString) : {};
    const savedHistory: HistoryEntry[] = savedHistoryString ? JSON.parse(savedHistoryString) : [];

    if (lastCheckDateString && lastCheckDateString !== currentWeekStartString) {
      if (Object.keys(savedProgress).length > 0) {
        const newHistoryEntry: HistoryEntry = {
          weekOf: lastCheckDateString,
          progress: savedProgress,
        };
        const updatedHistory = [newHistoryEntry, ...savedHistory];
        setHistory(updatedHistory);
        localStorage.setItem('progressHistory', JSON.stringify(updatedHistory));
      } else {
        setHistory(savedHistory);
      }
      
      setProgress({});
      localStorage.removeItem('weeklyProgress');
    } else {
      setProgress(savedProgress);
      setHistory(savedHistory);
    }

    localStorage.setItem('lastCheckWeekStart', currentWeekStartString);
  }, []);

  useEffect(() => {
    if (Object.keys(progress).length > 0) {
      localStorage.setItem('weeklyProgress', JSON.stringify(progress));
    } else {
      localStorage.removeItem('weeklyProgress');
    }
  }, [progress]);

  useEffect(() => {
    if (Object.keys(businessModels).length > 0) {
      localStorage.setItem('businessModels', JSON.stringify(businessModels));
    }
  }, [businessModels]);

  useEffect(() => {
    if (Object.keys(marketingChecklists).length > 0) {
      localStorage.setItem('marketingChecklists', JSON.stringify(marketingChecklists));
    }
  }, [marketingChecklists]);
  
  const handleProgressChange = useCallback((centerId: number, task: 'blog' | 'threads', count: number) => {
    setProgress(prev => {
      const newCount = Math.max(0, Math.min(5, count));
      const newProgress = {
        ...prev,
        [centerId]: {
          ...(prev[centerId] || { blog: 0, threads: 0 }),
          [task]: newCount,
        }
      };
      return newProgress;
    });
  }, []);

  const handleSaveBusinessModel = useCallback((centerId: number, data: BusinessModel) => {
    setBusinessModels(prev => ({
      ...prev,
      [centerId]: data,
    }));
  }, []);

  const handleSaveMarketingChecklist = useCallback((centerId: number, data: MarketingChecklist) => {
    setMarketingChecklists(prev => ({
      ...prev,
      [centerId]: data,
    }));
  }, []);

  const handleSetMyCenter = useCallback((centerId: number) => {
    setMyCenterId(prevId => {
        const newId = prevId === centerId ? null : centerId;
        if (newId) {
            localStorage.setItem('myCenterId', JSON.stringify(newId));
        } else {
            localStorage.removeItem('myCenterId');
        }
        return newId;
    });
  }, []);

  const handleExportData = useCallback(() => {
    const dataToExport = {
      myCenterId: JSON.parse(localStorage.getItem('myCenterId') || 'null'),
      businessModels: JSON.parse(localStorage.getItem('businessModels') || '{}'),
      marketingChecklists: JSON.parse(localStorage.getItem('marketingChecklists') || '{}'),
      weeklyProgress: JSON.parse(localStorage.getItem('weeklyProgress') || '{}'),
      progressHistory: JSON.parse(localStorage.getItem('progressHistory') || '[]'),
    };

    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const today = new Date().toISOString().slice(0, 10);
    link.download = `wellness-network-backup-${today}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const handleImportData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error("파일을 읽을 수 없습니다.");
        
        const importedData = JSON.parse(text);

        const requiredKeys = ['myCenterId', 'businessModels', 'marketingChecklists', 'weeklyProgress', 'progressHistory'];
        const hasAllKeys = requiredKeys.every(key => key in importedData);
        if (!hasAllKeys) {
          throw new Error("유효하지 않은 데이터 파일 형식입니다.");
        }

        localStorage.setItem('myCenterId', JSON.stringify(importedData.myCenterId || null));
        localStorage.setItem('businessModels', JSON.stringify(importedData.businessModels || {}));
        localStorage.setItem('marketingChecklists', JSON.stringify(importedData.marketingChecklists || {}));
        localStorage.setItem('weeklyProgress', JSON.stringify(importedData.weeklyProgress || {}));
        localStorage.setItem('progressHistory', JSON.stringify(importedData.progressHistory || []));

        alert("데이터를 성공적으로 불러왔습니다. 페이지를 새로고침합니다.");
        window.location.reload();
      } catch (error) {
        console.error("데이터 불러오기 실패:", error);
        alert(`데이터를 불러오는 데 실패했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Same file can be selected again
  }, []);

  const getInitialProgress = (centerId: number) => {
    return progress[centerId] || { blog: 0, threads: 0 };
  };

  const sortedCenters = useMemo(() => {
    if (!myCenterId) return CENTERS_DATA;
    
    return [...CENTERS_DATA].sort((a, b) => {
        if (a.id === myCenterId) return -1;
        if (b.id === myCenterId) return 1;
        return a.id - b.id;
    });
  }, [myCenterId]);

  return (
    <div className="bg-slate-50 min-h-screen text-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-teal-700 tracking-tight">
                Wellness Network
            </h1>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                마케팅 자조 모임 주간 활동을 공유.
            </p>
            <div className="mt-8 flex justify-center items-center gap-x-4">
                <button
                    onClick={handleExportData}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md shadow-sm hover:bg-gray-50 transition-colors"
                >
                    <DownloadIcon className="w-5 h-5"/>
                    <span>데이터 내보내기</span>
                </button>
                <button
                    onClick={() => document.getElementById('import-data-input')?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md shadow-sm hover:bg-gray-50 transition-colors"
                >
                    <UploadIcon className="w-5 h-5"/>
                    <span>데이터 불러오기</span>
                </button>
                <input 
                    type="file" 
                    id="import-data-input" 
                    accept=".json" 
                    className="hidden" 
                    onChange={handleImportData}
                />
            </div>
        </header>

        <main>
            <AiHelper />
            <div className="flex justify-between items-center mb-6 mt-12">
                <h2 className="text-2xl font-bold text-gray-800">{weekTitle}</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {sortedCenters.map(center => (
                    <CenterCard 
                        key={center.id}
                        center={center}
                        progress={getInitialProgress(center.id)}
                        onProgressChange={handleProgressChange}
                        businessModel={businessModels[center.id]}
                        onSaveBusinessModel={handleSaveBusinessModel}
                        marketingChecklist={marketingChecklists[center.id]}
                        onSaveMarketingChecklist={handleSaveMarketingChecklist}
                        isMyCenter={center.id === myCenterId}
                        onSetMyCenter={handleSetMyCenter}
                    />
                ))}
            </div>
            <ProgressHistory history={history} />
        </main>
        <footer className="text-center mt-16 py-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
                함께 성장하는 웰니스 마케터 커뮤니티
            </p>
        </footer>
      </div>
    </div>
  );
};

export default App;