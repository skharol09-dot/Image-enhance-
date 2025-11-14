
import React, { useState, useCallback, useRef } from 'react';
import { enhanceImageWithGemini } from './services/geminiService';
import { DownloadIcon, ImageIcon, SparklesIcon, XIcon } from './components/Icons';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('Enhance this image to be higher quality, sharper, and more vibrant.');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setEnhancedImage(null);
        setError(null);
        setFileName(file.name);
      };
      reader.onerror = () => {
        setError('Failed to read the file.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEnhanceClick = useCallback(async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setEnhancedImage(null);

    try {
      const result = await enhanceImageWithGemini(originalImage, prompt);
      setEnhancedImage(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Enhancement failed: ${errorMessage}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, prompt]);
  
  const resetState = () => {
      setOriginalImage(null);
      setEnhancedImage(null);
      setError(null);
      setFileName(null);
      if(fileInputRef.current) {
          fileInputRef.current.value = '';
      }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  const ImageUploader: React.FC = () => (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-600 rounded-2xl text-center bg-gray-800/50 transition-all hover:border-indigo-500 hover:bg-gray-800/80 cursor-pointer" onClick={triggerFileSelect}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <ImageIcon className="w-16 h-16 text-gray-500 mb-4" />
      <h2 className="text-xl font-semibold text-gray-200">Click to upload an image</h2>
      <p className="text-gray-400 mt-2">PNG, JPG, GIF up to 10MB</p>
    </div>
  );

  const EditPanel: React.FC = () => (
    <div className="w-full flex flex-col space-y-6">
        <div className="relative w-full h-64 border border-gray-700 rounded-lg overflow-hidden group">
            <img src={originalImage!} alt="Original" className="w-full h-full object-contain" />
             <div className="absolute top-2 right-2">
                <button onClick={resetState} className="p-1.5 bg-black/50 rounded-full text-white hover:bg-black/80 transition-opacity">
                    <XIcon className="w-5 h-5" />
                </button>
            </div>
            <div className="absolute bottom-0 left-0 w-full p-2 bg-gradient-to-t from-black/80 to-transparent">
                <p className="text-white text-sm truncate font-mono">{fileName}</p>
            </div>
        </div>
      <div className="flex flex-col space-y-2">
        <label htmlFor="prompt" className="text-sm font-medium text-gray-300">Enhancement Prompt</label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., make it look cinematic"
          className="w-full h-24 p-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
        />
      </div>
      <button
        onClick={handleEnhanceClick}
        disabled={isLoading || !originalImage}
        className="w-full flex items-center justify-center py-3 px-6 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-indigo-900 disabled:cursor-not-allowed disabled:text-gray-400 transition-all duration-300 transform hover:scale-105"
      >
        <SparklesIcon className={`w-5 h-5 mr-2 ${isLoading ? 'animate-pulse' : ''}`} />
        {isLoading ? 'Enhancing...' : 'Enhance Image'}
      </button>
    </div>
  );
  
  const ImageDisplay: React.FC = () => (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <div className="flex flex-col items-center">
              <h3 className="text-lg font-semibold text-gray-300 mb-3">Original</h3>
              <div className="w-full aspect-square bg-black/20 rounded-lg overflow-hidden border border-gray-700">
                  {originalImage && <img src={originalImage} alt="Original" className="w-full h-full object-contain" />}
              </div>
          </div>
          <div className="flex flex-col items-center">
              <div className="flex items-center justify-between w-full mb-3">
                 <h3 className="text-lg font-semibold text-indigo-400">Enhanced</h3>
                 {enhancedImage && (
                     <a href={enhancedImage} download={`enhanced-${fileName}`} className="flex items-center space-x-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
                         <DownloadIcon className="w-4 h-4" />
                         <span>Download</span>
                     </a>
                 )}
              </div>
              <div className="w-full aspect-square bg-black/20 rounded-lg overflow-hidden border border-indigo-500/50 flex items-center justify-center">
                  {isLoading && (
                      <div className="flex flex-col items-center text-gray-400">
                          <SparklesIcon className="w-12 h-12 animate-pulse text-indigo-500" />
                          <p className="mt-4 text-lg">Enhancing image...</p>
                          <p className="text-sm text-gray-500">This may take a moment.</p>
                      </div>
                  )}
                  {error && <p className="text-red-400 p-4 text-center">{error}</p>}
                  {enhancedImage && <img src={enhancedImage} alt="Enhanced" className="w-full h-full object-contain" />}
              </div>
          </div>
      </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <main className="container mx-auto px-4 py-8 md:py-16">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500">
              AI Image Enhancer
            </span>
          </h1>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            Bring your images to life. Use AI to improve quality, sharpness, and vibrancy with a simple prompt.
          </p>
        </header>
        
        {!originalImage ? (
            <ImageUploader />
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-12">
                <aside className="lg:col-span-1 p-6 bg-gray-800/50 border border-gray-700 rounded-2xl">
                    <EditPanel />
                </aside>
                <section className="lg:col-span-2">
                    <ImageDisplay />
                </section>
            </div>
        )}
      </main>
      <footer className="text-center py-6 text-gray-600 text-sm">
        <p>Powered by Gemini API</p>
      </footer>
    </div>
  );
};

export default App;
