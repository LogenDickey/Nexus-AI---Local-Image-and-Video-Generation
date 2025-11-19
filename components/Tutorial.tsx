import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TutorialStep } from '../types';
import { X, ArrowRight, Check, ChevronLeft } from 'lucide-react';

interface TutorialProps {
  active: boolean;
  stepIndex: number;
  steps: TutorialStep[];
  onNext: () => void;
  onClose: () => void;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
  bottom: number;
  right: number;
}

export const Tutorial: React.FC<TutorialProps> = ({ active, stepIndex, steps, onNext, onClose }) => {
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const currentStep = steps[stepIndex];

  // Update position when step changes or window resizes
  useEffect(() => {
    if (!active) return;

    const updatePosition = () => {
      const element = document.getElementById(currentStep.target);
      if (element) {
        const rect = element.getBoundingClientRect();
        setTargetRect({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          bottom: rect.bottom,
          right: rect.right
        });
      } else {
        // Fallback if target not found: Center screen
        setTargetRect({
          top: window.innerHeight / 2 - 100,
          left: window.innerWidth / 2 - 150,
          width: 300,
          height: 200,
          bottom: window.innerHeight / 2 + 100,
          right: window.innerWidth / 2 + 150
        });
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    // Small delay to ensure DOM is ready (especially if tab switched)
    const timer = setTimeout(updatePosition, 100);

    return () => {
      window.removeEventListener('resize', updatePosition);
      clearTimeout(timer);
    };
  }, [active, stepIndex, currentStep.target]);

  if (!active || !targetRect) return null;

  // Calculate Popover Position relative to target
  const getPopoverStyles = () => {
    const gap = 20; // Space between target and popover
    const popoverWidth = 320; // Approx width
    
    // Default defaults
    let x = 0;
    let y = 0;

    switch (currentStep.position) {
      case 'right':
        x = targetRect.right + gap;
        y = targetRect.top;
        break;
      case 'left':
        x = targetRect.left - popoverWidth - gap;
        y = targetRect.top;
        break;
      case 'bottom':
        x = targetRect.left;
        y = targetRect.bottom + gap;
        break;
      case 'top':
        x = targetRect.left;
        y = targetRect.top - 200 - gap; // Approx height correction
        break;
      case 'center':
      default:
        x = window.innerWidth / 2 - 160;
        y = window.innerHeight / 2 - 100;
        break;
    }

    // Boundary checks to keep it on screen
    if (x + popoverWidth > window.innerWidth) x = window.innerWidth - popoverWidth - 20;
    if (x < 20) x = 20;
    if (y < 20) y = 20;
    if (y > window.innerHeight - 250) y = window.innerHeight - 250;

    return { top: y, left: x };
  };

  const popoverStyle = getPopoverStyles();

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] overflow-hidden pointer-events-none">
        {/* Backdrop with Hole using Clip Path is tricky with complex shapes, 
            so we use a massive border technique or SVG masking. 
            Here we use 4 divs to frame the target for robust cross-browser support without SVG complexity */}
        
        {/* Top Dimmer */}
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute bg-black/70 pointer-events-auto transition-all duration-500 ease-in-out"
            style={{ top: 0, left: 0, right: 0, height: targetRect.top }}
        />
        {/* Bottom Dimmer */}
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute bg-black/70 pointer-events-auto transition-all duration-500 ease-in-out"
            style={{ top: targetRect.bottom, left: 0, right: 0, bottom: 0 }}
        />
        {/* Left Dimmer */}
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute bg-black/70 pointer-events-auto transition-all duration-500 ease-in-out"
            style={{ top: targetRect.top, left: 0, width: targetRect.left, height: targetRect.height }}
        />
        {/* Right Dimmer */}
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute bg-black/70 pointer-events-auto transition-all duration-500 ease-in-out"
            style={{ top: targetRect.top, left: targetRect.right, right: 0, height: targetRect.height }}
        />

        {/* The Highlight Ring (Visual only) */}
        <motion.div
          layoutId="highlight-ring"
          className="absolute border-2 border-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.5)] rounded-lg pointer-events-none transition-all duration-500 ease-in-out"
          style={{
            top: targetRect.top - 4,
            left: targetRect.left - 4,
            width: targetRect.width + 8,
            height: targetRect.height + 8,
          }}
        />

        {/* The Content Card */}
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          key={stepIndex} // Re-animate on step change
          className="absolute pointer-events-auto w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl p-6 flex flex-col gap-4 transition-all duration-500 ease-in-out"
          style={{
            top: popoverStyle.top,
            left: popoverStyle.left
          }}
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
               <span className="flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500 text-slate-900 text-xs font-bold">
                 {stepIndex + 1}
               </span>
               <h3 className="font-bold text-white text-sm tracking-wide uppercase">{currentStep.title}</h3>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>
          
          <p className="text-slate-300 text-sm leading-relaxed">
            {currentStep.content}
          </p>

          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-1">
              {steps.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === stepIndex ? 'w-6 bg-cyan-500' : 'w-1.5 bg-slate-700'}`} 
                />
              ))}
            </div>
            <button 
              onClick={onNext}
              className="flex items-center gap-2 bg-white text-slate-900 px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-cyan-50 transition-colors shadow-lg shadow-white/10"
            >
              {stepIndex === steps.length - 1 ? 'Finish' : 'Next'}
              {stepIndex === steps.length - 1 ? <Check size={14} /> : <ArrowRight size={14} />}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};