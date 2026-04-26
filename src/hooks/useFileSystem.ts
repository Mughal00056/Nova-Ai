import { useState, useCallback, useEffect } from 'react';
import { FileNode } from '../types';
import { generateId } from '../lib/utils';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

const INITIAL_FILES: FileNode[] = [
  { id: 'root', name: 'my-project', type: 'folder', parentId: null, isOpen: true },
  { id: '1', name: 'index.html', type: 'file', content: '<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Nova IDE App</title>\n  <style>\n    body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #0d1117; color: white; }\n    .container { text-align: center; }\n    h1 { color: #58a6ff; font-size: 3rem; }\n    p { color: #8b949e; }\n  </style>\n</head>\n<body>\n  <div class="container">\n    <h1>Nova IDE</h1>\n    <p>Your professional mobile workspace is ready.</p>\n  </div>\n</body>\n</html>', parentId: 'root' },
];

export function useFileSystem() {
  const [files, setFiles] = useState<FileNode[]>(() => {
    const saved = localStorage.getItem('nova_files');
    return saved ? JSON.parse(saved) : INITIAL_FILES;
  });

  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [openFileIds, setOpenFileIds] = useState<string[]>([]);

  useEffect(() => {
    localStorage.setItem('nova_files', JSON.stringify(files));
  }, [files]);

  const addFile = useCallback((name: string, parentId: string | null = 'root', type: 'file' | 'folder' = 'file', content = '') => {
    const newFile: FileNode = {
      id: generateId(),
      name,
      type,
      parentId,
      content: type === 'file' ? content : undefined,
      isOpen: type === 'folder' ? true : undefined,
      lastModified: Date.now()
    };
    setFiles((prev) => [...prev, newFile]);
    if (type === 'file') {
      setActiveFileId(newFile.id);
      setOpenFileIds(prev => Array.from(new Set([...prev, newFile.id])));
    }
    return newFile;
  }, []);

  const updateFileContent = useCallback((id: string, content: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, content, isUnsaved: true, lastModified: Date.now() } : f)));
  }, []);

  const saveFile = useCallback((id: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, isUnsaved: false } : f)));
  }, []);

  const deleteFile = useCallback((id: string) => {
    setFiles((prev) => {
      const toDelete = new Set([id]);
      const findChildren = (pid: string) => {
        prev.forEach(f => {
          if (f.parentId === pid) {
            toDelete.add(f.id);
            if (f.type === 'folder') findChildren(f.id);
          }
        });
      };
      const target = prev.find(f => f.id === id);
      if (target?.type === 'folder') findChildren(id);
      
      return prev.filter((f) => !toDelete.has(f.id));
    });
    setOpenFileIds(prev => prev.filter(oid => oid !== id));
    if (activeFileId === id) setActiveFileId(null);
  }, [activeFileId]);

  const renameFile = useCallback((id: string, newName: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, name: newName } : f)));
  }, []);

  const moveFile = useCallback((id: string, newParentId: string | null) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, parentId: newParentId } : f)));
  }, []);

  const toggleFolder = useCallback((id: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, isOpen: !f.isOpen } : f)));
  }, []);

  const openFile = useCallback((id: string) => {
    setActiveFileId(id);
    setOpenFileIds(prev => Array.from(new Set([...prev, id])));
  }, []);

  const closeFile = useCallback((id: string) => {
    setOpenFileIds(prev => {
      const next = prev.filter(oid => oid !== id);
      if (activeFileId === id) {
        setActiveFileId(next.length > 0 ? next[next.length - 1] : null);
      }
      return next;
    });
  }, [activeFileId]);

  const exportAsZip = async () => {
    const zip = new JSZip();
    
    const getPath = (file: FileNode): string => {
      if (!file.parentId || file.parentId === 'root') return file.name;
      const parent = files.find(f => f.id === file.parentId);
      return parent ? `${getPath(parent)}/${file.name}` : file.name;
    };

    files.forEach(file => {
      if (file.type === 'file') {
        zip.file(getPath(file), file.content || '');
      } else if (file.type === 'folder' && file.id !== 'root') {
        zip.folder(getPath(file));
      }
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'nova-project.zip');
  };

  return {
    files,
    addFile,
    updateFileContent,
    deleteFile,
    renameFile,
    moveFile,
    toggleFolder,
    saveFile,
    activeFileId,
    setActiveFileId,
    openFileIds,
    openFile,
    closeFile,
    exportAsZip,
    setFiles
  };
}
