import React from 'react';
import { X, Layout } from 'lucide-react';
import { TEMPLATES, SlideTemplate } from '../services/templates';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (template: SlideTemplate) => void;
}

const TemplateModal: React.FC<TemplateModalProps> = ({ isOpen, onClose, onSelect }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Layout size={20} className="text-indigo-600" />
            Choose a Template
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto bg-slate-50/50 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TEMPLATES.map((template) => (
              <button
                key={template.id}
                onClick={() => onSelect(template)}
                className="group relative flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 text-left border border-slate-200"
              >
                <div 
                  className="h-32 w-full"
                  style={{ background: template.thumbnail }}
                ></div>
                <div className="p-4">
                   <h4 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                     {template.name}
                   </h4>
                   <p className="text-xs text-slate-500 mt-1">Click to apply this style</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateModal;