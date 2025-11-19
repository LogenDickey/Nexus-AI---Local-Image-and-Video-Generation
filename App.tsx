import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Tutorial } from './components/Tutorial';
import { AssetCard } from './components/AssetCard';
import { ImageViewer } from './components/ImageViewer';
import { LocalGuide } from './components/LocalGuide';
import { MediaType, AspectRatio, ModelProvider, GeneratedAsset, TutorialStep, LocalSettings } from './types';
import { generateImage, generateVideo, generateLocal, checkApiKey } from './services/geminiService';
import { Sparkles, Zap, History, Sliders, AlertCircle, Upload, Image as ImageIcon, X, ChevronDown, ChevronUp, Server, BookOpen, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Tutorial Steps Data - Updated with exact DOM IDs
const TUTORIAL_STEPS: TutorialStep[] = [
  {
    target: 'app-sidebar',
    title: 'The Command Center',
    content: 'Navigate between Image Studio, Video Studio, and your Gallery here. Switch tabs to change your workspace.',
    position: 'right'
  },
  {
    target: 'model-select',
    title: 'AI Engine Selector',
    content: 'Default is Gemini Cloud (Fastest). If you have LTX or Stable Diffusion running on your PC, select "Local" here.',
    position: 'bottom'
  },
  {
    target: 'ref-image-upload',
    title: 'Reference Inputs',
    content: 'Crucial for Image-to-Video! Upload a picture here to animate it with Veo, or use it as a structure guide for new images.',
    position: 'bottom'
  },
  {
    target: 'generate-btn',
    title: 'Ignite Generation',
    content: 'Once your prompt is ready, hit this. The button shows a spinner while the model is thinking.',
    position: 'top'
  },
  {
    target: 'nav-settings',
    title: 'Configuration',
    content: 'Go here to set up your Local Model connections (LTX/Flux) and view the setup script.',
    position: 'right'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<MediaType | 'GALLERY' | 'SETTINGS'>(MediaType.IMAGE);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);
  const [viewingAsset, setViewingAsset] = useState<GeneratedAsset | null>(null);
  
  // Settings State
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [provider, setProvider] = useState<ModelProvider>(ModelProvider.GEMINI);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [negativePrompt, setNegativePrompt] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Local Config
  const [localSettings, setLocalSettings] = useState<LocalSettings>({
      endpoint: 'http://127.0.0.1:7860',
      useAuth: false
  });
  const [showLocalGuide, setShowLocalGuide] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [tutorialActive, setTutorialActive] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check for first time user
  useEffect(() => {
    const hasVisited = localStorage.getItem('nexus_visited_v3'); // Bumped version to force new tutorial
    if (!hasVisited) {
      // Small delay to ensure DOM is rendered
      setTimeout(() => setTutorialActive(true), 1000);
      localStorage.setItem('nexus_visited_v3', 'true');
    }
    
    // Load local settings
    const savedLocal = localStorage.getItem('nexus_local_settings');
    if (savedLocal) setLocalSettings(JSON.parse(savedLocal));
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !referenceImage) {
        setError("Please provide a text prompt or a reference image.");
        return;
    }
    
    setError(null);
    setIsGenerating(true);

    try {
      let url = '';
      
      if (provider === ModelProvider.GEMINI) {
          if (activeTab === MediaType.IMAGE) {
            url = await generateImage(prompt, aspectRatio, referenceImage);
          } else {
            // For video, ensure key is selected first
            await checkApiKey();
            url = await generateVideo(prompt, aspectRatio, referenceImage);
          }
      } else {
          // Handle Local Providers (LTX, SD, Flux)
          url = await generateLocal(localSettings.endpoint, prompt, provider, referenceImage);
      }

      const newAsset: GeneratedAsset = {
        id: Date.now().toString(),
        type: activeTab as MediaType,
        url,
        prompt: prompt || "Image Variation",
        timestamp: Date.now(),
        aspectRatio,
        provider
      };

      setAssets(prev => [newAsset, ...prev]);
    } catch (err: any) {
      console.error("Generation Error:", err);
      
      // Handle Specific Veo Race Condition Error
      const errorMessage = err.message || JSON.stringify(err);
      if (errorMessage.includes("Requested entity was not found")) {
        setError("Session expired or invalid API Key for Veo. Refreshing session...");
        // Trigger key selection again
        // @ts-ignore
        if (window.aistudio && window.aistudio.openSelectKey) {
             // @ts-ignore
             await window.aistudio.openSelectKey();
             setError("Session refreshed. Please try clicking Generate again.");
        }
      } else {
        setError(err.message || "An unexpected error occurred.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const renderSettings = () => (
      <div className="h-full overflow-y-auto p-8 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
              <SettingsIconLarge />
              System Configuration
          </h2>

          <div className="space-y-8">
              {/* Local Connection Section */}
              <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
                            <Server size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">Local Model Bridge</h3>
                            <p className="text-slate-400 mt-1 max-w-md">
                                Connect Nexus to your local inference server (e.g., LTX, Automatic1111, ComfyUI).
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowLocalGuide(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-cyan-600 hover:text-white text-slate-300 rounded-lg font-medium transition-all border border-slate-600 hover:border-cyan-500"
                    >
                        <BookOpen size={16} />
                        Setup Guide
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-300">Local API Endpoint</label>
                          <div className="flex gap-2">
                              <input 
                                  type="text" 
                                  value={localSettings.endpoint}
                                  onChange={(e) => setLocalSettings({...localSettings, endpoint: e.target.value})}
                                  placeholder="http://127.0.0.1:7860"
                                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                              />
                              <button className="bg-slate-700 hover:bg-slate-600 text-white px-4 rounded-lg font-medium transition-colors">
                                  Test
                              </button>
                          </div>
                          <p className="text-xs text-slate-500">Ensure your local server accepts POST /generate requests.</p>
                      </div>
                  </div>
              </div>

              {/* Tutorial Reset */}
              <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                      <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                         <RotateCcw size={24} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">App Walkthrough</h3>
                        <p className="text-slate-400 text-sm mt-1">Replay the spotlight tutorial.</p>
                      </div>
                  </div>
                  <button 
                      onClick={() => { 
                          setActiveTab(MediaType.IMAGE); // Go back to main view
                          setTimeout(() => {
                            setTutorialStep(0); 
                            setTutorialActive(true);
                          }, 300);
                      }}
                      className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
                  >
                      Start Tour
                  </button>
              </div>
          </div>
      </div>
  );

  const renderGenerationView = () => (
    <div className="flex flex-col lg:flex-row h-full overflow-hidden">
      {/* Left Control Panel */}
      <div className="w-full lg:w-[450px] bg-slate-900/50 border-r border-slate-800 flex flex-col overflow-y-auto custom-scrollbar p-6 lg:p-8 relative z-10">
        
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            {activeTab === MediaType.IMAGE ? <Sparkles className="text-cyan-400" /> : <Zap className="text-purple-400" />}
            {activeTab === MediaType.IMAGE ? 'Image Studio' : 'Video Studio'}
          </h2>
          <p className="text-slate-400 text-sm">
             Create high-fidelity assets using Gemini or your Local LTX/SD Models.
          </p>
        </div>

        {/* Form */}
        <div className="space-y-6 pb-10">
          {/* Model Selection */}
          <div id="model-select" className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Model Engine</label>
            <div className="relative">
              <select 
                value={provider} 
                onChange={(e) => setProvider(e.target.value as ModelProvider)}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              >
                {Object.values(ModelProvider).map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <Sliders size={16} />
              </div>
            </div>
          </div>

          {/* Prompt Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={activeTab === MediaType.IMAGE 
                ? "A futuristic city with neon lights, cyberpunk style, highly detailed..." 
                : "A cinematic drone shot of a waterfall..."}
              className="w-full h-32 bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-4 resize-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all placeholder-slate-600"
            />
          </div>

          {/* Reference Image Upload */}
          <div id="ref-image-upload" className="space-y-2">
              <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reference Image (Optional)</label>
                  {referenceImage && (
                      <button onClick={() => setReferenceImage(null)} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                          <X size={12} /> Remove
                      </button>
                  )}
              </div>
              
              {!referenceImage ? (
                  <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-800/50 hover:border-cyan-500/50 transition-all group"
                  >
                      <Upload className="text-slate-500 group-hover:text-cyan-400 mb-2" size={24} />
                      <span className="text-sm text-slate-400 group-hover:text-slate-200">Click to upload Reference</span>
                  </div>
              ) : (
                  <div className="relative rounded-xl overflow-hidden h-40 border border-slate-700 group">
                      <img src={referenceImage} alt="Ref" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white text-xs font-medium">Used for {activeTab === MediaType.VIDEO ? 'start frame' : 'structure'}</p>
                      </div>
                  </div>
              )}
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
          </div>

          {/* Aspect Ratio */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Aspect Ratio</label>
            <div className="grid grid-cols-3 gap-2">
              {[AspectRatio.SQUARE, AspectRatio.LANDSCAPE, AspectRatio.PORTRAIT].map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                    aspectRatio === ratio
                      ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Options Toggle */}
          <div className="pt-2">
              <button 
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors w-full justify-between group"
              >
                  <span className="font-medium">Advanced Options</span>
                  {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              
              <AnimatePresence>
                  {showAdvanced && (
                      <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                      >
                          <div className="pt-4 space-y-4">
                              <div className="space-y-2">
                                  <label className="text-xs font-semibold text-slate-500">Negative Prompt</label>
                                  <input 
                                      type="text" 
                                      value={negativePrompt}
                                      onChange={(e) => setNegativePrompt(e.target.value)}
                                      placeholder="blur, distortion, low quality..."
                                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-cyan-500 outline-none"
                                  />
                              </div>
                          </div>
                      </motion.div>
                  )}
              </AnimatePresence>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 flex items-start gap-3">
                <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
                <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Action Button */}
          <button
            id="generate-btn"
            onClick={handleGenerate}
            disabled={isGenerating || (!prompt.trim() && !referenceImage)}
            className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all duration-300 ${
              isGenerating 
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/25 hover:shadow-cyan-500/40 transform hover:-translate-y-0.5'
            }`}
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap size={20} fill="currentColor" />
                Generate {activeTab === MediaType.IMAGE ? 'Image' : 'Video'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Preview Panel */}
      <div className="flex-1 bg-[#0b1121] relative p-6 lg:p-10 flex flex-col h-full overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <History size={20} className="text-slate-500" />
                Session Gallery
            </h3>
            <span className="text-sm text-slate-500">
                {assets.filter(a => a.type === activeTab).length} Assets
            </span>
        </div>

        {assets.filter(a => a.type === activeTab).length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-600 opacity-50">
                <div className="w-24 h-24 border-4 border-slate-700 border-dashed rounded-full flex items-center justify-center mb-4">
                    {activeTab === MediaType.IMAGE ? <ImageIconLarge /> : <VideoIconLarge />}
                </div>
                <p className="text-lg font-medium">Ready to Create</p>
                <p className="text-sm">Enter a prompt or upload a reference</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
                {assets.filter(a => a.type === activeTab).map((asset) => (
                    <AssetCard key={asset.id} asset={asset} onView={(a) => setViewingAsset(a)} />
                ))}
            </div>
        )}
      </div>
    </div>
  );

  const renderGallery = () => (
    <div className="h-full overflow-y-auto p-8">
       <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
         <span className="w-2 h-8 bg-purple-500 rounded-full"></span>
         Asset Gallery
       </h2>
       <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
         {assets.length === 0 ? (
             <div className="col-span-full text-center py-20 text-slate-500">
                 No assets generated yet.
             </div>
         ) : (
             assets.map(asset => <AssetCard key={asset.id} asset={asset} onView={(a) => setViewingAsset(a)} />)
         )}
       </div>
    </div>
  );

  return (
    <div className="flex h-screen w-screen bg-[#0f172a] text-slate-200 overflow-hidden font-sans">
      <Tutorial 
        active={tutorialActive}
        stepIndex={tutorialStep}
        steps={TUTORIAL_STEPS}
        onNext={() => {
          if (tutorialStep < TUTORIAL_STEPS.length - 1) {
            setTutorialStep(p => p + 1);
          } else {
            setTutorialActive(false);
            setTutorialStep(0);
          }
        }}
        onClose={() => setTutorialActive(false)}
      />

      <ImageViewer asset={viewingAsset} onClose={() => setViewingAsset(null)} />
      
      <LocalGuide isOpen={showLocalGuide} onClose={() => setShowLocalGuide(false)} />

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onStartTutorial={() => {
          setActiveTab(MediaType.IMAGE); // Ensure we are on the main view for tutorial
          setTimeout(() => {
            setTutorialStep(0);
            setTutorialActive(true);
          }, 100);
        }}
      />
      
      <main className="flex-1 h-full relative">
        {/* Background Glow Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        {activeTab === 'SETTINGS' ? renderSettings() : 
         activeTab === 'GALLERY' ? renderGallery() : 
         renderGenerationView()}
      </main>
    </div>
  );
}

// Icons
const ImageIconLarge = () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <polyline points="21 15 16 10 5 21"></polyline>
    </svg>
);

const VideoIconLarge = () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
        <polygon points="23 7 16 12 23 17 23 7"></polygon>
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
    </svg>
);

const SettingsIconLarge = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);