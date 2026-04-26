import React, { useState } from 'react';
import { 
  Files, 
  Search, 
  Github, 
  MessageSquare, 
  Settings,
  ChevronRight,
  ChevronDown,
  FileCode,
  FolderOpen,
  FolderSearch,
  Plus,
  FolderPlus,
  Trash2,
  Edit2,
  Box,
  Layers,
  Layout,
  Globe,
  Database,
  Cloud,
  Code2,
  Download,
  Upload,
  RefreshCw
} from 'lucide-react';
import { cn, generateId } from '../lib/utils';
import { SidebarTab, FileNode } from '../types';

interface SidebarProps {
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  files: FileNode[];
  activeFileId: string | null;
  onFileSelect: (fileId: string) => void;
  onAddFile: (name: string, parentId: string | null, type: 'file' | 'folder', content?: string) => void;
  onAddFolder: (parentId: string | null) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onToggleFolder: (id: string) => void;
  onExport: () => void;
  onImport: () => void;
  onNewProject: (type: string) => void;
}

const FILE_ICONS: Record<string, { icon: any; color: string }> = {
  js: { icon: FileCode, color: 'text-yellow-500' },
  jsx: { icon: FileCode, color: 'text-yellow-400' },
  ts: { icon: FileCode, color: 'text-blue-500' },
  tsx: { icon: FileCode, color: 'text-blue-400' },
  html: { icon: Globe, color: 'text-orange-500' },
  css: { icon: Code2, color: 'text-blue-300' },
  json: { icon: Box, color: 'text-zinc-400' },
  md: { icon: FileCode, color: 'text-zinc-300' },
  py: { icon: FileCode, color: 'text-green-500' },
};

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  files, 
  activeFileId,
  onFileSelect, 
  onAddFile, 
  onAddFolder,
  onDelete,
  onRename,
  onToggleFolder,
  onExport,
  onImport,
  onNewProject
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    return FILE_ICONS[ext] || { icon: FileCode, color: 'text-zinc-500' };
  };

  const renderFileTree = (parentId: string | null = 'root', depth = 0) => {
    return files
      .filter(f => f.parentId === parentId)
      .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'folder' ? -1 : 1))
      .map(file => {
        const { icon: Icon, color } = getFileIcon(file.name);
        return (
          <div key={file.id}>
            <div 
              className={cn(
                "flex items-center group cursor-pointer hover:bg-[#2b3137] py-1 pr-2 transition-colors",
                activeTab === 'explorer' && "select-none"
              )}
              onClick={() => file.type === 'folder' ? onToggleFolder(file.id) : onFileSelect(file.id)}
              style={{ paddingLeft: `${depth * 12 + 12}px` }}
            >
              <div className="flex items-center flex-1 min-w-0 gap-1.5">
                {file.type === 'folder' && (
                  file.isOpen ? <ChevronDown size={14} className="text-[#8b949e]" /> : <ChevronRight size={14} className="text-[#8b949e]" />
                )}
                {file.type === 'folder' ? (
                  <FolderOpen size={14} className="text-[#58a6ff]" />
                ) : (
                  <Icon size={14} className={color} />
                )}
                <span className="text-xs truncate text-[#c9d1d9]">{file.name}</span>
              </div>
              
              <div className="hidden group-hover:flex items-center gap-1 opacity-60">
                {file.type === 'folder' && (
                  <button onClick={(e) => { e.stopPropagation(); const name = prompt('File name:'); if(name) onAddFile(name, file.id, 'file'); }} className="hover:text-white"><Plus size={12} /></button>
                )}
                <button onClick={(e) => { e.stopPropagation(); const name = prompt('New name:', file.name); if(name) onRename(file.id, name); }} className="hover:text-white"><Edit2 size={12} /></button>
                <button onClick={(e) => { e.stopPropagation(); if(confirm('Delete?')) onDelete(file.id); }} className="hover:text-red-400"><Trash2 size={12} /></button>
              </div>
            </div>
            {file.type === 'folder' && file.isOpen && renderFileTree(file.id, depth + 1)}
          </div>
        );
      });
  };

  const templates = [
    { name: 'React App', icon: Box, type: 'react' },
    { name: 'Vanilla JS', icon: Globe, type: 'vanilla' },
    { name: 'Flask App', icon: Cloud, type: 'flask' },
    { name: 'Portfolio', icon: Layout, type: 'portfolio' },
    { name: 'Firebase', icon: Database, type: 'firebase' },
  ];

  return (
    <div className="flex h-full bg-[#0d1117]">
      {/* Activity Bar */}
      <div className="w-12 bg-[#161b22] border-r border-[#30363d] flex flex-col items-center py-4 gap-4">
        {[
          { icon: Files, id: 'explorer' },
          { icon: Search, id: 'search' },
          { icon: Github, id: 'github' },
          { icon: MessageSquare, id: 'ai' },
          { icon: Layers, id: 'layers' },
        ].map(({ icon: Icon, id }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as SidebarTab)}
            className={cn(
              "p-2 rounded-md transition-all relative group",
              activeTab === id ? "text-white" : "text-[#8b949e] hover:text-[#c9d1d9]"
            )}
          >
            {activeTab === id && <div className="absolute left-0 top-1 bottom-1 w-0.5 bg-[#f78166] rounded-full" />}
            <Icon size={22} strokeWidth={1.5} />
            <div className="absolute left-14 bg-[#30363d] text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
              {id.toUpperCase()}
            </div>
          </button>
        ))}
        <div className="mt-auto flex flex-col gap-4 mb-2">
          <button 
            onClick={() => setActiveTab('settings')}
            className={cn(
              "p-2 transition-all",
              activeTab === 'settings' ? "text-white" : "text-[#8b949e] hover:text-[#c9d1d9]"
            )}
          >
            <Settings size={22} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Pane Content */}
      <div className="w-60 flex flex-col bg-[#0d1117]">
        <div className="p-3 uppercase text-[10px] font-bold text-[#8b949e] tracking-widest flex justify-between items-center bg-[#0d1117]">
          {activeTab}
          <div className="flex gap-2">
            {activeTab === 'explorer' && (
              <>
                <button onClick={() => { const name = prompt('File name:'); if(name) onAddFile(name, 'root', 'file'); }} className="hover:text-white p-0.5" title="New File"><Plus size={14} /></button>
                <button onClick={() => onAddFolder('root')} className="hover:text-white p-0.5" title="New Folder"><FolderPlus size={14} /></button>
                <button onClick={onExport} className="hover:text-white p-0.5" title="Export ZIP"><Download size={14} /></button>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {activeTab === 'explorer' && (
            <div className="py-2">
              {renderFileTree()}
            </div>
          )}

          {activeTab === 'search' && <SearchPanel files={files} onFileSelect={onFileSelect} />}

          {activeTab === 'github' && (
            <div className="p-4 flex flex-col gap-4">
              <div className="bg-[#161b22] border border-[#30363d] rounded p-3">
                <p className="text-xs font-bold mb-2">SOURCE CONTROL</p>
                <div className="flex flex-col gap-2">
                   <input type="text" placeholder="Commit message" className="bg-[#0d1117] border border-[#30363d] rounded p-1.5 text-xs" />
                   <button className="bg-[#238636] text-white text-xs py-1.5 rounded font-bold hover:bg-[#2ea043]">Commit & Push</button>
                </div>
              </div>
              <div className="text-[10px] text-[#8b949e] uppercase font-bold px-1 mt-2">Remote Changes</div>
              <button className="flex items-center justify-between w-full p-2 hover:bg-[#161b22] rounded text-xs">
                <span>Pull from main</span>
                <RefreshCw size={12} className="text-[#58a6ff]" />
              </button>
            </div>
          )}

          {activeTab === 'layers' && (
            <div className="p-4 flex flex-col gap-4">
              <p className="text-[10px] font-bold text-[#8b949e] uppercase">New Project</p>
              <div className="grid grid-cols-1 gap-2">
                {templates.map(tmp => (
                  <button 
                    key={tmp.type}
                    onClick={() => onNewProject(tmp.type)}
                    className="flex items-center gap-3 p-3 bg-[#161b22] border border-[#30363d] rounded-lg hover:border-[#58a6ff] transition-all text-left group"
                  >
                    <div className="p-2 bg-[#0d1117] rounded group-hover:bg-[#58a6ff]/10">
                      <tmp.icon size={18} className="text-[#58a6ff]" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{tmp.name}</div>
                      <div className="text-[10px] text-[#8b949e]">Boilerplate setup</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <AiPanel 
              selectedFile={files.find(f => f.id === activeFileId) || null} 
              onCodeInjected={(code) => {
                if (activeFileId) onAddFile('ai-suggested.js', 'root', 'file', code);
              }} 
            />
          )}

          {activeTab === 'settings' && (
            <div className="p-4 flex flex-col gap-4">
               <div>
                  <label className="text-[10px] font-bold text-[#8b949e] uppercase block mb-2">Theme</label>
                  <select className="w-full bg-[#0d1117] border border-[#30363d] rounded p-1.5 text-xs text-white">
                    <option>GitHub Dark Default</option>
                    <option>GitHub Dark Dimmed</option>
                    <option>GitHub Light</option>
                    <option>Monokai</option>
                  </select>
               </div>
               <div>
                  <label className="text-[10px] font-bold text-[#8b949e] uppercase block mb-2">Font Size</label>
                  <input type="range" min="10" max="24" className="w-full" />
               </div>
               <div className="h-[1px] bg-[#30363d] my-2" />
               <button className="text-red-400 text-xs text-left p-1 hover:bg-red-900/20 rounded">Reset Database</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { askAI } from '../services/geminiService';

function SearchPanel({ files, onFileSelect }: { files: FileNode[], onFileSelect: (id: string) => void }) {
  const [query, setQuery] = useState('');
  
  const results = useMemo(() => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return files.filter(f => 
      f.type === 'file' && 
      (f.name.toLowerCase().includes(lowerQuery) || f.content?.toLowerCase().includes(lowerQuery))
    );
  }, [files, query]);

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-2.5 text-[#8b949e]" />
        <input 
          type="text" 
          placeholder="Search keywords..." 
          className="w-full bg-[#0d1117] border border-[#30363d] rounded py-1.5 pl-9 pr-3 text-xs focus:border-[#58a6ff] outline-none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {query && results.length === 0 && (
          <div className="text-[10px] text-[#8b949e] italic text-center py-8">No results found for "{query}"</div>
        )}
        {results.map(file => (
          <button 
            key={file.id} 
            onClick={() => onFileSelect(file.id)}
            className="w-full p-2 bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] rounded text-left transition-colors group"
          >
            <div className="text-[10px] font-bold text-[#58a6ff] mb-1">{file.name}</div>
            <div className="text-[10px] text-[#8b949e] line-clamp-2 italic opacity-60 group-hover:opacity-100 transition-opacity">
              {file.content?.substring(0, 100).replace(/\n/g, ' ')}...
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
function AiPanel({ selectedFile, onCodeInjected }: { selectedFile: FileNode | null, onCodeInjected: (code: string) => void }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<{ role: string, content: string }[]>([]);

  const handleAsk = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    const userMsg = { role: 'user', content: prompt };
    setHistory(prev => [...prev, userMsg]);
    const currentPrompt = prompt;
    setPrompt('');
    
    try {
      const response = await askAI(currentPrompt, selectedFile?.content);
      setHistory(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (err: any) {
      setHistory(prev => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 flex flex-col h-full gap-4 overflow-hidden">
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-hide">
        {history.length === 0 && (
          <div className="bg-[#58a6ff]/10 border border-[#58a6ff]/30 p-3 rounded-lg shadow-sm">
            <p className="text-xs text-[#58a6ff] font-bold mb-1">NOVA AI ASSISTANT</p>
            <p className="text-[10px] text-[#8b949e] leading-relaxed">
              Powered by Nova Brain. Ask me to generate components, fix bugs, or explain code from the active file.
            </p>
          </div>
        )}
        {history.map((msg, i) => (
          <div key={i} className={cn(
            "p-2 rounded text-xs animate-in fade-in slide-in-from-bottom-2 duration-300",
            msg.role === 'user' ? "bg-[#161b22] border border-[#30363d] ml-4" : "bg-[#58a6ff]/10 border border-[#58a6ff]/20 mr-4"
          )}>
            <div className="font-bold mb-1 text-[10px] opacity-50 uppercase tracking-tighter">{msg.role}</div>
            <div className="whitespace-pre-wrap leading-normal font-sans text-[#c9d1d9]">{msg.content}</div>
            {msg.role === 'assistant' && (
              <button 
                onClick={() => {
                  const codeMatch = msg.content.match(/```(?:\w+)?\n([\s\S]*?)```/);
                  if (codeMatch) onCodeInjected(codeMatch[1]);
                }}
                className="mt-2 flex items-center gap-1 text-[10px] text-[#58a6ff] hover:text-[#79c0ff] transition-colors"
              >
                <Plus size={10} />
                Inject code to project
              </button>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#58a6ff] rounded-full animate-bounce" />
            <div className="w-1.5 h-1.5 bg-[#58a6ff] rounded-full animate-bounce [animation-delay:0.2s]" />
            <div className="w-1.5 h-1.5 bg-[#58a6ff] rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        )}
      </div>
      
      <div className="shrink-0 flex flex-col gap-2 pt-2 border-t border-[#30363d]">
        <textarea 
          placeholder="Ask Nova AI..." 
          className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-xs h-20 resize-none focus:border-[#58a6ff] transition-colors outline-none"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleAsk();
            }
          }}
          disabled={loading}
        />
        <button 
          onClick={handleAsk}
          disabled={loading || !prompt.trim()}
          className="bg-[#58a6ff] text-[#0d1117] font-bold text-xs py-2 rounded disabled:opacity-50 transition-all hover:bg-[#79c0ff] active:scale-[0.98]"
        >
          {loading ? 'Analyzing Workspace...' : 'Send Message'}
        </button>
      </div>
    </div>
  );
}
