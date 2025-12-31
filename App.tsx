import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import { BACKGROUND_OPTIONS, ASPECT_RATIOS, LIGHTING_OPTIONS, POSE_OPTIONS } from './constants';
import { AspectRatio, LightingType, LookbookItem, LookbookMode } from './types';
import { generateVirtualTryOn, removeBackground, generateLookbook, IsolationType, generateVideoPrompts } from './services/geminiService';

type Tab = 'try-on' | 'remove-bg' | 'lookbook' | 'write-prompt';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('try-on');

  // --- Try On State ---
  const [modelImage, setModelImage] = useState<File | null>(null);
  const [garmentImage, setGarmentImage] = useState<File | null>(null);
  const [customBgImage, setCustomBgImage] = useState<File | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.RATIO_9_16);
  const [lighting, setLighting] = useState<LightingType>(LightingType.NATURAL);
  const [selectedBgId, setSelectedBgId] = useState<string>(BACKGROUND_OPTIONS[1].id);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [selectedPoseId, setSelectedPoseId] = useState<string>(POSE_OPTIONS[0].id);
  const [customPoseDesc, setCustomPoseDesc] = useState<string>('');

  // --- Remove BG State ---
  const [bgRemoveImage, setBgRemoveImage] = useState<File | null>(null);
  const [isolationType, setIsolationType] = useState<IsolationType>('subject');
  const [isolateDescription, setIsolateDescription] = useState<string>('');
  const [bgRemoveCustomPrompt, setBgRemoveCustomPrompt] = useState<string>('sàn gỗ cao cấp có ánh sáng tự nhiên chiếu vào');

  // --- Lookbook State ---
  const [lbTop, setLbTop] = useState<File | null>(null);
  const [lbTopDesc, setLbTopDesc] = useState<string>('');
  const [lbBottom, setLbBottom] = useState<File | null>(null);
  const [lbBottomDesc, setLbBottomDesc] = useState<string>('');
  const [lbFull, setLbFull] = useState<File | null>(null);
  const [lbFullDesc, setLbFullDesc] = useState<string>('');
  const [lbShoes, setLbShoes] = useState<File | null>(null);
  const [lbShoesDesc, setLbShoesDesc] = useState<string>('');
  const [lbBag, setLbBag] = useState<File | null>(null);
  const [lbBagDesc, setLbBagDesc] = useState<string>('');
  const [lbAcc, setLbAcc] = useState<File | null>(null);
  const [lbAccDesc, setLbAccDesc] = useState<string>('');
  const [lbLogo, setLbLogo] = useState<File | null>(null);
  const [lbLogoDesc, setLbLogoDesc] = useState<string>(''); 
  const [lbAspectRatio, setLbAspectRatio] = useState<AspectRatio>(AspectRatio.RATIO_9_16);
  const [lbMode, setLbMode] = useState<LookbookMode>('flatlay');
  const [lbCustomPrompt, setLbCustomPrompt] = useState<string>('');
  const [lbModelImage, setLbModelImage] = useState<File | null>(null);

  // --- Write Prompt State ---
  const [wpImage, setWpImage] = useState<File | null>(null);
  const [wpModel, setWpModel] = useState<'Veo3' | 'Sora2'>('Veo3');
  const [wpCount, setWpCount] = useState<number>(5);
  const [wpResults, setWpResults] = useState<string[]>([]);

  // --- Shared State ---
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Handlers
  const handleGenerateTryOn = async () => {
    if (!modelImage || !garmentImage) {
      setError("Vui lòng tải lên cả ảnh người mẫu và trang phục.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setGeneratedImage(null);
    try {
      const selectedBgOption = BACKGROUND_OPTIONS.find(bg => bg.id === selectedBgId);
      const bgPrompt = selectedBgOption ? selectedBgOption.promptValue : '';
      const selectedPoseOption = POSE_OPTIONS.find(p => p.id === selectedPoseId);
      const basePose = selectedPoseOption ? selectedPoseOption.value : '';
      const finalPose = `${basePose} ${customPoseDesc ? `, ${customPoseDesc}` : ''}`;
      const result = await generateVirtualTryOn({
        modelImage, garmentImage, customBackgroundImage: customBgImage, aspectRatio, lighting, background: bgPrompt, customPrompt, pose: finalPose,
      });
      setGeneratedImage(result);
    } catch (err: any) { setError(err.message || "Đã có lỗi xảy ra khi tạo ảnh."); } finally { setIsGenerating(false); }
  };

  const handleRemoveBackground = async () => {
    if (!bgRemoveImage) { setError("Vui lòng tải lên ảnh cần tách nền."); return; }
    setError(null);
    setIsGenerating(true);
    setGeneratedImage(null);
    try {
      const result = await removeBackground(bgRemoveImage, isolationType, isolateDescription, isolationType === 'subject' ? bgRemoveCustomPrompt : '');
      setGeneratedImage(result);
    } catch (err: any) { setError(err.message || "Đã có lỗi xảy ra khi tách nền."); } finally { setIsGenerating(false); }
  };

  const handleGenerateLookbook = async () => {
     if (!lbTop && !lbBottom && !lbFull && !lbShoes && !lbBag && !lbAcc && !lbLogo) {
        setError("Vui lòng tải lên ít nhất một vật phẩm để tạo Lookbook.");
        return;
     }
     setError(null);
     setIsGenerating(true);
     setGeneratedImage(null);
     try {
        const result = await generateLookbook({
           top: { image: lbTop, description: lbTopDesc }, bottom: { image: lbBottom, description: lbBottomDesc }, fullBody: { image: lbFull, description: lbFullDesc }, shoes: { image: lbShoes, description: lbShoesDesc }, bag: { image: lbBag, description: lbBagDesc }, accessory: { image: lbAcc, description: lbAccDesc }, logo: { image: lbLogo, description: lbLogoDesc }, aspectRatio: lbAspectRatio, mode: lbMode, customPrompt: lbCustomPrompt, modelReferenceImage: lbModelImage
        });
        setGeneratedImage(result);
     } catch (err: any) { setError(err.message || "Đã có lỗi xảy ra khi tạo Lookbook."); } finally { setIsGenerating(false); }
  };

  const handleGenerateVideoPrompts = async () => {
    if (!wpImage) {
      setError("Vui lòng tải lên ảnh để viết prompt.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setWpResults([]);
    try {
      const results = await generateVideoPrompts(wpImage, wpModel, wpCount);
      setWpResults(results);
    } catch (err: any) {
      setError(err.message || "Đã có lỗi xảy ra khi viết prompt.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setError(null);
    setGeneratedImage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white p-4 md:p-8">
      <div className="max-w-[1600px] mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-purple-400 mb-2">
            VirtualStyle AI
          </h1>
          <p className="text-gray-400 text-sm">Siêu ứng dụng thử đồ ảo & xử lý ảnh với Google Gemini</p>
        </header>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-8">
          <button onClick={() => handleTabChange('try-on')} className={`px-4 md:px-6 py-2 rounded-full font-bold transition-all text-sm md:text-base ${activeTab === 'try-on' ? 'bg-white text-purple-900' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}>👗 Thử đồ ảo</button>
          <button onClick={() => handleTabChange('remove-bg')} className={`px-4 md:px-6 py-2 rounded-full font-bold transition-all text-sm md:text-base ${activeTab === 'remove-bg' ? 'bg-white text-purple-900' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}>✂️ Tách nền</button>
          <button onClick={() => handleTabChange('lookbook')} className={`px-4 md:px-6 py-2 rounded-full font-bold transition-all text-sm md:text-base ${activeTab === 'lookbook' ? 'bg-white text-purple-900' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}>📚 Tạo Lookbook</button>
          <button onClick={() => handleTabChange('write-prompt')} className={`px-4 md:px-6 py-2 rounded-full font-bold transition-all text-sm md:text-base ${activeTab === 'write-prompt' ? 'bg-white text-purple-900 shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}>✍️ Viết Prompt</button>
        </div>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-4 space-y-5 bg-slate-800/50 p-5 rounded-2xl backdrop-blur-md border border-slate-700 shadow-xl h-fit max-h-[100vh] overflow-y-auto custom-scrollbar">
            
            {activeTab === 'try-on' && (
              <div className="animate-fade-in space-y-5">
                <h2 className="text-lg font-semibold border-b border-gray-700 pb-2 mb-3">Thiết lập Thử đồ</h2>
                <div className="grid grid-cols-3 gap-2">
                  <ImageUploader label="1. Người mẫu" image={modelImage} onImageChange={setModelImage} />
                  <ImageUploader label="2. Trang phục" image={garmentImage} onImageChange={setGarmentImage} />
                  <ImageUploader label="3. Bối cảnh (Mới)" image={customBgImage} onImageChange={setCustomBgImage} />
                </div>
                <div className="space-y-3">
                   <label className="block text-xs font-medium text-gray-300 mb-1">Tạo dáng người mẫu</label>
                   <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {POSE_OPTIONS.map((pose) => (
                        <button key={pose.id} onClick={() => setSelectedPoseId(pose.id)} className={`py-2 px-1 rounded-lg text-xs transition-all border flex flex-col items-center justify-center gap-1 ${selectedPoseId === pose.id ? 'bg-purple-600/30 border-purple-500 text-white font-semibold' : 'bg-slate-700/50 border-transparent text-gray-400 hover:bg-slate-700'}`}>
                          <span className="text-base">{pose.label.split(' ')[0]}</span>
                          <span>{pose.label.split(' ').slice(1).join(' ')}</span>
                        </button>
                      ))}
                   </div>
                   <input type="text" value={customPoseDesc} onChange={(e) => setCustomPoseDesc(e.target.value)} placeholder="Mô tả dáng chi tiết..." className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white text-sm mt-1" />
                </div>
                <div className="space-y-3 border-t border-gray-700 pt-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Tỉ lệ</label>
                    <div className="grid grid-cols-2 gap-2">
                      {ASPECT_RATIOS.map((option) => (
                        <button key={option.value} onClick={() => setAspectRatio(option.value)} className={`py-1.5 px-2 rounded-lg text-xs transition-all ${aspectRatio === option.value ? 'bg-purple-600 text-white font-semibold' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'}`}>{option.label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Ánh sáng</label>
                    <select value={lighting} onChange={(e) => setLighting(e.target.value as LightingType)} className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white text-sm focus:ring-1 focus:ring-purple-500 outline-none">
                      {LIGHTING_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                    </select>
                  </div>
                </div>
                <button onClick={handleGenerateTryOn} disabled={isGenerating || !modelImage || !garmentImage} className={`w-full py-3 rounded-xl text-base font-bold tracking-wide uppercase transition-all ${isGenerating ? 'bg-gray-600' : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:scale-[1.02]'}`}>
                  {isGenerating ? 'Đang xử lý...' : '✨ Tạo Thử Đồ'}
                </button>
              </div>
            )}
            
            {activeTab === 'remove-bg' && (
              <div className="animate-fade-in space-y-4">
                <h2 className="text-lg font-semibold border-b border-gray-700 pb-2 mb-3">Tách Nền Ảnh</h2>
                <ImageUploader label="Ảnh gốc" image={bgRemoveImage} onImageChange={setBgRemoveImage} />
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-gray-300">Chế độ tách</label>
                  <div className="flex flex-col gap-2">
                    <label className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-all ${isolationType === 'subject' ? 'bg-blue-600/20 border-blue-500' : 'bg-slate-700/50 border-slate-600'}`}>
                      <input type="radio" name="isolationType" value="subject" checked={isolationType === 'subject'} onChange={() => setIsolationType('subject')} className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 focus:ring-blue-500" />
                      <span className="text-sm">🧥 Tách trang phục + phụ kiện</span>
                    </label>
                    <label className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-all ${isolationType === 'garment' ? 'bg-blue-600/20 border-blue-500' : 'bg-slate-700/50 border-slate-600'}`}>
                      <input type="radio" name="isolationType" value="garment" checked={isolationType === 'garment'} onChange={() => setIsolationType('garment')} className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 focus:ring-blue-500" />
                      <span className="text-sm">👗 Tách riêng Áo/Quần</span>
                    </label>
                    <label className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-all ${isolationType === 'accessory' ? 'bg-blue-600/20 border-blue-500' : 'bg-slate-700/50 border-slate-600'}`}>
                      <input type="radio" name="isolationType" value="accessory" checked={isolationType === 'accessory'} onChange={() => setIsolationType('accessory')} className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 focus:ring-blue-500" />
                      <span className="text-sm">👜 Tách riêng Phụ kiện</span>
                    </label>
                  </div>
                </div>
                {isolationType === 'subject' && (
                  <div className="animate-fade-in">
                    <label className="block text-xs font-medium text-blue-300 mb-1">Mô tả phông nền mới</label>
                    <textarea value={bgRemoveCustomPrompt} onChange={(e) => setBgRemoveCustomPrompt(e.target.value)} placeholder="Vd: sàn gỗ cao cấp..." rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white text-xs resize-none" />
                  </div>
                )}
                <button onClick={handleRemoveBackground} disabled={isGenerating || !bgRemoveImage} className={`w-full py-3 rounded-xl text-base font-bold tracking-wide uppercase transition-all ${isGenerating ? 'bg-gray-600' : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:scale-[1.02]'}`}>
                  {isGenerating ? 'Đang xử lý...' : '✂️ Tách & Đổi Nền'}
                </button>
              </div>
            )}

            {activeTab === 'lookbook' && (
               <div className="animate-fade-in space-y-4">
                  <h2 className="text-lg font-semibold border-b border-gray-700 pb-2 mb-3">Tạo Lookbook 3D</h2>
                  <div className="grid grid-cols-2 gap-4">
                     <ImageUploader label="Áo" image={lbTop} onImageChange={setLbTop} />
                     <ImageUploader label="Quần" image={lbBottom} onImageChange={setLbBottom} />
                  </div>
                  <button onClick={handleGenerateLookbook} disabled={isGenerating} className={`w-full py-3 rounded-xl text-base font-bold tracking-wide uppercase transition-all ${isGenerating ? 'bg-gray-600' : 'bg-gradient-to-r from-pink-500 to-rose-500 hover:scale-[1.02]'}`}>
                    {isGenerating ? 'Đang thiết kế...' : '🎨 Tạo Lookbook'}
                  </button>
               </div>
            )}

            {activeTab === 'write-prompt' && (
              <div className="animate-fade-in space-y-5">
                <h2 className="text-lg font-semibold border-b border-gray-700 pb-2 mb-3">Thiết lập Viết Prompt</h2>
                <div className="bg-emerald-900/20 border border-emerald-900/50 rounded-lg p-3 text-xs text-emerald-200">
                  <p>📸 Tải lên ảnh trang phục để AI viết prompt video chuyên nghiệp (Veo3: 8s, Sora2: 6s cho Grok).</p>
                </div>
                
                <ImageUploader label="Tải ảnh lên" image={wpImage} onImageChange={setWpImage} />

                <div className="space-y-3">
                  <label className="block text-xs font-medium text-gray-300 mb-1">Chọn nền tảng AI Video</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setWpModel('Veo3')} className={`py-2 px-3 rounded-lg text-sm border transition-all ${wpModel === 'Veo3' ? 'bg-emerald-600/30 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-slate-700/50 border-slate-600 text-gray-400'}`}>Veo3 (8 giây)</button>
                    <button onClick={() => setWpModel('Sora2')} className={`py-2 px-3 rounded-lg text-sm border transition-all ${wpModel === 'Sora2' ? 'bg-emerald-600/30 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-slate-700/50 border-slate-600 text-gray-400'}`}>Sora2 (6 giây/Grok)</button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-medium text-gray-300 mb-1">Số lượng prompt (Mặc định: 5)</label>
                  <div className="flex items-center gap-4 bg-slate-700 rounded-lg p-2 border border-slate-600">
                    <input type="range" min="1" max="10" value={wpCount} onChange={(e) => setWpCount(parseInt(e.target.value))} className="flex-grow accent-emerald-500 cursor-pointer" />
                    <span className="font-bold text-emerald-400 w-8 text-center">{wpCount}</span>
                  </div>
                </div>

                <button onClick={handleGenerateVideoPrompts} disabled={isGenerating || !wpImage} className={`w-full py-3 rounded-xl text-base font-bold tracking-wide uppercase transition-all flex items-center justify-center gap-2 ${isGenerating ? 'bg-gray-600 cursor-not-allowed opacity-70' : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 hover:scale-[1.02] shadow-lg shadow-emerald-900/50'}`}>
                  {isGenerating ? 'Đang viết prompt...' : '✍️ Viết Prompt Video'}
                </button>
              </div>
            )}

            {error && (
              <p className="mt-3 text-red-400 text-xs text-center bg-red-900/20 p-2 rounded border border-red-900/50">{error}</p>
            )}
          </section>

          <section className="lg:col-span-8 flex flex-col items-center justify-center bg-black/40 rounded-2xl border-2 border-dashed border-gray-700 p-4 min-h-[600px] relative overflow-hidden">
             
             {activeTab === 'write-prompt' && wpResults.length > 0 ? (
               <div className="w-full h-full p-4 overflow-y-auto custom-scrollbar animate-fade-in">
                  <h3 className="text-xl font-bold text-emerald-400 mb-6 flex items-center gap-2">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    Danh sách Prompt Video ({wpModel})
                  </h3>
                  <div className="space-y-4">
                    {wpResults.map((prompt, idx) => (
                      <div key={idx} className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl relative group hover:border-emerald-500/50 transition-all">
                        <span className="absolute -top-3 -left-3 w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-sm font-bold shadow-lg">#{idx + 1}</span>
                        <p className="text-gray-200 text-sm leading-relaxed mb-3 mt-2">{prompt}</p>
                        <button 
                          onClick={() => { navigator.clipboard.writeText(prompt); }}
                          className="text-[10px] uppercase font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                          Sao chép prompt
                        </button>
                      </div>
                    ))}
                  </div>
               </div>
             ) : generatedImage ? (
               <div className="relative w-full h-full flex items-center justify-center animate-fade-in">
                 <img src={generatedImage} alt="Result" className="max-h-[85vh] w-auto rounded-lg shadow-2xl border border-gray-800" />
                 <a href={generatedImage} download={`result.png`} className="absolute bottom-6 right-6 bg-white text-black px-4 py-2 rounded-full font-bold shadow-lg hover:bg-gray-200 transition-colors">Tải xuống</a>
               </div>
             ) : (
               <div className="text-center opacity-40">
                 {!isGenerating ? (
                   <>
                     <svg className="w-24 h-24 mx-auto mb-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     <p className="text-xl font-light">Kết quả sẽ hiển thị tại đây</p>
                   </>
                 ) : (
                   <div className="flex flex-col items-center">
                     <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                     <p className="text-purple-300 animate-pulse">AI đang xử lý yêu cầu của bạn...</p>
                   </div>
                 )}
               </div>
             )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default App;