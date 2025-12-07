import React, { useState, useEffect, useCallback } from 'react';
import { Dropzone } from './components/Dropzone';
import { ResizeControls } from './components/ResizeControls';
import { readFileAsDataURL, loadImage, resizeImageCanvas, formatBytes } from './utils/imageUtils';
import { ImageDimensions, ProcessedImage } from './types';
import { Download, X, ArrowRight, Image as ImageIcon, Sparkles, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [sourceDimensions, setSourceDimensions] = useState<ImageDimensions | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);

  const [targetDimensions, setTargetDimensions] = useState<ImageDimensions>({ width: 0, height: 0 });
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState<ProcessedImage | null>(null);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
      if (processedImage?.url) URL.revokeObjectURL(processedImage.url);
    };
  }, []);

  const handleFileSelected = async (file: File) => {
    try {
      setIsProcessing(true);
      const dataUrl = await readFileAsDataURL(file);
      const img = await loadImage(dataUrl);
      
      setSourceFile(file);
      setSourceImage(img);
      setSourceDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      setTargetDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      setSourcePreviewUrl(dataUrl);
      setProcessedImage(null); // Reset previous result
    } catch (error) {
      console.error("Error loading image", error);
      alert("Failed to load image");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setSourceImage(null);
    setSourceDimensions(null);
    setSourcePreviewUrl(null);
    setProcessedImage(null);
  };

  const generatePreview = useCallback(async () => {
    if (!sourceImage || !targetDimensions.width || !targetDimensions.height || !sourceFile) return;

    try {
      setIsProcessing(true);
      const blob = await resizeImageCanvas(
        sourceImage, 
        targetDimensions.width, 
        targetDimensions.height,
        sourceFile.type,
        0.92
      );
      
      const url = URL.createObjectURL(blob);
      setProcessedImage({
        blob,
        url,
        dimensions: { ...targetDimensions },
        sizeBytes: blob.size
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  }, [sourceImage, targetDimensions, sourceFile]);

  // Debounce the preview generation to avoid lag while dragging sliders
  useEffect(() => {
    const timer = setTimeout(() => {
      if (sourceFile) {
        generatePreview();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [targetDimensions, sourceFile, generatePreview]);

  const handleDownload = () => {
    if (!processedImage || !sourceFile) return;
    
    const link = document.createElement('a');
    link.href = processedImage.url;
    // Insert _resized before extension
    const nameParts = sourceFile.name.split('.');
    const ext = nameParts.pop();
    const name = nameParts.join('.');
    link.download = `${name}_${processedImage.dimensions.width}x${processedImage.dimensions.height}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-10 text-center">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm mb-4">
            <div className="bg-blue-600 p-2 rounded-xl text-white mr-3">
              <Sparkles size={24} />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
              PixelPerfect Resizer
            </h1>
          </div>
          <p className="text-slate-500">Simple, fast, and secure image resizing in your browser.</p>
        </header>

        {!sourceFile ? (
          <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50">
            <Dropzone onFileSelected={handleFileSelected} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
            
            {/* Left Column: Preview */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden relative group">
                <div className="absolute top-4 right-4 z-10">
                  <button 
                    onClick={handleReset}
                    className="bg-white/90 backdrop-blur-sm hover:bg-red-50 text-slate-500 hover:text-red-500 p-2 rounded-full shadow-sm transition-all border border-slate-200"
                    title="Remove image"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-50 p-8 flex items-center justify-center min-h-[400px]">
                  {processedImage ? (
                    <img 
                      src={processedImage.url} 
                      alt="Preview" 
                      className="max-w-full max-h-[500px] object-contain shadow-2xl rounded-sm transition-all duration-300"
                    />
                  ) : (
                     <div className="animate-pulse flex flex-col items-center text-slate-400">
                       <div className="h-12 w-12 bg-slate-200 rounded-full mb-3"></div>
                       <span className="text-sm">Processing...</span>
                     </div>
                  )}
                </div>
                
                <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-between text-sm">
                   <div className="flex flex-col">
                     <span className="text-xs text-slate-500 font-semibold uppercase">Original Size</span>
                     <span className="font-medium text-slate-700">{sourceFile.size ? formatBytes(sourceFile.size) : 'Unknown'}</span>
                   </div>
                   <ArrowRight size={16} className="text-slate-300" />
                   <div className="flex flex-col text-right">
                     <span className="text-xs text-slate-500 font-semibold uppercase">New Size (Est.)</span>
                     <span className="font-medium text-blue-600">
                       {processedImage ? formatBytes(processedImage.sizeBytes) : '...'}
                     </span>
                   </div>
                </div>
              </div>
            </div>

            {/* Right Column: Controls */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {sourceDimensions && (
                <ResizeControls
                  originalDimensions={sourceDimensions}
                  targetDimensions={targetDimensions}
                  onDimensionsChange={(w, h) => setTargetDimensions({ width: w, height: h })}
                />
              )}

              <button
                onClick={handleDownload}
                disabled={!processedImage}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-semibold shadow-lg shadow-blue-200 active:transform active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-lg"
              >
                {isProcessing ? (
                  <>Processing...</>
                ) : (
                  <>
                    <Download size={24} />
                    Download Image
                  </>
                )}
              </button>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800 flex gap-3 items-start">
                <ShieldCheck size={20} className="shrink-0 mt-0.5" />
                <p>
                  <span className="font-bold block mb-1">Privacy First</span> 
                  Images are processed purely within your browser. No files are ever uploaded to a server.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;