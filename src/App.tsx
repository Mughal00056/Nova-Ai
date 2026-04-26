import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Terminal as TerminalIcon, 
  Github, 
  Sparkles,
  Command,
  HelpCircle,
  Layout,
  Plus,
  Settings,
  Search,
  MessageSquare,
  FileCode,
  Box,
  Layers,
  ChevronRight,
  Menu,
  X,
  Share2,
  Download,
  RotateCcw
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import MonacoEditor from './components/MonacoEditor';
import Terminal from './components/Terminal';
import Preview from './components/Preview';
import { useFileSystem } from './hooks/useFileSystem';
import { SidebarTab, FileNode } from './types';
import { cn } from './lib/utils';

import { TEMPLATES } from './lib/templates';
import { generateId } from './lib/utils';

export default function App() {
  const { 
    files, 
    addFile, 
    updateFileContent, 
    deleteFile, 
    renameFile, 
    toggleFolder, 
    saveFile,
    activeFileId,
    setActiveFileId,
    openFileIds,
    openFile,
    closeFile,
    exportAsZip,
    setFiles
  } = useFileSystem();

  const [activeTab, setActiveTab] = useState<SidebarTab>('explorer');
  const [showTerminal, setShowTerminal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const selectedFile = files.find(f => f.id === activeFileId) || null;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleCreateProject = useCallback((type: string) => {
    const projectName = prompt('Project Name:', `my-${type}-app`) || 'my-project';
    const templateFiles = (TEMPLATES as any)[type] || [];
    
    if (confirm(`This will clear current files and create a new ${type} project. Continue?`)) {
      const rootId = 'root';
      const newFiles: FileNode[] = [
        { id: rootId, name: projectName, type: 'folder', parentId: null, isOpen: true }
      ];
      
      templateFiles.forEach((f: any) => {
        newFiles.push({
          id: generateId(),
          name: f.name,
          type: 'file',
          parentId: rootId,
          content: f.content,
          lastModified: Date.now()
        });
      });
      
      setFiles(newFiles);
      setActiveTab('explorer');
      const firstFile = newFiles.find(f => f.type === 'file');
      if (firstFile) openFile(firstFile.id);
    }
  }, [setFiles, openFile]);

  return (
    <div className="flex flex-col h-screen bg-[#0d1117] text-zinc-300 font-sans selection:bg-blue-500/30 overflow-hidden">
      {/* Top Header / Activity Bar Mobile */}
      <header className="h-10 border-b border-[#30363d] flex items-center px-3 justify-between bg-[#161b22] z-20">
        <div className="flex items-center gap-2">
          {isMobile && (
            <button 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1 hover:bg-[#30363d] rounded transition-colors"
            >
              <Menu size={18} />
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-[#58a6ff] rounded flex items-center justify-center">
              <Command size={12} className="text-[#0d1117]" />
            </div>
            <span className="font-bold text-white text-xs tracking-tight italic">NOVA IDE</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button 
             onClick={() => setShowPreview(!showPreview)}
             className={cn(
               "flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold transition-all",
               showPreview ? "bg-[#238636] text-white" : "bg-[#21262d] hover:bg-[#30363d] text-zinc-300 border border-[#30363d]"
             )}
          >
            <Play size={10} fill="currentColor" />
            {isMobile ? "" : "RUN"}
          </button>
          
          <button 
             onClick={() => setShowTerminal(!showTerminal)}
             className={cn(
               "p-1.5 rounded transition-all",
               showTerminal ? "text-[#58a6ff]" : "text-zinc-500 hover:text-zinc-300"
             )}
          >
            <TerminalIcon size={16} />
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar Overlay for Mobile */}
        <AnimatePresence>
          {isMobile && !sidebarCollapsed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarCollapsed(true)}
              className="fixed inset-0 bg-black/60 z-30"
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <div className={cn(
          "flex h-full border-r border-[#30363d] transition-all bg-[#0d1117] duration-300 z-40",
          isMobile ? "fixed left-0 top-0 bottom-0 shadow-2xl" : "relative shrink-0",
          isMobile && sidebarCollapsed ? "-translate-x-full" : "translate-x-0"
        )}>
          <Sidebar 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            files={files}
            activeFileId={activeFileId}
            onFileSelect={openFile}
            onAddFile={addFile}
            onAddFolder={(pid) => addFile('New Folder', pid, 'folder')}
            onDelete={deleteFile}
            onRename={renameFile}
            onToggleFolder={toggleFolder}
            onExport={exportAsZip}
            onImport={() => {}}
            onNewProject={handleCreateProject}
          />
        </div>

        {/* Editor Area */}
        <main className="flex-1 flex flex-col relative overflow-hidden bg-[#0d1117]">
          {/* Tabs Bar */}
          <div className="h-9 bg-[#161b22] border-b border-[#30363d] flex items-center overflow-x-auto scrollbar-hide">
            {openFileIds.map(fid => {
              const file = files.find(f => f.id === fid);
              if (!file) return null;
              return (
                <div 
                  key={fid}
                  onClick={() => openFile(fid)}
                  className={cn(
                    "h-full px-3 flex items-center gap-2 border-r border-[#30363d] min-w-[120px] max-w-[200px] cursor-pointer text-xs transition-colors",
                    activeFileId === fid ? "bg-[#0d1117] text-white border-t-2 border-[#f78166]" : "bg-[#161b22] text-[#8b949e] hover:bg-[#0d1117]/50"
                  )}
                >
                  <FileCode size={12} className={cn(
                    file.name.endsWith('.js') ? "text-yellow-500" : 
                    file.name.endsWith('.ts') ? "text-blue-500" : 
                    "text-zinc-500"
                  )} />
                  <span className="truncate flex-1">{file.name}</span>
                  {file.isUnsaved && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                  <button 
                    onClick={(e) => { e.stopPropagation(); closeFile(fid); }}
                    className="hover:bg-zinc-800 p-0.5 rounded"
                  >
                    <X size={12} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Breadcrumbs */}
          <div className="h-6 bg-[#0d1117] border-b border-[#30363d] flex items-center px-4 text-[10px] text-[#8b949e] font-mono">
            <span className="hover:text-white cursor-pointer px-1">nova-project</span>
            <ChevronRight size={10} />
            <span className="hover:text-white cursor-pointer px-1 text-white font-medium">{selectedFile?.name || '...' }</span>
          </div>

          {/* Actual Editor Component */}
          <div className="flex-1 flex overflow-hidden">
            <MonacoEditor 
              file={selectedFile}
              onContentChange={updateFileContent}
              onSave={saveFile}
            />
            
            <AnimatePresence>
              {showPreview && (
                <motion.div 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: isMobile ? '100%' : '50%', opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  className={cn(
                    "border-l border-[#30363d] flex flex-col h-full bg-[#0d1117] z-10",
                    isMobile ? "fixed inset-0 top-10" : "relative"
                  )}
                >
                  <Preview files={files} onClose={() => setShowPreview(false)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Panel */}
          <div className={cn(
            "border-t border-[#30363d] transition-all flex flex-col z-20 bg-[#0d1117]",
            showTerminal ? (isMobile ? "h-full fixed bottom-0 left-0 right-0 z-50" : "h-64") : "h-0 overflow-hidden"
          )}>
            <div className="h-8 bg-[#161b22] flex items-center justify-between px-4">
               <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-[#8b949e]">
                  <span className="text-white flex items-center gap-1 border-b border-white h-8"><TerminalIcon size={12} /> Terminal</span>
                  <span className="hover:text-white transition-colors cursor-pointer">Problems</span>
                  <span className="hover:text-white transition-colors cursor-pointer">Output</span>
               </div>
               <div className="flex items-center gap-2">
                 <button onClick={() => setShowTerminal(false)} className="text-zinc-500 hover:text-white transition-colors">
                   <X size={14} />
                 </button>
               </div>
            </div>
            <div className="flex-1 bg-black">
              <Terminal />
            </div>
          </div>
        </main>
      </div>

      {/* Status Bar */}
      <footer className="h-5 bg-[#0d1117] border-t border-[#30363d] text-[#8b949e] flex items-center px-3 justify-between text-[10px] font-medium select-none z-30">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 hover:text-white cursor-pointer transition-colors bg-[#238636] text-white px-1.5 ml-[-12px]">
            <Github size={10} />
            <span>main*</span>
          </div>
          <div className="flex items-center gap-1 hover:text-white cursor-pointer transition-colors">
            <RotateCcw size={10} />
            <span>Sync</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3 uppercase">
          <div className="hover:text-white cursor-pointer transition-colors">UTF-8</div>
          <div className="hover:text-white cursor-pointer transition-colors">Spaces: 2</div>
          <div className="hover:text-white cursor-pointer transition-colors">{selectedFile?.name.split('.').pop() || 'Text'}</div>
          <div className="flex items-center gap-1 text-[#58a6ff]">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
            <span>Linked</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
