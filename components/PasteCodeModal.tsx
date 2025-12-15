import React, { useState } from 'react';
import { X, Code2, Check, Clipboard, Trash2 } from 'lucide-react';

interface PasteCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoad: (html: string) => void;
}

const PasteCodeModal: React.FC<PasteCodeModalProps> = ({ isOpen, onClose, onLoad }) => {
  const [code, setCode] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Code2 size={20} className="text-pink-600" />
            Paste HTML Code
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 flex-1 flex flex-col min-h-0">
          <p className="text-slate-500 text-sm mb-3">
            Paste your raw HTML code below to load it into the editor. Use <b>Ctrl+A</b> to select all and delete.
          </p>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="<div class='slide-container'>...</div>"
            className="flex-1 w-full p-4 border border-slate-200 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none bg-slate-50"
            autoFocus
            spellCheck={false}
          />
        </div>

        <div className="px-6 py-4 bg-slate-50 flex justify-between gap-3 border-t border-slate-100">
           <button 
            onClick={() => setCode('')}
            disabled={!code}
            className="px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Trash2 size={16} />
            Clear All
          </button>

          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={() => {
                if (code.trim()) {
                  onLoad(code);
                  onClose();
                  setCode('');
                }
              }}
              disabled={!code.trim()}
              className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors shadow-sm flex items-center gap-2 ${code.trim() ? 'bg-pink-600 hover:bg-pink-700' : 'bg-slate-300 cursor-not-allowed'}`}
            >
              <Check size={16} />
              Load Code
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PasteCodeModal;