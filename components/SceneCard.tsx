import React from 'react';
import { Scene } from '../types';
import { CopyButton } from './CopyButton';

interface SceneCardProps {
  scene: Scene;
}

export const SceneCard: React.FC<SceneCardProps> = ({ scene }) => {
  return (
    <div className="relative group">
      {/* Continuity Line */}
      <div className="absolute -top-6 left-12 w-0.5 h-6 bg-slate-800 group-first:hidden"></div>
      
      <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 hover:border-brand-500/30 transition-all duration-300 shadow-xl backdrop-blur-sm">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-brand-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-lg shadow-brand-500/20 ring-4 ring-slate-900">
              {scene.sceneNumber}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white leading-tight">{scene.location}</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Cinematic Flow / التدفق السينمائي</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="bg-slate-900/80 px-2 py-1 rounded text-[9px] text-slate-400 border border-slate-700">🎬 {scene.cameraAngle}</span>
            <span className="bg-slate-900/80 px-2 py-1 rounded text-[9px] text-slate-400 border border-slate-700">💡 {scene.lighting}</span>
          </div>
        </div>

        <div className="space-y-6">
          {/* Action Description */}
          <div className="bg-slate-900/30 p-4 rounded-lg border-r-4 border-brand-500/50">
            <p className="text-sm text-slate-300 leading-relaxed">
              <span className="text-brand-400 font-bold ml-2">ملخص المشهد:</span>
              {scene.actionDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Image Prompt (Static Visual) */}
            <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-700/50 flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                   <h4 className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">Visual Image Prompt</h4>
                </div>
                <CopyButton text={scene.imagePrompt} size="small" />
              </div>
              <p className="text-slate-400 text-[11px] leading-snug font-mono bg-black/10 p-2 rounded flex-1" dir="ltr">
                {scene.imagePrompt}
              </p>
              <p className="text-[9px] text-slate-600 mt-2 italic">للخلفية والشخصيات الثابتة</p>
            </div>

            {/* Animation Prompt (Integrated Video + Speaking Character Info) */}
            <div className="bg-slate-950/60 rounded-xl p-4 border border-blue-500/30 shadow-lg shadow-blue-500/5 flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                   <h4 className="text-[10px] uppercase tracking-wider font-bold text-blue-400">Integrated Animation & Speech</h4>
                </div>
                <CopyButton text={scene.animationPrompt} size="small" />
              </div>
              <p className="text-slate-300 text-[11px] leading-snug font-mono bg-blue-900/10 p-2 rounded border border-blue-500/10 flex-1" dir="ltr">
                {scene.animationPrompt}
              </p>
              <p className="text-[9px] text-blue-400/80 mt-2 font-bold uppercase tracking-tighter">
                يتضمن: حركة الكاميرا + هوية المتحدث + النص المنطوق
              </p>
            </div>
          </div>

          {/* Script Reference */}
          {scene.dialogue.length > 0 && (
            <div className="bg-slate-900/40 rounded-lg overflow-hidden border border-slate-700/30">
              <div className="bg-slate-800/50 px-4 py-2 border-b border-slate-700/30 flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Script Breakdown / تفصيل الحوار</span>
              </div>
              <div className="p-4 space-y-3">
                {scene.dialogue.map((line, idx) => (
                  <div key={idx} className="flex gap-4 items-baseline">
                    <span className="text-brand-500 font-bold text-xs shrink-0 w-24 text-left border-l border-slate-700 pr-2 truncate" title={line.character}>
                      {line.character}
                    </span>
                    <span className="text-slate-200 text-sm italic leading-relaxed">"{line.text}"</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};