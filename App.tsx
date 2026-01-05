import React, { useState, useRef } from 'react';
import { ART_STYLES, DEFAULT_SCENE_COUNT, LANGUAGES, ASPECT_RATIOS, MAX_SCENE_COUNT } from './constants';
import { StoryRequest, StoryBoardResponse, GeneratorStatus } from './types';
import { generateStoryBoard } from './services/geminiService';
import { SceneCard } from './components/SceneCard';
import { CharacterCard } from './components/CharacterCard';

const App: React.FC = () => {
  const [formData, setFormData] = useState<StoryRequest>({
    concept: '',
    style: ART_STYLES[0],
    sceneCount: DEFAULT_SCENE_COUNT,
    language: 'العربية',
    aspectRatio: '16:9',
    noMusic: false
  });

  const [status, setStatus] = useState<GeneratorStatus>(GeneratorStatus.IDLE);
  const [progressMsg, setProgressMsg] = useState<string>('');
  const [result, setResult] = useState<StoryBoardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' 
        ? (e.target as HTMLInputElement).checked 
        : (name === 'sceneCount' ? Math.min(parseInt(value) || 0, MAX_SCENE_COUNT) : value)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(GeneratorStatus.GENERATING);
    setError(null);
    setResult(null);
    setProgressMsg('بدء المعالجة...');

    try {
      const data = await generateStoryBoard(formData, (msg) => setProgressMsg(msg));
      setResult(data);
      setStatus(GeneratorStatus.SUCCESS);
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء إنشاء لوحة القصة.");
      setStatus(GeneratorStatus.ERROR);
    }
  };

  const handleExport = () => {
    if (!result) return;
    const jsonString = JSON.stringify(result, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `${result.title.replace(/\s+/g, '_')}_Project.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.title && json.scenes) {
            setResult(json as StoryBoardResponse);
            setStatus(GeneratorStatus.SUCCESS);
        } else {
            throw new Error("تنسيق ملف غير صالح");
        }
      } catch (err) {
        alert("خطأ في قراءة الملف. تأكد من أنه ملف مشروع صالح تم تصديره من هذه الأداة.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-['Noto_Sans_Arabic']">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="bg-brand-600/20 p-2 rounded-lg">
                <svg className="w-6 h-6 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                </svg>
             </div>
             <h1 className="text-lg sm:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-400 to-indigo-400 truncate max-w-[150px] sm:max-w-none">
               مهندس أوامر الكرتون
             </h1>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
             <input type="file" accept=".json" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
             <button 
                onClick={handleImportClick} 
                className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-all text-slate-300"
                title="استيراد مشروع سابق"
             >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M16 8l-4-4m0 0l-4 4m4-4v12" />
                </svg>
                <span className="hidden xs:inline">استيراد</span>
             </button>
             {result && (
               <button onClick={handleExport} className="flex items-center gap-2 text-xs bg-brand-600 hover:bg-brand-500 text-white px-3 py-1.5 rounded-lg transition-all font-medium shadow-lg shadow-brand-500/20">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12h.01M12 12l4-4m-4 4l-4-4" />
                  </svg>
                  <span className="hidden xs:inline">تصدير</span>
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Settings Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-brand-500 rounded-full"></span>
                إعدادات الإنتاج
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">فكرة القصة</label>
                  <textarea
                    name="concept"
                    required
                    rows={4}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                    placeholder="اكتب فكرة مختصرة..."
                    value={formData.concept}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">الأسلوب</label>
                    <select name="style" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-brand-500 outline-none" value={formData.style} onChange={handleInputChange}>
                      {ART_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">عدد المشاهد</label>
                    <input type="number" name="sceneCount" min="1" max={MAX_SCENE_COUNT} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs outline-none" value={formData.sceneCount} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">الأبعاد</label>
                    <select name="aspectRatio" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs outline-none" value={formData.aspectRatio} onChange={handleInputChange}>
                      {ASPECT_RATIOS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">اللغة</label>
                    <select name="language" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs outline-none" value={formData.language} onChange={handleInputChange}>
                      {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>

                <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" name="noMusic" checked={formData.noMusic} onChange={handleInputChange} className="w-4 h-4 text-brand-600 bg-slate-900 border-slate-700 rounded" />
                    <span className="text-xs text-slate-400">مؤثرات صوتية فقط (بدون موسيقى)</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={status === GeneratorStatus.GENERATING}
                  className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all ${
                    status === GeneratorStatus.GENERATING
                      ? 'bg-slate-800 cursor-not-allowed'
                      : 'bg-gradient-to-r from-brand-600 to-indigo-600 hover:shadow-brand-500/20'
                  }`}
                >
                  {status === GeneratorStatus.GENERATING ? (
                    <div className="flex flex-col items-center gap-1">
                      <div className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span>جاري الهندسة...</span>
                      </div>
                      <span className="text-[10px] font-normal text-slate-400 animate-pulse">{progressMsg}</span>
                    </div>
                  ) : 'إنشاء خطة العمل'}
                </button>
              </form>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-8">
            {status === GeneratorStatus.IDLE && (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 min-h-[500px] border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/20 p-8">
                <div className="bg-slate-800 p-5 rounded-full mb-4">
                  <svg className="w-12 h-12 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <p className="text-xl font-medium text-slate-300">ابدأ الآن بإدخال فكرة قصتك</p>
                <p className="text-sm mt-2 opacity-60 text-center max-w-md">يمكنك طلب حتى 1000 مشهد، وسنقوم بإنشائها لك تلقائياً بمواصفات دقيقة لكل برامج الفيديو.</p>
                
                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                   <button 
                     onClick={() => document.getElementsByName('concept')[0]?.focus()}
                     className="px-6 py-2.5 bg-brand-600/10 text-brand-400 border border-brand-500/20 rounded-lg hover:bg-brand-600/20 transition-all text-sm font-medium"
                   >
                     بدء مشروع جديد
                   </button>
                   <button 
                     onClick={handleImportClick}
                     className="px-6 py-2.5 bg-slate-800 text-slate-300 border border-slate-700 rounded-lg hover:bg-slate-700 transition-all text-sm font-medium flex items-center gap-2"
                   >
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M4 8l8-8 8 8M12 2v12" />
                     </svg>
                     استيراد مشروع سابق (.json)
                   </button>
                </div>
              </div>
            )}

            {status === GeneratorStatus.ERROR && (
              <div className="bg-red-950/30 border border-red-500/50 text-red-200 p-6 rounded-xl flex items-start gap-3 animate-shake">
                 <svg className="w-6 h-6 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 <div><h3 className="font-bold">حدث خطأ</h3><p className="text-sm mt-1 opacity-80">{error}</p></div>
              </div>
            )}

            {result && (
              <div className="space-y-10 animate-fade-in pb-20">
                <div className="bg-slate-900/50 rounded-2xl p-8 border border-slate-800 relative overflow-hidden backdrop-blur-sm">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-500 via-indigo-500 to-purple-500"></div>
                  <h2 className="text-3xl font-extrabold text-white mb-4 text-center">{result.title}</h2>
                  <p className="text-slate-400 max-w-3xl mx-auto leading-relaxed text-center italic">"{result.summary}"</p>
                  <div className="mt-6 flex justify-center flex-wrap gap-4 text-xs">
                    <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">النمط: {formData.style}</span>
                    <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">عدد المشاهد: {result.scenes.length}</span>
                    <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">الأبعاد: {formData.aspectRatio}</span>
                  </div>
                </div>

                <section>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <span className="w-8 h-8 flex items-center justify-center bg-indigo-500/20 text-indigo-400 rounded-lg">A</span>
                    دليل العناصر (Assets)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.assets.map((asset, idx) => <CharacterCard key={idx} asset={asset} />)}
                  </div>
                </section>

                <section>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <span className="w-8 h-8 flex items-center justify-center bg-pink-500/20 text-pink-400 rounded-lg">S</span>
                    تسلسل المشاهد المخطط لها
                  </h3>
                  <div className="space-y-6">
                    {result.scenes.map((scene) => <SceneCard key={scene.sceneNumber} scene={scene} />)}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;