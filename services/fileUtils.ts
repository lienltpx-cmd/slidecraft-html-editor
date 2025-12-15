import { ProcessedHtml, ScriptData } from '../types';

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsText(file);
  });
};

export const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
};

export const parseHtmlFile = (htmlString: string): ProcessedHtml => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');

  // Extract Styles
  const styleTags = Array.from(doc.querySelectorAll('style')).map(s => s.outerHTML);
  const linkTags = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')).map(l => l.outerHTML);
  
  // Extract Scripts (External and Inline)
  const scripts: ScriptData[] = [];
  doc.querySelectorAll('script').forEach(s => {
    // Skip the Tailwind CDN we inject ourselves if it's there, to avoid double loading issues, 
    // but generally we keep everything else.
    if (!s.src.includes('tailwindcss')) {
      scripts.push({
        src: s.getAttribute('src') || undefined,
        content: s.innerHTML,
        type: s.getAttribute('type') || undefined
      });
    }
    s.remove();
  });
  
  // If the user uploaded a raw fragment (just divs), doc.body.innerHTML wraps it.
  // If it's a full HTML file, this correctly grabs the body contents.
  const bodyContent = doc.body.innerHTML || htmlString;

  return {
    bodyContent,
    styles: [...linkTags, ...styleTags],
    scripts
  };
};

export const downloadHtml = (contentHtml: string, originalStyles: string[], scripts: ScriptData[]) => {
  // Reconstruct scripts strings
  const scriptTags = scripts.map(s => {
    if (s.src) {
      return `<script src="${s.src}" ${s.type ? `type="${s.type}"` : ''}></script>`;
    }
    return `<script ${s.type ? `type="${s.type}"` : ''}>${s.content}</script>`;
  }).join('\n');

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edited Slide</title>
    ${originalStyles.join('\n')}
</head>
<body>
    ${contentHtml}
    
    <!-- Restored Scripts -->
    ${scriptTags}
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `slide-edited-${new Date().getTime()}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};