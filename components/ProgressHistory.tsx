import React from 'react';
import { HistoryEntry } from '../types';
import { CENTERS_DATA } from '../constants';

interface ProgressHistoryProps {
  history: HistoryEntry[];
}

const formatDateRange = (startDateString: string): string => {
  try {
    const startDate = new Date(startDateString);
    // Adjust for timezone offset to prevent day-before errors
    startDate.setMinutes(startDate.getMinutes() + startDate.getTimezoneOffset());
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    const format = (date: Date) => `${date.getMonth() + 1}월 ${date.getDate()}일`;
    
    return `${format(startDate)} ~ ${format(endDate)} 주간`;
  } catch (e) {
    return "날짜 정보 로딩 실패";
  }
};

const ProgressHistory: React.FC<ProgressHistoryProps> = ({ history }) => {
  return (
    <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 mt-12">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">과거 활동 기록</h2>
      {history.length === 0 ? (
        <p className="text-gray-500 text-center py-4">아직 저장된 주간 활동 기록이 없습니다.</p>
      ) : (
        <div className="space-y-4">
          {history.map((entry, index) => (
            <details key={entry.weekOf} className="bg-slate-50 p-4 rounded-lg group" open={index === 0}>
              <summary className="font-semibold text-lg cursor-pointer text-gray-700 list-none flex justify-between items-center">
                {formatDateRange(entry.weekOf)}
                <svg className="w-5 h-5 transition-transform duration-300 group-open:rotate-180" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </summary>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <ul className="space-y-3">
                  {CENTERS_DATA.filter(center => entry.progress[center.id] && (entry.progress[center.id].blog > 0 || entry.progress[center.id].threads > 0))
                    .map(center => {
                      const centerProgress = entry.progress[center.id];
                      return (
                        <li key={center.id} className="flex justify-between items-center text-sm flex-wrap">
                          <span className="font-medium text-gray-800 mr-2">{center.name}</span>
                          <div className="flex space-x-4 text-gray-600">
                            <span>블로그: {centerProgress.blog}</span>
                            {center.threadsUrl && <span>Threads: {centerProgress.threads}</span>}
                          </div>
                        </li>
                      );
                  })}
                </ul>
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProgressHistory;
