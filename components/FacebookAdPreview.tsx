import React from 'react';
import { Button } from './Button';

interface AdData {
  primaryText: string;
  headline: string;
  description: string;
  cta: string;
}

export const FacebookAdPreview: React.FC<{ data: AdData }> = ({ data }) => {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    // Optional: Show a toast or feedback
  };

  return (
    <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm font-sans">
      {/* Header */}
      <div className="p-3 flex items-center gap-3">
        <div className="w-10 h-10 bg-slate-200 rounded-full flex-shrink-0"></div>
        <div className="flex-1">
          <h4 className="font-bold text-sm text-slate-900 leading-tight">Your Page Name</h4>
          <p className="text-xs text-slate-500">Sponsored • <span className="text-slate-400">🌍</span></p>
        </div>
        <button className="text-slate-400">•••</button>
      </div>

      {/* Primary Text */}
      <div className="px-3 pb-3 text-[15px] text-slate-900 whitespace-pre-wrap leading-relaxed">
        {data.primaryText || "Primary text will appear here..."}
      </div>
      
      {/* Copy Button for Primary Text */}
      <div className="px-3 pb-2 flex justify-end">
         <button 
           onClick={() => handleCopy(data.primaryText)}
           className="text-xs flex items-center gap-1 text-blue-600 font-medium hover:bg-blue-50 px-2 py-1 rounded"
         >
           📋 Copy Text
         </button>
      </div>

      {/* Media Placeholder */}
      <div className="bg-slate-100 h-64 flex items-center justify-center text-slate-400 border-y border-slate-100">
        [Ad Image/Video]
      </div>

      {/* CTA Bar */}
      <div className="p-3 bg-slate-50 flex justify-between items-center gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-500 uppercase truncate">{data.description || "website.com"}</p>
          <h3 className="font-bold text-base text-slate-900 truncate leading-tight mt-0.5">
            {data.headline || "Headline goes here"}
          </h3>
        </div>
        <div className="flex flex-col items-end gap-1">
           <button className="px-4 py-2 bg-slate-200 text-slate-800 text-sm font-semibold rounded hover:bg-slate-300 transition-colors whitespace-nowrap">
             {data.cta || "Shop Now"}
           </button>
        </div>
      </div>
      
       {/* Copy Buttons for Headline/CTA */}
       <div className="px-3 py-2 bg-white border-t border-slate-100 flex justify-between">
         <button 
           onClick={() => handleCopy(data.headline)}
           className="text-xs text-slate-500 hover:text-blue-600"
         >
           📋 Copy Headline
         </button>
         <button 
           onClick={() => handleCopy(data.cta)}
           className="text-xs text-slate-500 hover:text-blue-600"
         >
           📋 Copy CTA
         </button>
      </div>

      {/* Social Proof */}
      <div className="p-3 border-t border-slate-100 flex items-center justify-between text-slate-500 text-sm">
        <div className="flex items-center gap-1">
          <span>👍 ❤️ 😮</span>
          <span>254</span>
        </div>
        <div className="flex gap-3">
          <span>42 Comments</span>
          <span>12 Shares</span>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="p-2 border-t border-slate-100 grid grid-cols-3 text-center text-slate-500 font-medium text-sm">
        <div className="py-1 hover:bg-slate-50 rounded cursor-pointer">Like</div>
        <div className="py-1 hover:bg-slate-50 rounded cursor-pointer">Comment</div>
        <div className="py-1 hover:bg-slate-50 rounded cursor-pointer">Share</div>
      </div>
    </div>
  );
};