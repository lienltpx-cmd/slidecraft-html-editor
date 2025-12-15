import React, { useEffect, useRef, useState } from 'react';
import { ProcessedHtml, ScriptData } from '../types';
import { 
  Image as ImageIcon, Maximize2, RefreshCw,
  Bold, Italic, Underline, 
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Heading1, Heading2, Type,
  Palette, Eraser,
  Code, X,
  Undo, Redo, Table, BoxSelect, Minus,
  Smile, Trash2, Link as LinkIcon, ImagePlus,
  PanelRightOpen, PanelRightClose,
  Type as TypeIcon, Info, SlidersHorizontal,
  Scaling, FileImage, Layers, ArrowUpLeft, Box
} from 'lucide-react';
import { readFileAsDataURL } from '../services/fileUtils';

interface HtmlEditorProps {
  processedHtml: ProcessedHtml;
  onContentChange: (newHtml: string) => void;
  isPresenting: boolean;
  onExitPresentation: () => void;
}

// Common FontAwesome Icons for Slides
const COMMON_ICONS = [
  { label: 'Check', class: 'fa-solid fa-check' },
  { label: 'Cross', class: 'fa-solid fa-xmark' },
  { label: 'Star', class: 'fa-solid fa-star' },
  { label: 'Heart', class: 'fa-solid fa-heart' },
  { label: 'User', class: 'fa-solid fa-user' },
  { label: 'Users', class: 'fa-solid fa-users' },
  { label: 'Idea', class: 'fa-solid fa-lightbulb' },
  { label: 'Info', class: 'fa-solid fa-circle-info' },
  { label: 'Warning', class: 'fa-solid fa-triangle-exclamation' },
  { label: 'Bullhorn', class: 'fa-solid fa-bullhorn' },
  { label: 'Chart', class: 'fa-solid fa-chart-simple' },
  { label: 'Pie', class: 'fa-solid fa-chart-pie' },
  { label: 'Arrow Right', class: 'fa-solid fa-arrow-right' },
  { label: 'Arrow Down', class: 'fa-solid fa-arrow-down' },
  { label: 'Quote', class: 'fa-solid fa-quote-left' },
  { label: 'Calendar', class: 'fa-solid fa-calendar' },
  { label: 'Clock', class: 'fa-solid fa-clock' },
  { label: 'Location', class: 'fa-solid fa-location-dot' },
  { label: 'Phone', class: 'fa-solid fa-phone' },
  { label: 'Envelope', class: 'fa-solid fa-envelope' },
  { label: 'Globe', class: 'fa-solid fa-globe' },
  { label: 'Home', class: 'fa-solid fa-house' },
  { label: 'Gear', class: 'fa-solid fa-gear' },
  { label: 'Search', class: 'fa-solid fa-magnifying-glass' },
  { label: 'Layer', class: 'fa-solid fa-layer-group' },
  { label: 'Pen', class: 'fa-solid fa-pen' },
  { label: 'Trash', class: 'fa-solid fa-trash' },
  { label: 'File', class: 'fa-solid fa-file' },
];

// Helper to convert RGB to Hex for input[type="color"]
const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(x => {
  const hex = x.toString(16)
  return hex.length === 1 ? '0' + hex : hex
}).join('');

const colorToHex = (color: string) => {
  if (!color) return '#000000';
  if (color.startsWith('#')) return color;
  const rgb = color.match(/\d+/g);
  if (rgb && rgb.length >= 3) {
    return rgbToHex(parseInt(rgb[0]), parseInt(rgb[1]), parseInt(rgb[2]));
  }
  return '#000000';
};

const HtmlEditor: React.FC<HtmlEditorProps> = ({ 
  processedHtml, 
  onContentChange, 
  isPresenting, 
  onExitPresentation
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const injectedScriptsRef = useRef<HTMLScriptElement[]>([]);
  const [styles, setStyles] = useState<string[]>([]);
  
  // Editor Layout State
  const [showCodePanel, setShowCodePanel] = useState(false);
  const [sourceCode, setSourceCode] = useState('');
  
  // History State
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Active Element State (For Properties Panel)
  const [activeElement, setActiveElement] = useState<HTMLElement | null>(null);
  const [elProps, setElProps] = useState({
    tagName: '',
    textContent: '',
    color: '#000000',
    backgroundColor: '#ffffff',
    fontSize: '16px',
    textAlign: 'left',
    padding: '0px',
    isIcon: false,
    iconClass: '',
    isImage: false,
    src: '',
    alt: '',
    width: '100%',
    borderRadius: '0px'
  });

  // Image & Icon specific states (Legacy floating menus, kept for specific interactions)
  const [activeImage, setActiveImage] = useState<HTMLImageElement | null>(null);
  const [imgMenuPos, setImgMenuPos] = useState<{top: number, left: number} | null>(null);
  
  // Handle ESC key & Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPresenting && e.key === 'Escape') {
        onExitPresentation();
      }
      
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
        return;
      }

      if (!isPresenting) {
        if (e.ctrlKey || e.metaKey) {
          const key = e.key.toLowerCase();
          switch (key) {
            case 'b': e.preventDefault(); execCmd('bold'); break;
            case 'i': e.preventDefault(); execCmd('italic'); break;
            case 'u': e.preventDefault(); execCmd('underline'); break;
            case 'z': 
              e.preventDefault(); 
              e.shiftKey ? handleRedo() : handleUndo(); 
              break;
            case 'y': 
              e.preventDefault(); 
              handleRedo(); 
              break;
          }
        }
        // Delete key for active element
        if (e.key === 'Delete' && activeElement && activeElement.tagName !== 'BODY' && !activeElement.isContentEditable) {
           handleDeleteElement();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPresenting, onExitPresentation, historyIndex, history, activeElement]);

  // Initialize styles
  useEffect(() => {
    setStyles(processedHtml.styles);
    if (!document.getElementById('slidecraft-fa')) {
      const link = document.createElement('link');
      link.id = 'slidecraft-fa';
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
      document.head.appendChild(link);
    }
  }, [processedHtml.styles]);

  // Initial Content Injection
  useEffect(() => {
    if (containerRef.current && history.length === 0) {
      const initialContent = processedHtml.bodyContent;
      containerRef.current.innerHTML = initialContent;
      setSourceCode(initialContent);
      setHistory([initialContent]);
      setHistoryIndex(0);
      makeContentEditable();
      executeScripts(processedHtml.scripts);
    }
  }, [processedHtml.bodyContent, processedHtml.scripts]);

  // Cleanup scripts
  useEffect(() => {
    return () => {
      injectedScriptsRef.current.forEach(script => script.remove());
      injectedScriptsRef.current = [];
    };
  }, []);

  // Sync Properties Panel when activeElement changes or visual change happens
  useEffect(() => {
    if (activeElement) {
      const computed = window.getComputedStyle(activeElement);
      const isIcon = activeElement.tagName === 'I' || activeElement.classList.contains('fa') || activeElement.classList.contains('fa-solid') || activeElement.classList.contains('fas');
      const isImage = activeElement.tagName === 'IMG';

      // Try to determine current icon class
      let currentIconClass = '';
      if (isIcon) {
         currentIconClass = activeElement.className;
      }

      setElProps({
        tagName: activeElement.tagName.toLowerCase(),
        textContent: activeElement.innerText,
        color: colorToHex(computed.color),
        backgroundColor: colorToHex(computed.backgroundColor),
        fontSize: computed.fontSize,
        textAlign: computed.textAlign,
        padding: computed.padding,
        isIcon,
        iconClass: currentIconClass,
        isImage,
        src: isImage ? (activeElement as HTMLImageElement).src : '',
        alt: isImage ? (activeElement as HTMLImageElement).alt : '',
        width: isImage ? (activeElement.style.width || '100%') : '100%',
        borderRadius: isImage ? (activeElement.style.borderRadius || '0px') : '0px'
      });
      
      // Visual cue
      activeElement.classList.add('ring-2', 'ring-indigo-500', 'ring-offset-2');
    }
    
    return () => {
      // Cleanup visual cue from previous element
      const prevSelected = containerRef.current?.querySelector('.ring-2.ring-indigo-500');
      if (prevSelected) {
        prevSelected.classList.remove('ring-2', 'ring-indigo-500', 'ring-offset-2');
      }
    };
  }, [activeElement]);

  const executeScripts = async (scripts: ScriptData[]) => {
    if (!scripts || scripts.length === 0) return;
    const externalScripts = scripts.filter(s => !!s.src);
    const inlineScripts = scripts.filter(s => !s.src && s.content);

    for (const script of externalScripts) {
      if (script.src) {
        const exists = document.querySelector(`script[src="${script.src}"]`);
        if (!exists) {
          await new Promise<void>((resolve) => {
            const s = document.createElement('script');
            s.src = script.src!;
            s.async = false;
            if (script.type) s.type = script.type;
            s.onload = () => resolve();
            s.onerror = () => resolve();
            document.body.appendChild(s);
          });
        }
      }
    }
    setTimeout(() => {
      inlineScripts.forEach(script => {
        if (script.content) {
          try {
             // eslint-disable-next-line
            const s = document.createElement('script');
            s.textContent = `(function(){ try { ${script.content} } catch(err) { console.warn("Inline script error:", err); } })();`;
            if (script.type) s.type = script.type;
            document.body.appendChild(s);
            injectedScriptsRef.current.push(s);
          } catch (e) { console.error(e); }
        }
      });
    }, 100);
  };

  const handleVisualChange = () => {
    if (!containerRef.current) return;
    const newContent = containerRef.current.innerHTML;
    setSourceCode(newContent);
    if (history[historyIndex] !== newContent) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newContent);
      if (newHistory.length > 50) newHistory.shift();
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      onContentChange(newContent);
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = e.target.value;
    setSourceCode(newCode);
    if (containerRef.current) {
        containerRef.current.innerHTML = newCode;
        makeContentEditable();
    }
  };
  
  const handleCodeBlur = () => {
      if (containerRef.current && history[historyIndex] !== containerRef.current.innerHTML) {
          handleVisualChange();
      }
  }

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      if (containerRef.current) {
        containerRef.current.innerHTML = history[newIndex];
        setSourceCode(history[newIndex]);
        makeContentEditable();
        setActiveElement(null);
      }
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      if (containerRef.current) {
        containerRef.current.innerHTML = history[newIndex];
        setSourceCode(history[newIndex]);
        makeContentEditable();
        setActiveElement(null);
      }
    }
  };

  const makeContentEditable = () => {
    if (!containerRef.current || isPresenting) return;
    const textSelectors = 'p, h1, h2, h3, h4, h5, h6, span, li, div, td, th, a, blockquote';
    const textElements = containerRef.current.querySelectorAll(textSelectors);
    textElements.forEach(el => {
      if (el.children.length === 0 || ['P', 'H1', 'H2', 'H3', 'LI', 'SPAN', 'TD', 'TH'].includes(el.tagName)) {
        (el as HTMLElement).contentEditable = "true";
        el.addEventListener('blur', handleVisualChange); 
      }
    });
  };

  const execCmd = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
    handleVisualChange();
    if (containerRef.current) (containerRef.current as HTMLElement).focus();
  };

  // --- Insertion Logic ---
  const insertTable = () => {
    execCmd('insertHTML', `<table class="w-full border-collapse border border-slate-300 my-4 bg-white shadow-sm"><thead><tr><th class="border border-slate-300 p-2 text-left">H1</th><th class="border border-slate-300 p-2 text-left">H2</th></tr></thead><tbody><tr><td class="border border-slate-300 p-2">D1</td><td class="border border-slate-300 p-2">D2</td></tr></tbody></table><p><br/></p>`);
    setTimeout(makeContentEditable, 100); 
  };

  const insertCallout = () => {
    execCmd('insertHTML', `<div class="bg-blue-50 border-l-4 border-blue-500 p-4 my-4 rounded-r-md"><p class="font-bold text-blue-700 m-0">Title</p><p class="text-blue-900 m-0">Content.</p></div><p><br/></p>`);
    setTimeout(makeContentEditable, 100);
  };

  const insertDivider = () => {
    execCmd('insertHTML', '<hr class="my-6 border-t-2 border-slate-200" /><p><br/></p>');
  };
  
  const insertLink = () => {
    const url = prompt("Enter the URL:");
    if (url) execCmd('createLink', url);
  };

  const insertIcon = (iconClass: string) => {
    const iconHtml = `<i class="${iconClass} mx-1" style="font-size: 1.2em;"></i>&nbsp;`;
    execCmd('insertHTML', iconHtml);
  };
  
  const triggerImageUpload = () => {
    if (fileInputRef.current) {
      // If we are triggering from properties panel, we might want to target the activeElement if it's an image
      if (activeElement && activeElement.tagName !== 'IMG') {
          // New upload
          setActiveImage(null);
      } else if (activeElement && activeElement.tagName === 'IMG') {
          // Replace existing
          // setActiveImage will be handled via activeElement check in change handler
      }
      fileInputRef.current.click();
    }
  };

  // --- Click & Selection Logic ---
  const handleContainerClick = (e: React.MouseEvent) => {
    if (isPresenting) return;
    const target = e.target as HTMLElement;

    // Don't select the container itself
    if (target === containerRef.current || target.classList.contains('editor-canvas')) {
      setActiveElement(null);
      return;
    }

    // Set Active Element for Properties Panel
    setActiveElement(target);

    // Legacy: Image selection for replacement menu
    if (target.tagName === 'IMG') {
      setActiveImage(target as HTMLImageElement);
      // calc position for legacy menu (optional)
      const containerRect = containerRef.current!.getBoundingClientRect();
      const imgRect = target.getBoundingClientRect();
      setImgMenuPos({
        top: imgRect.top - containerRect.top - 60,
        left: Math.max(0, imgRect.left - containerRect.left)
      });
    } else {
      setActiveImage(null);
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await readFileAsDataURL(file);
        
        // Determine which image to update: activeElement (if IMG) or activeImage (legacy)
        const targetImg = (activeElement instanceof HTMLImageElement ? activeElement : null) || activeImage;

        if (targetImg) {
           targetImg.src = base64;
           if (activeElement === targetImg) {
               setElProps(prev => ({...prev, src: base64}));
           }
        } else {
           // Insert new image
           const imgHtml = `<img src="${base64}" style="max-width: 80%; display: block; margin: 10px auto;" />`;
           execCmd('insertHTML', imgHtml);
        }
        handleVisualChange();
      } catch (err) { console.error(err); }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Property Panel Updates ---
  const updateElementStyle = (property: string, value: string) => {
    if (activeElement) {
      activeElement.style.setProperty(property, value);
      setElProps(prev => ({ ...prev, [property.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()]: value }));
      handleVisualChange();
    }
  };

  const updateElementContent = (newText: string) => {
    if (activeElement) {
      activeElement.innerText = newText;
      setElProps(prev => ({ ...prev, textContent: newText }));
      handleVisualChange();
    }
  };

  const updateIconClass = (newIconClass: string) => {
    if (activeElement && elProps.isIcon) {
       const currentClasses = activeElement.className.split(' ');
       const otherClasses = currentClasses.filter(c => !c.startsWith('fa-') && c !== 'fas' && c !== 'far' && c !== 'fab');
       
       activeElement.className = `${newIconClass} ${otherClasses.join(' ')}`;
       setElProps(prev => ({ ...prev, iconClass: activeElement.className }));
       handleVisualChange();
    }
  };
  
  const updateImageAttribute = (attr: string, value: string) => {
      if (activeElement && activeElement instanceof HTMLImageElement) {
          if (attr === 'alt') activeElement.alt = value;
          setElProps(prev => ({ ...prev, [attr]: value }));
          handleVisualChange();
      }
  }

  const handleDeleteElement = () => {
    if (activeElement) {
      activeElement.remove();
      setActiveElement(null);
      handleVisualChange();
    }
  };
  
  // Helper to render sibling list for layer navigation
  const renderLayerNavigation = () => {
    if (!activeElement) return null;
    const parent = activeElement.parentElement;
    if (!parent || parent === containerRef.current) return null;
    
    // Get simple siblings array (convert to array to map)
    const siblings = Array.from(parent.children) as HTMLElement[];

    return (
      <div className="bg-slate-50 border-b border-slate-100 p-4">
        <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <Layers size={14} /> Structure / Layers
        </div>
        
        {/* Parent Button */}
        <button 
           onClick={() => setActiveElement(parent)}
           className="flex items-center gap-2 text-xs text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1.5 w-full rounded text-left mb-2 transition-colors border border-dashed border-slate-300"
        >
          <ArrowUpLeft size={12} />
          <span>Parent: <span className="font-mono">{parent.tagName}</span></span>
        </button>

        {/* Siblings List */}
        <div className="space-y-1 max-h-32 overflow-y-auto custom-scrollbar pr-1">
          {siblings.map((sib, idx) => {
             const isActive = sib === activeElement;
             let icon = <Box size={12} />;
             if (sib.tagName === 'IMG') icon = <ImageIcon size={12} />;
             if (sib.tagName.match(/^H\d$/)) icon = <Type size={12} />;
             if (sib.tagName === 'P' || sib.tagName === 'SPAN') icon = <TypeIcon size={12} />;
             
             // Try to find a name or class
             let name = sib.tagName;
             if (sib.id) name += `#${sib.id}`;
             else if (sib.classList.length > 0) name += `.${sib.classList[0]}`;

             return (
               <button
                 key={idx}
                 onClick={() => setActiveElement(sib as HTMLElement)}
                 className={`flex items-center gap-2 w-full text-xs px-2 py-1.5 rounded text-left truncate transition-colors ${isActive ? 'bg-indigo-100 text-indigo-700 font-medium' : 'hover:bg-slate-100 text-slate-600'}`}
               >
                 {icon}
                 <span className="truncate flex-1 font-mono text-[10px]">{name}</span>
                 {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>}
               </button>
             );
          })}
        </div>
      </div>
    );
  };

  const containerClass = isPresenting 
    ? "fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-auto" 
    : "flex flex-col md:flex-row h-full w-full max-w-[1920px] mx-auto";

  return (
    <div className={containerClass}>
      <input type="file" ref={fileInputRef} onChange={handleImageFileChange} accept="image/*" className="hidden" />
      
      {/* Inject User Styles */}
      <div dangerouslySetInnerHTML={{ __html: styles.join('\n') }} />

      {!isPresenting && (
        <style>{`
          .editor-canvas {
            min-height: 800px;
            height: auto !important;
            overflow: visible !important;
            position: relative;
          }
          .editor-canvas * {
             cursor: default;
          }
          .editor-canvas [contenteditable="true"] {
             cursor: text;
          }
        `}</style>
      )}

      {isPresenting && (
        <button 
          onClick={onExitPresentation}
          className="fixed top-4 right-4 z-[101] p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all backdrop-blur-md border border-white/20 shadow-lg group"
        >
          <X size={24} className="group-hover:scale-110 transition-transform"/>
        </button>
      )}

      {/* --- VISUAL EDITOR COLUMN --- */}
      <div className={`relative h-full overflow-y-auto custom-scrollbar flex-1 bg-slate-100/50 ${showCodePanel ? 'border-r border-slate-200' : ''}`}>
        
        {/* Floating Toolbar */}
        {!isPresenting && (
          <div className="sticky top-4 z-40 px-4 mb-6 flex justify-center pointer-events-none">
             <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200/60 p-1.5 flex flex-wrap items-center gap-1 pointer-events-auto transition-all hover:shadow-xl">
            {/* History */}
            <div className="flex gap-0.5">
              <button onClick={handleUndo} disabled={historyIndex <= 0} className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-30"><Undo size={18} /></button>
              <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-30"><Redo size={18} /></button>
            </div>
            <div className="w-px h-6 bg-slate-200 mx-1"></div>
            
            {/* Formatting - Basic */}
            <div className="flex gap-0.5">
              <button onClick={() => execCmd('bold')} className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md"><Bold size={18} /></button>
              <button onClick={() => execCmd('italic')} className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md"><Italic size={18} /></button>
            </div>
             <div className="w-px h-6 bg-slate-200 mx-1"></div>

            {/* Inserts */}
            <div className="flex gap-0.5 relative">
               <button onClick={triggerImageUpload} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md"><ImagePlus size={18} /></button>
               <button onClick={insertLink} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md"><LinkIcon size={18} /></button>
               <button onClick={insertTable} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md"><Table size={18} /></button>
               <button onClick={insertCallout} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md"><BoxSelect size={18} /></button>
               <button onClick={insertDivider} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md"><Minus size={18} /></button>
               {/* Quick Icon Insert (Toolbar) */}
               <div className="relative group">
                 <button className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md"><Smile size={18} /></button>
                 <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 grid grid-cols-6 gap-1 hidden group-hover:grid">
                   {COMMON_ICONS.slice(0, 12).map((icon, idx) => (
                     <button key={idx} onClick={() => insertIcon(icon.class)} className="aspect-square flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><i className={icon.class}></i></button>
                   ))}
                 </div>
               </div>
            </div>
             <div className="w-px h-6 bg-slate-200 mx-1"></div>

             {/* Code Toggle */}
            <button
              onClick={() => setShowCodePanel(!showCodePanel)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ml-1 text-xs font-semibold uppercase tracking-wider ${showCodePanel ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
            >
               {showCodePanel ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
               <span className="hidden sm:inline">Code</span>
            </button>
            </div>
          </div>
        )}

        {/* The Canvas */}
        <div 
          ref={containerRef}
          onClick={handleContainerClick}
          className={`
            outline-none editor-canvas transition-all duration-300 mx-auto
            ${isPresenting 
              ? 'bg-white shadow-2xl scale-[1] origin-center' 
              : 'bg-white shadow-2xl shadow-slate-300/50 p-8 md:p-12 rounded-sm border border-slate-100 w-full max-w-[1024px] mb-20'}
          `}
          style={isPresenting ? { margin: 'auto' } : {}}
        />

        {/* Legacy Float Menu for Image Replacement (Optional but kept for quick replace) */}
        {!isPresenting && activeImage && imgMenuPos && (
          <div className="absolute z-50 bg-slate-900 text-white rounded-xl shadow-xl p-2 flex items-center gap-2 animate-in fade-in zoom-in duration-200" style={{ top: imgMenuPos.top, left: imgMenuPos.left }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => { setActiveImage(activeImage); fileInputRef.current?.click() }} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold"><RefreshCw size={14} />Replace Image</button>
          </div>
        )}
      </div>

      {/* --- PROPERTIES PANEL (Right Side) --- */}
      {activeElement && !isPresenting && (
        <div className="w-80 shrink-0 h-full bg-white border-l border-slate-200 flex flex-col shadow-xl z-20 animate-in slide-in-from-right duration-200">
           {/* Header */}
           <div className="h-14 flex items-center gap-3 px-5 border-b border-slate-100 bg-slate-50/50 flex-none">
             <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                {elProps.isIcon ? <Smile size={18} /> : elProps.isImage ? <ImageIcon size={18} /> : <Info size={18} />}
             </div>
             <div>
               <h3 className="text-sm font-bold text-slate-800">Properties</h3>
               <p className="text-[10px] text-slate-500 font-mono uppercase">{elProps.tagName}</p>
             </div>
             <button onClick={() => setActiveElement(null)} className="ml-auto text-slate-400 hover:text-slate-600"><X size={16} /></button>
           </div>
           
           {/* Structure / Layers Navigation */}
           {renderLayerNavigation()}

           <div className="flex-1 overflow-y-auto p-5 space-y-6">
              
              {/* IMAGE SETTINGS SECTION */}
              {elProps.isImage && (
                <div className="space-y-4">
                  {/* Preview & Upload */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                     <div className="aspect-video w-full bg-slate-200 rounded-lg mb-3 overflow-hidden flex items-center justify-center border border-slate-300">
                        {elProps.src ? (
                          <img src={elProps.src} alt="Preview" className="max-w-full max-h-full object-contain" />
                        ) : (
                          <ImageIcon className="text-slate-400" />
                        )}
                     </div>
                     <button 
                       onClick={() => fileInputRef.current?.click()}
                       className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                     >
                       <RefreshCw size={14} /> Replace Image
                     </button>
                  </div>

                   {/* Dimensions */}
                   <div>
                     <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider flex items-center gap-2">
                       <Scaling size={12} /> Dimensions
                     </label>
                     <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-600">Width</span>
                            <span className="font-mono text-slate-400">{elProps.width}</span>
                          </div>
                          <input 
                            type="range" 
                            min="10" 
                            max="100" 
                            value={parseInt(elProps.width) || 100} 
                            onChange={(e) => updateElementStyle('width', `${e.target.value}%`)}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" 
                          />
                        </div>
                        <div>
                           <label className="block text-xs text-slate-600 mb-1">Border Radius</label>
                           <input 
                              type="text" 
                              value={elProps.borderRadius} 
                              onChange={(e) => updateElementStyle('borderRadius', e.target.value)}
                              className="w-full h-9 px-3 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              placeholder="0px or 50%"
                            />
                        </div>
                     </div>
                   </div>

                   {/* Metadata */}
                   <div>
                     <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider flex items-center gap-2">
                       <FileImage size={12} /> Metadata
                     </label>
                     <div>
                        <label className="block text-xs text-slate-600 mb-1">Alt Text</label>
                        <input 
                          type="text" 
                          value={elProps.alt} 
                          onChange={(e) => updateImageAttribute('alt', e.target.value)}
                          className="w-full h-9 px-3 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="Image description..."
                        />
                     </div>
                   </div>
                </div>
              )}

              {/* ICON SELECTOR SECTION (Only visible if element is Icon) */}
              {elProps.isIcon && (
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                   <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                     <Smile size={14} /> Change Icon
                   </div>
                   <div className="grid grid-cols-6 gap-2">
                      {COMMON_ICONS.map((icon, idx) => (
                        <button 
                          key={idx} 
                          onClick={() => updateIconClass(icon.class)} 
                          className={`aspect-square flex items-center justify-center rounded-lg transition-all ${elProps.iconClass.includes(icon.class.split(' ')[1]) ? 'bg-indigo-100 text-indigo-600 ring-2 ring-indigo-500 ring-offset-1' : 'bg-white border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-500'}`}
                          title={icon.label}
                        >
                          <i className={icon.class}></i>
                        </button>
                      ))}
                   </div>
                </div>
              )}

              {/* CONTENT SECTION (Hidden for Icons/Images to prevent breaking markup) */}
              {!elProps.isIcon && !elProps.isImage && (
                <div>
                  <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <TypeIcon size={14} /> Content
                  </div>
                  <textarea 
                      value={elProps.textContent}
                      onChange={(e) => updateElementContent(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-24"
                      placeholder="Element content..."
                  />
                </div>
              )}

              {/* APPEARANCE SECTION */}
              <div>
                 <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                   <Palette size={14} /> Appearance
                 </div>
                 
                 <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Text/Icon Color (Hidden for Images usually, unless masking, but keeping simpler) */}
                    {!elProps.isImage && (
                      <div>
                        <label className="block text-xs text-slate-500 mb-1.5">{elProps.isIcon ? 'Icon Color' : 'Text Color'}</label>
                        <div className="flex items-center gap-2 h-10 w-full border border-slate-200 rounded-lg px-2 bg-white focus-within:ring-2 focus-within:ring-indigo-500">
                          <input type="color" value={elProps.color} onChange={(e) => updateElementStyle('color', e.target.value)} className="w-6 h-6 rounded cursor-pointer border-none p-0" />
                          <span className="text-xs font-mono text-slate-600">{elProps.color}</span>
                        </div>
                      </div>
                    )}
                    {/* Background */}
                    <div>
                      <label className="block text-xs text-slate-500 mb-1.5">Background</label>
                      <div className="flex items-center gap-2 h-10 w-full border border-slate-200 rounded-lg px-2 bg-white focus-within:ring-2 focus-within:ring-indigo-500">
                         <input type="color" value={elProps.backgroundColor} onChange={(e) => updateElementStyle('backgroundColor', e.target.value)} className="w-6 h-6 rounded cursor-pointer border-none p-0" />
                         <span className="text-xs font-mono text-slate-600">{elProps.backgroundColor}</span>
                      </div>
                    </div>
                 </div>

                 {/* Font/Icon Size */}
                 {!elProps.isImage && (
                   <div className="mb-4">
                      <label className="block text-xs text-slate-500 mb-1.5">{elProps.isIcon ? 'Icon Size' : 'Font Size'}</label>
                      <input 
                        type="text" 
                        value={elProps.fontSize} 
                        onChange={(e) => updateElementStyle('fontSize', e.target.value)}
                        className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                   </div>
                 )}

                 {/* Text Align - Hide for Icons usually, but can be useful if wrapper */}
                 {!elProps.isIcon && !elProps.isImage && (
                   <div className="mb-4">
                      <label className="block text-xs text-slate-500 mb-1.5">Text Align</label>
                      <div className="flex bg-slate-100 p-1 rounded-lg">
                         {[
                           { icon: AlignLeft, val: 'left' }, 
                           { icon: AlignCenter, val: 'center' }, 
                           { icon: AlignRight, val: 'right' }, 
                           { icon: AlignJustify, val: 'justify' }
                         ].map((item) => (
                           <button 
                             key={item.val}
                             onClick={() => updateElementStyle('textAlign', item.val)}
                             className={`flex-1 h-8 flex items-center justify-center rounded-md transition-all ${elProps.textAlign === item.val ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                           >
                             <item.icon size={16} />
                           </button>
                         ))}
                      </div>
                   </div>
                 )}

                 {/* Padding */}
                 <div className="mb-4">
                    <label className="block text-xs text-slate-500 mb-1.5">Padding</label>
                    <input 
                      type="text" 
                      value={elProps.padding} 
                      onChange={(e) => updateElementStyle('padding', e.target.value)}
                      className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                 </div>
              </div>
           </div>
           
           {/* Footer Action */}
           <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex-none">
             <button 
               onClick={handleDeleteElement}
               className="w-full py-2.5 px-4 bg-white border border-red-200 text-red-600 rounded-lg font-medium text-sm hover:bg-red-50 hover:border-red-300 transition-all flex items-center justify-center gap-2 shadow-sm"
             >
               <Trash2 size={16} />
               Delete Element
             </button>
           </div>
        </div>
      )}

      {/* --- CODE PANEL COLUMN --- */}
      {showCodePanel && !isPresenting && (
        <div className="w-full md:w-[35%] lg:w-[450px] shrink-0 h-full bg-slate-900 shadow-2xl flex flex-col border-l border-slate-800 animate-in slide-in-from-right duration-300 z-50">
           <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/50">
             <div className="flex items-center gap-2 text-slate-400">
               <Code size={16} />
               <span className="text-xs font-bold uppercase tracking-wider">Source Code</span>
             </div>
             <button onClick={() => setShowCodePanel(false)} className="text-slate-500 hover:text-slate-300"><X size={16} /></button>
           </div>
           <textarea
             value={sourceCode}
             onChange={handleCodeChange}
             onBlur={handleCodeBlur}
             className="flex-1 w-full p-4 bg-slate-900 text-slate-300 font-mono text-sm focus:outline-none resize-none code-editor overflow-auto"
             spellCheck={false}
           />
           <div className="p-2 bg-slate-950 text-[10px] text-slate-500 text-center">
             Edits sync automatically
           </div>
        </div>
      )}

    </div>
  );
};

export default HtmlEditor;