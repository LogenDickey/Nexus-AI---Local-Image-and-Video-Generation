import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Terminal, Copy, Check, Server, Cpu, ShieldAlert } from 'lucide-react';

interface LocalGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const PYTHON_SCRIPT = `from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import time

# INSTALL REQS: pip install flask flask-cors

app = Flask(__name__)
CORS(app) # Allow connection from the web app

@app.route('/generate', methods=['POST'])
def generate():
    data = request.json
    prompt = data.get('prompt', '')
    model = data.get('model', 'generic')
    print(f"Received request for {model}: {prompt}")

    # --- CONNECT YOUR MODEL LOGIC HERE ---
    # Example:
    # image = pipe(prompt).images[0]
    # video_frames = ltx_model(prompt)
    
    # For now, we return a mock response or connection success
    # Return "image" for SD/Flux, "video" for LTX
    
    return jsonify({
        "status": "success",
        "message": "Connected to Local Backend"
        # "image": base64_encoded_string
        # "video": base64_encoded_string
    })

if __name__ == '__main__':
    print("Nexus Local Bridge running on port 7860...")
    app.run(port=7860)`;

export const LocalGuide: React.FC<LocalGuideProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(PYTHON_SCRIPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
                <Server size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Local Model Setup</h2>
                <p className="text-sm text-slate-400">Connect LTX, Flux, or Stable Diffusion</p>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto custom-scrollbar space-y-8">
            
            {/* Step 1 */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500 text-slate-900 font-bold">1</span>
                <h3 className="text-lg font-semibold text-white">Prerequisites</h3>
              </div>
              <div className="ml-11 grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <div className="flex items-center gap-2 text-cyan-400 mb-2">
                        <Cpu size={18} />
                        <span className="font-medium">Hardware</span>
                    </div>
                    <p className="text-sm text-slate-400">NVIDIA GPU with 8GB+ VRAM recommended for LTX/Flux.</p>
                 </div>
                 <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <div className="flex items-center gap-2 text-cyan-400 mb-2">
                        <Terminal size={18} />
                        <span className="font-medium">Software</span>
                    </div>
                    <p className="text-sm text-slate-400">Python 3.10+ and pip installed on your system.</p>
                 </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500 text-slate-900 font-bold">2</span>
                <h3 className="text-lg font-semibold text-white">The Bridge Script</h3>
              </div>
              <div className="ml-11 space-y-3">
                <p className="text-slate-300 text-sm">
                  Nexus communicates with your local machine via a local HTTP server. 
                  Copy this Python script to create a bridge compatible with Nexus.
                </p>
                
                <div className="relative group">
                  <div className="absolute right-4 top-4">
                    <button 
                      onClick={handleCopy}
                      className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? 'Copied' : 'Copy Code'}
                    </button>
                  </div>
                  <pre className="bg-[#0d1117] p-4 rounded-xl overflow-x-auto border border-slate-700 text-xs font-mono text-slate-300 leading-relaxed">
                    {PYTHON_SCRIPT}
                  </pre>
                </div>
                
                <div className="flex items-start gap-3 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
                    <ShieldAlert className="text-amber-500 shrink-0 mt-0.5" size={16} />
                    <p className="text-xs text-amber-200/80">
                        <strong>Note for LTX Users:</strong> You will need to integrate the actual inference code (e.g., `diffusers` pipeline) where indicated in the script. This bridge purely handles the connection to the UI.
                    </p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500 text-slate-900 font-bold">3</span>
                <h3 className="text-lg font-semibold text-white">Connect</h3>
              </div>
              <div className="ml-11">
                <p className="text-slate-300 text-sm mb-2">
                  1. Run the script: <code className="bg-slate-800 px-1 py-0.5 rounded text-cyan-400">python nexus_bridge.py</code><br/>
                  2. Go to <strong>Settings</strong> in Nexus AI.<br/>
                  3. Set Endpoint to <code className="bg-slate-800 px-1 py-0.5 rounded text-cyan-400">http://127.0.0.1:7860</code><br/>
                  4. Select "LTX Video (Local)" in the generator and click Ignite.
                </p>
              </div>
            </div>

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};