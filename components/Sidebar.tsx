import React from 'react';
import { Image as ImageIcon, Video, LayoutGrid, Settings, HelpCircle, Monitor } from 'lucide-react';
import { MediaType } from '../types';

interface SidebarProps {
  activeTab: MediaType | 'GALLERY' | 'SETTINGS';
  setActiveTab: (tab: MediaType | 'GALLERY' | 'SETTINGS') => void;
  onStartTutorial: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onStartTutorial }) => {
  const menuItems = [
    { id: MediaType.IMAGE, icon: ImageIcon, label: 'Image Generator', domId: 'nav-image' },
    { id: MediaType.VIDEO, icon: Video, label: 'Video Generator', domId: 'nav-video' },
    { id: 'GALLERY', icon: LayoutGrid, label: 'Asset Gallery', domId: 'nav-gallery' },
  ];

  return (
    <div id="app-sidebar" className="w-20 lg:w-64 h-screen bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-all duration-300 flex-shrink-0 z-20 relative">
      <div>
        <div className="p-6 flex items-center justify-center lg:justify-start gap-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-cyan-500 to-purple-600 rounded-lg flex-shrink-0 shadow-lg shadow-cyan-500/20"></div>
          <h1 className="hidden lg:block text-xl font-bold text-white tracking-tight">Nexus AI</h1>
        </div>

        <nav className="mt-8 px-2 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              id={item.domId}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group relative ${
                activeTab === item.id 
                  ? 'bg-slate-800 text-cyan-400 shadow-inner' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <item.icon size={24} strokeWidth={activeTab === item.id ? 2.5 : 2} />
              <span className="hidden lg:block font-medium">{item.label}</span>
              {activeTab === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-cyan-500 rounded-r-full" />
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-2 lg:p-4 space-y-2">
        <div className="bg-slate-800/50 rounded-xl p-3 hidden lg:block border border-slate-700/50">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                <Monitor size={12} />
                <span>System Status</span>
            </div>
            <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-sm font-medium text-slate-200">Gemini Core Active</span>
            </div>
        </div>

        <button 
          onClick={() => {
              setActiveTab('SETTINGS');
              setTimeout(onStartTutorial, 100); // Small delay to allow render
          }}
          className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
        >
          <HelpCircle size={24} />
          <span className="hidden lg:block font-medium">Tutorial</span>
        </button>

        <button 
          onClick={() => setActiveTab('SETTINGS')}
          id="nav-settings"
          className={`w-full flex items-center gap-4 p-3 rounded-xl transition-colors ${activeTab === 'SETTINGS' ? 'text-cyan-400 bg-slate-800' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
        >
          <Settings size={24} />
          <span className="hidden lg:block font-medium">Settings</span>
        </button>
      </div>
    </div>
  );
};