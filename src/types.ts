/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  parentId: string | null;
  isOpen?: boolean;
  isUnsaved?: boolean;
  lastModified?: number;
}

export type SidebarTab = 'explorer' | 'search' | 'github' | 'ai' | 'settings' | 'layers';

export interface EditorTab {
  fileId: string;
}

export interface ProjectTemplate {
  name: string;
  description: string;
  type: string;
  icon: string;
}

export interface TerminalTab {
  id: string;
  title: string;
  active: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface GitHubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
}
