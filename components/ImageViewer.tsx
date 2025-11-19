import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download } from 'lucide-react';
import { GeneratedAsset, MediaType } from '../types';

interface ImageViewerProps {
  asset: GeneratedAsset | null;
  onClose: () => void;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({ asset, onClose }) => {
  if (!asset) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center backdrop-blur-sm"
        onClick={onClose}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <X size={32} />
        </button>

        {/* Content */}
        <div 
            className="max-w-[90vw] max-h-[90vh] relative flex flex-col items-center gap-4"
            onClick={e => e.stopPropagation()}
        >
            <div className="relative overflow-hidden rounded-lg shadow-2xl shadow-black border border-slate-800">
                {asset.type === MediaType.IMAGE ? (
                    <img 
                        src={asset.url} 
                        alt={asset.prompt} 
                        className="max-w-full max-h-[80vh] object-contain"
                    />
                ) : (
                    <video 
                        src={asset.url} 
                        controls 
                        autoPlay 
                        className="max-w-full max-h-[80vh]"
                    />
                )}
            </div>

            <div className="w-full max-w-2xl text-center">
                <p className="text-slate-300 text-sm mb-4 line-clamp-2">{asset.prompt}</p>
                <a 
                    href={asset.url}
                    download={`nexus-generated-${asset.id}.${asset.type === MediaType.IMAGE ? 'jpg' : 'mp4'}`}
                    className="inline-flex items-center gap-2 bg-white text-slate-900 px-6 py-2 rounded-full font-semibold hover:bg-slate-200 transition-colors"
                >
                    <Download size={18} />
                    Download Asset
                </a>
            </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};