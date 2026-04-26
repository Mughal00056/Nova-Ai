import React, { useMemo, useState, useEffect } from 'react';
import { FileNode } from '../types';
import { Play, RotateCcw, PanelRightClose, ExternalLink, Bug, Terminal as TerminalIcon } from 'lucide-react';

interface PreviewProps {
  files: FileNode[];
  onClose: () => void;
}

export default function Preview({ files, onClose }: PreviewProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [showConsole, setShowConsole] = useState(false);

  const previewUrl = useMemo(() => {
    const htmlFile = files.find(f => f.name === 'index.html');
    const isMarkdown = files.find(f => f.name.endsWith('.md'));
    
    // Fallback for no index.html but other files
    if (!htmlFile && !isMarkdown) return null;

    let content = htmlFile?.content || '';

    // If it's a React project (has App.jsx or similar)
    const hasReact = files.some(f => f.name.endsWith('.jsx') || f.name.endsWith('.tsx'));

    if (hasReact) {
      content = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
          <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
          <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            ${files.filter(f => f.name.endsWith('.css')).map(f => f.content).join('\n')}
          </style>
        </head>
        <body>
          <div id="root"></div>
          <script type="text/babel">
            window.onerror = function(msg, url, line) {
              window.parent.postMessage({ type: 'error', data: msg + ' (line ' + line + ')' }, '*');
            };
            console.log = function(...args) {
              window.parent.postMessage({ type: 'log', data: args.join(' ') }, '*');
            };

            ${files.filter(f => f.name.endsWith('.jsx') || f.name.endsWith('.tsx') || f.name.endsWith('.js')).map(f => {
              if (f.name === 'App.jsx' || f.name === 'App.js' || f.name === 'index.js') {
                return f.content;
              }
              // Helper to define components globally if they are in subdirectories
              return `/* ${f.name} */\n${f.content}`;
            }).join('\n')}

            const rootElement = document.getElementById('root');
            if (window.App) {
              const root = ReactDOM.createRoot(rootElement);
              root.render(<App />);
            } else {
               rootElement.innerHTML = '<div style="color:red; padding:20px;">Error: No App component found. Make sure you define function App() in App.jsx</div>';
            }
          </script>
        </body>
        </html>
      `;
    } else if (isMarkdown && !htmlFile) {
        content = `
          <!DOCTYPE html>
          <html>
          <head>
            <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.2.0/github-markdown-dark.min.css">
            <style>
              body { background: #0d1117; padding: 40px; }
              .markdown-body { max-width: 800px; margin: 0 auto; background: transparent; }
            </style>
          </head>
          <body class="markdown-body">
            <div id="content"></div>
            <script>
              document.getElementById('content').innerHTML = marked.parse(\`${isMarkdown.content?.replace(/`/g, '\\`').replace(/\${/g, '\\${')}\`);
            </script>
          </body>
          </html>
        `;
    } else {
      // Normal HTML resolution
      files.filter(f => f.type === 'file').forEach(f => {
        if (f.name.endsWith('.css')) {
          content = content.replace('</head>', `<style>${f.content}</style></head>`);
        }
        if (f.name.endsWith('.js')) {
          content = content.replace('</body>', `<script>${f.content}</script></body>`);
        }
      });
    }

    const blob = new Blob([content], { type: 'text/html' });
    return URL.createObjectURL(blob);
  }, [files]);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data.type === 'log') {
        setLogs(prev => [...prev.slice(-49), e.data.data]);
      } else if (e.data.type === 'error') {
        setLogs(prev => [...prev.slice(-49), `ERROR: ${e.data.data}`]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#0d1117] border-l border-[#30363d]">
      <div className="bg-[#161b22] border-b border-[#30363d] p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Play size={14} className="text-[#3fb950]" />
          <span className="text-[10px] font-bold text-[#8b949e] uppercase tracking-widest">Live View</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowConsole(!showConsole)}
            className={cn("p-1.5 rounded transition-colors", showConsole ? "text-[#58a6ff] bg-[#58a6ff]/10" : "text-zinc-500 hover:text-zinc-300")}
          >
            <Bug size={14} />
          </button>
          <button className="text-zinc-500 hover:text-zinc-300 p-1.5"><RotateCcw size={14} /></button>
          <button onClick={onClose} className="text-zinc-500 hover:text-red-400 p-1.5">
            <PanelRightClose size={16} />
          </button>
        </div>
      </div>
      
      <div className="flex-1 relative bg-white">
        {previewUrl ? (
          <iframe 
            src={previewUrl} 
            className="w-full h-full border-none" 
            title="App Preview"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-[#8b949e] text-center p-8 bg-[#0d1117]">
             <RotateCcw size={48} className="mb-4 opacity-20 animate-spin-slow" />
             <p className="text-sm font-medium">Waiting for runnable code...</p>
             <p className="text-[10px] uppercase mt-2 opacity-50">Create index.html or App.jsx to preview</p>
          </div>
        )}
      </div>

      {showConsole && (
        <div className="h-32 bg-[#090c10] border-t border-[#30363d] flex flex-col font-mono text-[10px]">
          <div className="px-3 py-1 bg-[#161b22] border-b border-[#30363d] flex justify-between items-center text-[#8b949e]">
            <span className="flex items-center gap-1"><TerminalIcon size={10} /> CONSOLE</span>
            <button onClick={() => setLogs([])} className="hover:text-white uppercase">Clear</button>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {logs.length === 0 ? (
              <div className="text-zinc-700 italic">No console logs yet...</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className={cn(
                  "py-0.5 border-b border-zinc-900/50",
                  log.startsWith('ERROR') ? "text-red-400" : "text-zinc-400"
                )}>
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { cn } from '../lib/utils';
