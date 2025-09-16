import React, { useState } from 'react';
import { Center, BusinessModel, MarketingChecklist } from '../types';
import { BlogIcon, ThreadsIcon, ExternalLinkIcon, BriefcaseIcon, ChecklistIcon, StarIcon } from './icons';
import BusinessModelModal from './BusinessModelModal';
import MarketingChecklistModal from './MarketingChecklistModal';

interface CenterCardProps {
  center: Center;
  progress: { blog: number; threads: number };
  onProgressChange: (centerId: number, task: 'blog' | 'threads', count: number) => void;
  businessModel?: BusinessModel;
  onSaveBusinessModel: (centerId: number, data: BusinessModel) => void;
  marketingChecklist?: MarketingChecklist;
  onSaveMarketingChecklist: (centerId: number, data: MarketingChecklist) => void;
  isMyCenter: boolean;
  onSetMyCenter: (centerId: number) => void;
}

const ProgressTracker: React.FC<{
  label: string;
  count: number;
  onCountChange: (newCount: number) => void;
}> = ({ label, count, onCountChange }) => {
  const MAX_COUNT = 5;

  const handleClick = (index: number) => {
    const targetCount = index + 1;
    if (targetCount === count) {
      onCountChange(count - 1);
    } else {
      onCountChange(targetCount);
    }
  };

  return (
    <div>
      <span className="text-gray-700 font-medium">{`${label} (${count}/${MAX_COUNT})`}</span>
      <div className="flex items-center space-x-2 mt-1.5">
        {Array.from({ length: MAX_COUNT }).map((_, index) => (
          <button
            key={index}
            aria-label={`${label} ${index + 1}개 완료`}
            onClick={() => handleClick(index)}
            className={`w-7 h-7 rounded-full border-2 transition-colors duration-200 ${
              index < count
                ? 'bg-teal-500 border-teal-600'
                : 'bg-gray-200 border-gray-300 hover:border-teal-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const CenterCard: React.FC<CenterCardProps> = ({ 
    center, 
    progress, 
    onProgressChange, 
    businessModel, 
    onSaveBusinessModel,
    marketingChecklist,
    onSaveMarketingChecklist,
    isMyCenter,
    onSetMyCenter
}) => {
    const [isBusinessModalOpen, setIsBusinessModalOpen] = useState(false);
    const [isChecklistModalOpen, setIsChecklistModalOpen] = useState(false);

    const generateBusinessSummary = (model?: BusinessModel): string | null => {
        if (!model) return null;

        let summary = '';
        if (model.purpose && model.mainServices) {
            summary = `'${model.purpose}'을(를) 목적으로 ${model.mainServices} 서비스를 제공합니다. `;
        } else if (model.purpose) {
            summary = `'${model.purpose}'을(를) 목적으로 합니다. `;
        } else if (model.mainServices) {
            summary = `주요 서비스로 ${model.mainServices}을(를) 제공합니다. `;
        }

        if (model.vision && model.mainCampaign) {
            summary += `'${model.vision}' 비전 아래 '${model.mainCampaign}' 캠페인에 집중하고 있습니다.`;
        } else if (model.vision) {
            summary += `'${model.vision}' 비전을 추구합니다.`;
        } else if (model.mainCampaign) {
            summary += `'${model.mainCampaign}' 캠페인에 집중하고 있습니다.`;
        }
        
        const finalSummary = summary.trim();
        return finalSummary.length > 0 ? finalSummary : null;
    };

    const businessSummary = generateBusinessSummary(businessModel);
    const hasBusinessModelData = !!businessSummary;
    const hasMarketingChecklistData = marketingChecklist && Object.values(marketingChecklist).some(value => value === true);

  const LinkButton: React.FC<{ href?: string; icon: React.ReactNode; label: string; onClick?: () => void; isActive?: boolean }> = ({ href, icon, label, onClick, isActive }) => {
    const activeColor = isActive ? 'text-teal-600' : 'text-gray-500';
    const commonClasses = `flex items-center space-x-2 ${activeColor} hover:text-teal-600 transition-colors duration-200`;
    const ariaLabel = href ? `${label} 링크` : `${label} 열기`;
    
    const content = (
        <>
            {icon}
            <span className="hidden sm:inline">{label}</span>
        </>
    );

    if (href) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={commonClasses}
            aria-label={ariaLabel}
          >
            {content}
          </a>
        );
    }
    
    return (
        <button
          onClick={onClick}
          className={commonClasses}
          aria-label={ariaLabel}
        >
          {content}
        </button>
    );
  };
  
  return (
    <>
      <div className={`bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 flex flex-col ${isMyCenter ? 'ring-2 ring-teal-500' : ''}`}>
        <div className="p-6 flex-grow">
          <div className="flex justify-between items-start">
             <div className="flex items-center gap-3">
               <div>
                <div className="uppercase tracking-wide text-xs text-teal-600 font-semibold">{center.location}</div>
                <p className="block mt-1 text-lg leading-tight font-medium text-black">{center.name}</p>
               </div>
                <button
                    onClick={() => onSetMyCenter(center.id)}
                    aria-label={isMyCenter ? "내 센터에서 제거" : "내 센터로 지정"}
                    className={`transition-colors duration-200 ${isMyCenter ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-400'}`}
                >
                    <StarIcon className="w-6 h-6" filled={isMyCenter} />
                </button>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <LinkButton href={center.blogUrl} icon={<BlogIcon className="w-5 h-5" />} label="Blog" />
              <LinkButton href={center.threadsUrl} icon={<ThreadsIcon className="w-5 h-5 text-gray-700" />} label="Threads" />
              <LinkButton onClick={() => setIsBusinessModalOpen(true)} icon={<BriefcaseIcon className="w-5 h-5" />} label="Biz Model" isActive={hasBusinessModelData} />
              <LinkButton onClick={() => setIsChecklistModalOpen(true)} icon={<ChecklistIcon className="w-5 h-5" />} label="Marketing" isActive={hasMarketingChecklistData} />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              <ProgressTracker
                label="블로그 포스팅"
                count={progress.blog}
                onCountChange={(newCount) => onProgressChange(center.id, 'blog', newCount)}
              />
              {center.threadsUrl && (
                <ProgressTracker
                  label="Threads 포스팅"
                  count={progress.threads}
                  onCountChange={(newCount) => onProgressChange(center.id, 'threads', newCount)}
                />
              )}
            </div>
          </div>
          
          {businessSummary && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-600 mb-2">비즈니스 모델 요약</h4>
              <p className="text-xs text-gray-700 leading-relaxed">
                {businessSummary}
              </p>
            </div>
          )}
        </div>
      </div>
      {isBusinessModalOpen && (
        <BusinessModelModal
          isOpen={isBusinessModalOpen}
          onClose={() => setIsBusinessModalOpen(false)}
          initialData={businessModel}
          onSave={(data) => {
            onSaveBusinessModel(center.id, data);
            setIsBusinessModalOpen(false);
          }}
        />
      )}
       {isChecklistModalOpen && (
        <MarketingChecklistModal
            isOpen={isChecklistModalOpen}
            onClose={() => setIsChecklistModalOpen(false)}
            initialData={marketingChecklist}
            onSave={(data) => {
                onSaveMarketingChecklist(center.id, data);
                setIsChecklistModalOpen(false);
            }}
        />
      )}
    </>
  );
};

export default CenterCard;