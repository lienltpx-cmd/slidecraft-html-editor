import React, { useState } from 'react';
import Toolbar from './components/Toolbar';
import HtmlEditor from './components/HtmlEditor';
import PasteCodeModal from './components/PasteCodeModal';
import { readFileAsText, parseHtmlFile } from './services/fileUtils';
import { exportAsHtml } from './services/exportService';
import { ProcessedHtml } from './types';
import { FileUp, Clipboard, Code2, LayoutTemplate } from 'lucide-react';

const App: React.FC = () => {
  const [processedHtml, setProcessedHtml] = useState<ProcessedHtml | null>(null);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pastedHtml, setPastedHtml] = useState('');
  const [isPresenting, setIsPresenting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [docKey, setDocKey] = useState(0);
  
  const loadContent = (processed: ProcessedHtml) => {
    setProcessedHtml(processed);
    setDocKey(prev => prev + 1);
    setIsPresenting(false);
  };

  const handleUpload = async (file: File) => {
    try {
      const text = await readFileAsText(file);
      const processed = parseHtmlFile(text);
      loadContent(processed);
    } catch (error) {
      console.error("Failed to read file", error);
      alert("Error reading file. Please try again.");
    }
  };

  const handlePasteLoad = () => {
    if (!pastedHtml.trim()) return;
    const processed = parseHtmlFile(pastedHtml);
    loadContent(processed);
  };

  const handleModalPasteLoad = (html: string) => {
    const processed = parseHtmlFile(html);
    loadContent(processed);
  }
  
  const handleReset = () => {
    if (window.confirm("Are you sure you want to create a new project? Unsaved changes will be lost.")) {
      setProcessedHtml(null);
      setPastedHtml('');
    }
  };

  const getEditorContent = (): HTMLElement | null => {
    const editorNode = document.querySelector('.editor-canvas');
    if (!editorNode) return null;
    
    // Create a clean clone for export
    if (editorNode.tagName === 'TEXTAREA') {
       const div = document.createElement('div');
       div.innerHTML = (editorNode as HTMLTextAreaElement).value;
       return div;
    } else {
       const clone = editorNode.cloneNode(true) as HTMLElement;
       const editables = clone.querySelectorAll('[contenteditable]');
       editables.forEach(el => el.removeAttribute('contenteditable'));
       return clone;
    }
  };

  const handleDownloadHtml = () => {
    const contentEl = getEditorContent();
    if (contentEl && processedHtml) {
      exportAsHtml(contentEl.innerHTML, processedHtml.styles, processedHtml.scripts);
    }
  };

  // Drag and Drop handlers
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {!isPresenting && (
        <div className="flex-none z-50">
          <Toolbar 
            onUpload={handleUpload}
            onPaste={() => setIsPasteModalOpen(true)}
            onDownloadHtml={handleDownloadHtml}
            onPresentationToggle={() => setIsPresenting(true)}
            onReset={handleReset}
            hasContent={!!processedHtml}
          />
        </div>
      )}

      {/* Main Container: Fixed Height, Internal Scrolling */}
      <main 
        className={`flex-1 relative w-full overflow-hidden flex flex-col ${isPresenting ? 'bg-black' : 'bg-slate-100'}`}
      >
        {processedHtml ? (
          <div className="absolute inset-0 flex flex-col">
            {/* Background Pattern */}
            {!isPresenting && (
              <div className="absolute inset-0 z-0 opacity-[0.4] pointer-events-none" 
                   style={{ 
                     backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', 
                     backgroundSize: '24px 24px' 
                   }} 
              />
            )}
            
            {/* Editor Area - Takes remaining space */}
            <div className="flex-1 w-full h-full z-10 overflow-hidden">
              <HtmlEditor 
                key={docKey}
                processedHtml={processedHtml}
                onContentChange={() => {}}
                isPresenting={isPresenting}
                onExitPresentation={() => setIsPresenting(false)}
              />
            </div>
          </div>
        ) : (
          /* Empty State / Landing - Scrollable if needed */
          <div className="flex-1 overflow-y-auto flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-white to-slate-50">
            <div className="w-full max-w-5xl">
              
              <div className="text-center mb-12 space-y-4">
                <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200 mb-4 transform -rotate-3">
                  <LayoutTemplate size={32} className="text-white" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                  SlideCraft <span className="text-indigo-600">Editor</span>
                </h1>
                <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                  The professional way to edit, polish, and present HTML slides directly in your browser.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                {/* Card 1: Upload */}
                <div 
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  className={`group bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border-2 transition-all duration-300 ${isDragging ? 'border-indigo-500 bg-indigo-50 scale-105' : 'border-transparent hover:border-indigo-100 hover:-translate-y-1'}`}
                >
                  <div className="w-14 h-14 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <FileUp size={28} />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800 mb-3">Upload File</h2>
                  <p className="text-slate-500 mb-8 leading-relaxed">
                    Drag & drop your <code>.html</code> or <code>.txt</code> slide file here to start editing instantly.
                  </p>
                  
                  <label className="block w-full">
                    <div className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-center cursor-pointer transition-colors shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2">
                      <FileUp size={18} />
                      <span>Choose HTML File</span>
                    </div>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept=".html,.txt"
                      onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                    />
                  </label>
                </div>

                {/* Card 2: Paste */}
                <div className="group bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border-2 border-transparent hover:border-indigo-100 hover:-translate-y-1 transition-all duration-300 flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 bg-pink-100 text-pink-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Code2 size={28} />
                    </div>
                  </div>
                  
                  <h2 className="text-2xl font-bold text-slate-800 mb-3">Direct Paste</h2>
                  <p className="text-slate-500 mb-4">
                    Have raw HTML code? Paste it below to render and edit immediately.
                  </p>

                  <textarea 
                    value={pastedHtml}
                    onChange={(e) => setPastedHtml(e.target.value)}
                    placeholder="<div class='slide-container'>...</div>"
                    className="flex-1 w-full p-4 border border-slate-200 rounded-xl bg-slate-50 text-xs font-mono mb-4 focus:ring-2 focus:ring-pink-500 focus:border-transparent focus:outline-none resize-none transition-shadow"
                  ></textarea>
                  
                  <button 
                    onClick={handlePasteLoad}
                    disabled={!pastedHtml.trim()}
                    className={`w-full py-4 px-6 rounded-xl font-semibold transition-all shadow-lg flex items-center justify-center gap-2 ${pastedHtml.trim() ? 'bg-pink-600 hover:bg-pink-700 text-white shadow-pink-600/20' : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'}`}
                  >
                    <Clipboard size={18} />
                    Load Code
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}
      </main>
      
      <PasteCodeModal
        isOpen={isPasteModalOpen}
        onClose={() => setIsPasteModalOpen(false)}
        onLoad={handleModalPasteLoad}
      />
    </div>
  );
};

export default App;