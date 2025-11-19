import React from 'react';
import { MediaType, GeneratedAsset } from '../types';
import { Download, Maximize2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface AssetCardProps {
  asset: GeneratedAsset;
  onView: (asset: GeneratedAsset) => void;
}

export const AssetCard: React.FC<AssetCardProps> = ({ asset, onView }) => {
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = asset.url;
    link.download = `nexus-${asset.type.toLowerCase()}-${asset.timestamp}.${asset.type === MediaType.IMAGE ? 'jpg' : 'mp4'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative rounded-xl overflow-hidden bg-slate-800 aspect-square border border-slate-700/50 cursor-pointer"
      onClick={() => onView(asset)}
    >
      {asset.type === MediaType.IMAGE ? (
        <img src={asset.url} alt={asset.prompt} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
      ) : (
        <video src={asset.url} className="w-full h-full object-cover" controls={false} autoPlay muted loop />
      )}
      
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        <p className="text-white text-sm line-clamp-2 mb-3 font-medium">{asset.prompt}</p>
        <div className="flex gap-2">
          <button onClick={handleDownload} className="p-2 bg-white/10 backdrop-blur-md rounded-lg hover:bg-white/20 text-white transition-colors">
            <Download size={16} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onView(asset); }}
            className="p-2 bg-white/10 backdrop-blur-md rounded-lg hover:bg-white/20 text-white transition-colors"
          >
            <Maximize2 size={16} />
          </button>
          <span className="ml-auto text-xs bg-cyan-500/80 px-2 py-1 rounded text-white font-bold self-center">
            {asset.type}
          </span>
        </div>
      </div>
    </motion.div>
  );
};