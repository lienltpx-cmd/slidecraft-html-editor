import React, { useRef } from 'react';
import { Upload, Download, MonitorPlay, Code2, FilePlus } from 'lucide-react';

interface ToolbarProps {
  onUpload: (file: File) => void;
  onPaste: () => void;
  onDownloadHtml: () => void;
  onPresentationToggle: () => void;
  onReset: () => void;
  hasContent: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  onUpload, 
  onPaste, 
  onDownloadHtml,
  onPresentationToggle, 
  onReset,
  hasContent
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 z-50 flex items-center justify-between px-4 md:px-6 transition-all">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-600/20">
          S
        </div>
        <h1 className="text-lg font-bold text-slate-800 tracking-tight hidden md:block">
          SlideCraft
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept=".html,.txt,.htm" 
          className="hidden" 
        />
        
        {/* File Operations Group - Always visible */}
        {hasContent && (
          <button 
            onClick={onReset}
            className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all text-sm font-medium mr-1"
            title="New Project"
          >
            <FilePlus size={18} />
            <span className="hidden lg:inline">New</span>
          </button>
        )}

        <button 
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all text-sm font-medium"
          title="Upload File"
        >
          <Upload size={18} />
          <span className="hidden lg:inline">Open</span>
        </button>

         <button 
          onClick={onPaste}
          className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all text-sm font-medium"
          title="Paste HTML Code"
        >
          <Code2 size={18} />
          <span className="hidden lg:inline">Paste</span>
        </button>

        {hasContent && (
          <>
             <div className="h-6 w-px bg-slate-200 mx-1"></div>

            <button
              onClick={onPresentationToggle}
              className="flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-all text-sm font-medium"
              title="Presentation Mode"
            >
              <MonitorPlay size={18} />
              <span className="hidden sm:inline">Present</span>
            </button>

            <button 
              onClick={onDownloadHtml}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-sm hover:shadow-md transition-all text-sm font-semibold ml-2"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Download</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Toolbar;