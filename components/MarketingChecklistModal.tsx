import React, { useState, useEffect } from 'react';
import { MarketingChecklist } from '../types';

interface MarketingChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: MarketingChecklist) => void;
  initialData?: MarketingChecklist;
}

const checklistItems = [
  { key: 'websiteBuilding', label: '홈페이지 구축' },
  { key: 'naverPlaceOptimization', label: '네이버 플레이스 등록/최적화' },
  { key: 'keywordManagement', label: '대표 키워드 선정 및 주기적 점검' },
  { key: 'reviewActivation', label: '방문자 리뷰 활성화' },
  { key: 'operationsManual', label: '운영 매뉴얼·상담행정 체계 마련' },
  { key: 'staffingReview', label: '데스크/운영 전담 직원' },
  { key: 'budgetMonitoring', label: '마케팅 예산·성과 모니터링' },
  { key: 'localPromotion', label: '지역 특색 반영 홍보(맘까페 등)' },
  { key: 'aiTools', label: 'AI·챗봇/디지털 도구 활용' },
  { key: 'specializedContent', label: '지역 특색·상담사 전문성 반영 콘텐츠' },
];

const MarketingChecklistModal: React.FC<MarketingChecklistModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [checklist, setChecklist] = useState<MarketingChecklist>(initialData || {});

  useEffect(() => {
    setChecklist(initialData || {});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleCheckboxChange = (key: string) => {
    setChecklist(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    onSave(checklist);
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="checklistModalTitle"
    >
      <div 
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-6 border-b border-gray-200">
          <h2 id="checklistModalTitle" className="text-2xl font-bold text-gray-800">마케팅 홍보 체크리스트</h2>
        </header>
        <main className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {checklistItems.map(({ key, label }) => (
              <div key={key} className="flex items-center">
                <input
                  type="checkbox"
                  id={key}
                  name={key}
                  checked={!!checklist[key]}
                  onChange={() => handleCheckboxChange(key)}
                  className="h-5 w-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                />
                <label htmlFor={key} className="ml-3 text-sm text-gray-700">
                  {label}
                </label>
              </div>
            ))}
          </div>
        </main>
        <footer className="p-6 border-t border-gray-200 flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-teal-600 text-white font-semibold rounded-md hover:bg-teal-700 transition-colors"
          >
            저장
          </button>
        </footer>
      </div>
    </div>
  );
};

export default MarketingChecklistModal;