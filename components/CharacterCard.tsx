import React from 'react';
import { StoryAsset } from '../types';
import { CopyButton } from './CopyButton';

interface AssetCardProps {
  asset: any; // Using any to accommodate the new 'persona' field
}

export const CharacterCard: React.FC<AssetCardProps> = ({ asset }) => {
  const getBadgeColor = (type: string) => {
    const t = (type || '').toLowerCase();
    if (t.includes('location') || t.includes('مكان')) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    if (t.includes('vehicle') || t.includes('مركبة')) return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    return 'bg-blue-500/20 text-blue-300 border-blue-500/30'; 
  };

  return (
    <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-lg flex flex-col h-full relative group hover:border-brand-500/50 transition-all">
      <div className="absolute top-3 left-3">
         <span className={`px-2 py-1 rounded-md text-[10px] font-bold border uppercase ${getBadgeColor(asset.type)}`}>
            {asset.type || 'شخصية'}
         </span>
      </div>
      
      <div className="p-5 flex-1 pt-10">
        <h3 className="text-lg font-bold text-white mb-1">{asset.name}</h3>
        
        {/* Persona Section */}
        <div className="mb-3">
          <span className="text-[10px] text-brand-400 font-bold uppercase block mb-1">الدور والشخصية (Persona)</span>
          <p className="text-slate-300 text-xs italic leading-relaxed bg-slate-900/40 p-2 rounded border border-slate-700/50">
            {asset.persona || "لا يوجد وصف محدد"}
          </p>
        </div>

        <p className="text-slate-400 text-xs mb-4 line-clamp-3">{asset.description}</p>
        
        <div className="bg-slate-950 rounded-lg p-3 border border-slate-700/50">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">Visual Prompt</span>
            <CopyButton text={asset.imagePrompt} />
          </div>
          <p className="text-[10px] text-slate-400 font-mono leading-tight" dir="ltr">
            {asset.imagePrompt}
          </p>
        </div>
      </div>
    </div>
  );
};