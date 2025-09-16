import React, { useState, useEffect } from 'react';
import { BusinessModel } from '../types';

interface BusinessModelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: BusinessModel) => void;
  initialData?: BusinessModel;
}

const formFields: { key: keyof BusinessModel; label: string }[] = [
  { key: 'purpose', label: '설립 목적' },
  { key: 'mainServices', label: '주요 서비스' },
  { key: 'vision', label: '비전 (문구)' },
  { key: 'mission', label: '미션' },
  { key: 'coreValues', label: '핵심 가치' },
  { key: 'shortTermGoal', label: '목표 (단기, 1년)' },
  { key: 'midTermGoal', label: '목표 (중장기, 3-5년)' },
  { key: 'longTermGoal', label: '목표 (장기, 6년 이후)' },
  { key: 'detailedPlan', label: '세부 계획' },
  { key: 'actionPlan', label: '실천 계획' },
  { key: 'mainCampaign', label: '주요 캠페인/특색' },
  { key: 'detailedContent', label: '세부 내용' },
];

const emptyBusinessModel: BusinessModel = {
  purpose: '', mainServices: '', vision: '', mission: '', coreValues: '',
  shortTermGoal: '', midTermGoal: '', longTermGoal: '', detailedPlan: '',
  actionPlan: '', mainCampaign: '', detailedContent: '',
};

const BusinessModelModal: React.FC<BusinessModelModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<BusinessModel>(initialData || emptyBusinessModel);

  useEffect(() => {
    setFormData(initialData || emptyBusinessModel);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="businessModelModalTitle"
    >
      <div 
        className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-6 border-b border-gray-200">
          <h2 id="businessModelModalTitle" className="text-2xl font-bold text-gray-800">비즈니스 모델 소개</h2>
        </header>
        <main className="p-6 overflow-y-auto">
          <form className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            {formFields.map(({ key, label }) => (
              <div key={key}>
                <label htmlFor={key} className="block text-sm font-medium text-gray-700 mb-1">
                  {label}
                </label>
                <textarea
                  id={key}
                  name={key}
                  value={formData[key]}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-sm"
                />
              </div>
            ))}
          </form>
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

export default BusinessModelModal;
