import React, { useEffect, useRef } from 'react';
import Editor, { useMonaco } from '@monaco-editor/react';
import { FileNode } from '../types';
import { Save, Copy, Scissors, Trash, ChevronUp, ChevronDown, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface MonacoEditorProps {
  file: FileNode | null;
  onContentChange: (id: string, content: string) => void;
  onSave: (id: string) => void;
}

const SYMBOLS = ['{', '}', '(', ')', '[', ']', ';', ':', '=', '>', '<', '/', '\\', '"', "'", '`', '#', '@', '!', '?', '&', '|', '~', '^', '%', '$', '*', '+', '-'];

export default function MonacoEditor({ file, onContentChange, onSave }: MonacoEditorProps) {
  const monaco = useMonaco();
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (monaco) {
      // @ts-ignore - Monaco types can be tricky
      const ts = monaco.languages.typescript;
      if (ts) {
        ts.typescriptDefaults.setCompilerOptions({
          jsx: 1, // JsxEmit.React
          jsxFactory: 'React.createElement',
          reactNamespace: 'React',
          allowJs: true,
          target: 99, // ScriptTarget.ESNext
        });
      }
    }
  }, [monaco]);

  const handleEditorDidMount = (editor: any, monacoInstance: any) => {
    editorRef.current = editor;
    
    // Custom keybindings
    // @ts-ignore
    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS, () => {
      if (file) onSave(file.id);
    });
  };

  const insertSymbol = (symbol: string) => {
    if (!editorRef.current) return;
    const selection = editorRef.current.getSelection();
    const id = { major: 1, minor: 1 };
    const text = symbol;
    const op = { identifier: id, range: selection, text: text, forceMoveMarkers: true };
    editorRef.current.executeEdits("my-source", [op]);
    editorRef.current.focus();
  };

  if (!file) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0d1117] text-[#8b949e]">
        <div className="w-16 h-16 bg-[#161b22] rounded-full flex items-center justify-center mb-4 border border-[#30363d]">
          <Box size={32} className="opacity-20" />
        </div>
        <p className="text-sm font-medium">Select a file to begin coding</p>
        <p className="text-[10px] uppercase tracking-widest mt-2 opacity-50">Nova IDE Environment</p>
      </div>
    );
  }

  const getLanguage = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'js': case 'jsx': return 'javascript';
      case 'ts': case 'tsx': return 'typescript';
      case 'css': return 'css';
      case 'html': return 'html';
      case 'json': return 'json';
      case 'md': return 'markdown';
      case 'py': return 'python';
      default: return 'plaintext';
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full relative">
      {/* Mobile Symbols Bar */}
      <div className="h-8 bg-[#161b22] border-b border-[#30363d] flex items-center gap-1 px-1 overflow-x-auto scrollbar-hide shrink-0 z-10">
        {SYMBOLS.map(s => (
          <button 
            key={s}
            onClick={() => insertSymbol(s)}
            className="h-6 min-w-[28px] flex items-center justify-center bg-[#21262d] hover:bg-[#30363d] rounded text-[#c9d1d9] text-[10px] font-mono border border-[#30363d]"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="flex-1 relative overflow-hidden">
        <Editor
          theme="vs-dark"
          language={getLanguage(file.name)}
          value={file.content || ''}
          onChange={(value) => onContentChange(file.id, value || '')}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: true, side: 'right', size: 'proportional' },
            fontSize: 14,
            fontFamily: '"JetBrains Mono", monospace',
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            readOnly: false,
            automaticLayout: true,
            padding: { top: 12 },
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            lineHeight: 20,
            renderLineHighlight: 'all',
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
            }
          }}
          loading={<div className="bg-[#0d1117] h-full w-full animate-pulse" />}
        />
      </div>

      {/* Floating Save FAB for Mobile */}
      {file.isUnsaved && (
        <button 
          onClick={() => onSave(file.id)}
          className="absolute bottom-6 right-6 w-12 h-12 bg-[#238636] hover:bg-[#2ea043] rounded-full shadow-2xl flex items-center justify-center text-white z-50 transition-transform active:scale-95"
        >
          <Save size={20} />
        </button>
      )}
    </div>
  );
}

// Importing icons that weren't there but might be needed
import { Box } from 'lucide-react';
