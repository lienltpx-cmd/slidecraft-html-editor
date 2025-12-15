export interface ScriptData {
  src?: string;
  content?: string;
  type?: string;
}

export interface ProcessedHtml {
  bodyContent: string;
  styles: string[];
  scripts: ScriptData[];
}

export enum EditorMode {
  VIEW = 'VIEW',
  EDIT = 'EDIT'
}

export interface SelectionData {
  text: string;
  range: Range | null;
}