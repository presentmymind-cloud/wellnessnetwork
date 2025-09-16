import React, { useState } from 'react';
import { generateContentIdeas } from '../services/geminiService';

const AiHelper: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [contentType, setContentType] = useState<'Blog' | 'Threads'>('Blog');
  const [tone, setTone] = useState<'친근하게' | '전문적으로' | '공감적으로'>('친근하게');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState('');

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setResult('아이디어를 얻고 싶은 주제나 키워드를 입력해주세요.');
      return;
    }
    setIsLoading(true);
    setResult('');
    try {
      const generatedContent = await generateContentIdeas(topic, contentType, tone);
      setResult(generatedContent);
    } catch (error) {
      setResult('콘텐츠 생성에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
      {/* Row 1: Title and Selectors */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div className="flex items-center">
          <span className="text-3xl mr-4">✨</span>
          <h2 className="text-2xl font-bold text-gray-800">AI 콘텐츠 아이디어 생성</h2>
        </div>
        <div className="flex items-center gap-x-6 gap-y-2 flex-wrap">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">콘텐츠 종류</label>
            <div className="flex space-x-2">
              {(['Blog', 'Threads'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setContentType(type)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    contentType === type
                      ? 'bg-teal-600 text-white shadow'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">톤앤매너</label>
            <div className="flex space-x-2">
              {(['친근하게', '전문적으로', '공감적으로'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    tone === t
                      ? 'bg-teal-600 text-white shadow'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Input and Generate Button */}
      <div className="flex items-center gap-4">
        <input
          type="text"
          id="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="주제 또는 키워드 입력"
          aria-label="주제 또는 키워드"
          className="w-full flex-grow pl-4 pr-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500"
        />
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="bg-teal-600 text-white font-bold py-3 px-6 rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {isLoading ? '생성 중...' : '아이디어 생성'}
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">AI 추천 아이디어</h3>
          <div className="prose prose-sm max-w-none bg-gray-50 p-4 rounded-md whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiHelper;