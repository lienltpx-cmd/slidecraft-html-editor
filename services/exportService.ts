import { ScriptData } from '../types';

// --- HTML Export ---
export const exportAsHtml = (contentHtml: string, originalStyles: string[], scripts: ScriptData[]) => {
  const scriptTags = scripts.map(s => {
    if (s.src) return `<script src="${s.src}" ${s.type ? `type="${s.type}"` : ''}></script>`;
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
    ${scriptTags}
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html' });
  downloadBlob(blob, `slide-${Date.now()}.html`);
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};