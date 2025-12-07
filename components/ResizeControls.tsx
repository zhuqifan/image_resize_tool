import React, { useEffect, useState } from 'react';
import { ResizeMode, ImageDimensions } from '../types';
import { Percent, Hash, Lock, RefreshCcw } from 'lucide-react';

interface ResizeControlsProps {
  originalDimensions: ImageDimensions;
  targetDimensions: ImageDimensions;
  onDimensionsChange: (width: number, height: number) => void;
}

export const ResizeControls: React.FC<ResizeControlsProps> = ({
  originalDimensions,
  targetDimensions,
  onDimensionsChange,
}) => {
  const [mode, setMode] = useState<ResizeMode>(ResizeMode.PERCENTAGE);
  const [percentage, setPercentage] = useState<number>(100);

  // When original dimensions load, reset
  useEffect(() => {
    setPercentage(100);
  }, [originalDimensions]);

  const handlePercentageChange = (val: number) => {
    setPercentage(val);
    const ratio = val / 100;
    onDimensionsChange(
      Math.round(originalDimensions.width * ratio),
      Math.round(originalDimensions.height * ratio)
    );
  };

  const handleWidthChange = (val: number) => {
    const aspectRatio = originalDimensions.width / originalDimensions.height;
    const newHeight = Math.round(val / aspectRatio);
    onDimensionsChange(val, newHeight);
    // Update percentage for UI consistency if possible
    setPercentage(Math.round((val / originalDimensions.width) * 100));
  };

  const handleHeightChange = (val: number) => {
    const aspectRatio = originalDimensions.width / originalDimensions.height;
    const newWidth = Math.round(val * aspectRatio);
    onDimensionsChange(newWidth, val);
    setPercentage(Math.round((val / originalDimensions.height) * 100));
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 w-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <RefreshCcw size={20} className="text-blue-600" />
          Resize Options
        </h2>
        
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setMode(ResizeMode.PERCENTAGE)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              mode === ResizeMode.PERCENTAGE
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Percentage
          </button>
          <button
            onClick={() => setMode(ResizeMode.PIXELS)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              mode === ResizeMode.PIXELS
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Pixels
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {mode === ResizeMode.PERCENTAGE ? (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex justify-between text-sm font-medium text-slate-700">
              <span>Scale</span>
              <span className="text-blue-600">{percentage}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="200"
              value={percentage}
              onChange={(e) => handlePercentageChange(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-slate-400 px-1">
              <span>1%</span>
              <span>100%</span>
              <span>200%</span>
            </div>
            
            <div className="grid grid-cols-4 gap-2 mt-4">
              {[25, 50, 75, 100].map((p) => (
                <button
                  key={p}
                  onClick={() => handlePercentageChange(p)}
                  className={`py-2 text-sm rounded-lg border ${
                    percentage === p
                      ? 'bg-blue-50 border-blue-200 text-blue-700 font-medium'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] gap-4 items-end animate-fadeIn">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Width (px)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={targetDimensions.width}
                  onChange={(e) => handleWidthChange(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full pl-3 pr-3 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 font-bold text-lg rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all font-mono"
                />
              </div>
            </div>

            <div className="flex justify-center pb-3 text-slate-400">
               <Lock size={20} />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Height (px)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={targetDimensions.height}
                  onChange={(e) => handleHeightChange(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full pl-3 pr-3 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 font-bold text-lg rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all font-mono"
                />
              </div>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-6 text-sm">
           <div className="text-slate-500">
             Original: <span className="font-mono text-slate-800">{originalDimensions.width} × {originalDimensions.height}</span>
           </div>
           <div className="text-slate-300">|</div>
           <div className="text-blue-600 font-medium">
             New: <span className="font-mono">{targetDimensions.width} × {targetDimensions.height}</span>
           </div>
        </div>
      </div>
    </div>
  );
};