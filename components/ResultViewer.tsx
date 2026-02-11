import React from 'react';
import { Button } from './Button';
import { Card } from './Card';

interface ResultItem {
  title: string;
  content: string;
}

interface ResultViewerProps {
  result: string;
  title?: string;
}

export const ResultViewer: React.FC<ResultViewerProps> = ({ result, title = "ফলাফল" }) => {
  let parsedData: ResultItem[] = [];
  let isJson = false;

  // Try to parse JSON
  try {
    // Clean up potential markdown code blocks if they exist in the string
    const cleanResult = result.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanResult);
    if (Array.isArray(parsed)) {
      parsedData = parsed;
      isJson = true;
    }
  } catch (e) {
    // Fallback to plain text processing
    isJson = false;
  }

  // Helper to clean text (remove **)
  const cleanText = (text: string) => text.replace(/\*\*/g, '').trim();

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(cleanText(text));
  };

  if (isJson && parsedData.length > 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
        {parsedData.map((item, index) => (
          <div key={index} className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
            <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
              <span className="font-semibold text-slate-700 text-sm">{cleanText(item.title)}</span>
              <button 
                onClick={() => handleCopy(item.content)}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
              >
                📋 কপি
              </button>
            </div>
            <div className="p-4 text-slate-700 whitespace-pre-wrap text-sm leading-relaxed">
              {cleanText(item.content)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Legacy/Plain text view (Fallback)
  return (
    <Card title={title}>
      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 whitespace-pre-wrap text-slate-700">
        {cleanText(result)}
      </div>
      <Button 
        variant="secondary" 
        className="w-full mt-4"
        onClick={() => handleCopy(result)}
      >
        📋 কপি করুন
      </Button>
    </Card>
  );
};