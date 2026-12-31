import {useMemo, useState} from 'react';
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderOpen,
  Image as ImageIcon,
} from 'lucide-react';
import {VirtualFile} from '../types/mod';
import {formatBytes} from '../lib/modBuilder';

interface TreeNode {
  name: string;
  fullPath: string;
  isDir: boolean;
  file?: VirtualFile;
  children: TreeNode[];
}

function buildTree(files: VirtualFile[]): TreeNode[] {
  const root: TreeNode[] = [];
  const dirMap = new Map<string, TreeNode>();
  const sorted = [...files].sort((a, b) => a.path.localeCompare(b.path));

  for (const file of sorted) {
    const parts = file.path.split('/');
    let currentChildren = root;
    let currentPath = '';

    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      const isLast = i === parts.length - 1;

      if (isLast) {
        currentChildren.push({
          name: part,
          fullPath: file.path,
          isDir: false,
          file,
          children: [],
        });
      } else {
        let dirNode = dirMap.get(currentPath);
        if (!dirNode) {
          dirNode = {
            name: part,
            fullPath: currentPath,
            isDir: true,
            children: [],
          };
          dirMap.set(currentPath, dirNode);
          currentChildren.push(dirNode);
        }
        currentChildren = dirNode.children;
      }
    }
  }

  const sortNodes = (nodes: TreeNode[]): TreeNode[] =>
    nodes
      .sort((a, b) => {
        if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map((n) => (n.isDir ? {...n, children: sortNodes(n.children)} : n));

  return sortNodes(root);
}

function FileIcon({name, isBinary}: {name: string; isBinary: boolean}) {
  const lower = name.toLowerCase();
  if (isBinary || lower.endsWith('.png') || lower.endsWith('.jpg')) {
    return <ImageIcon className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
  }
  if (lower.endsWith('.json') || lower.endsWith('.mcmeta')) {
    return <FileJson className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
  }
  if (
    lower.endsWith('.java') ||
    lower.endsWith('.js') ||
    lower.endsWith('.ts') ||
    lower.endsWith('.mcfunction')
  ) {
    return <FileCode2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />;
  }
  return <FileText className="w-3.5 h-3.5 text-[#64748B] shrink-0" />;
}

interface FileTreeProps {
  files: VirtualFile[];
  selectedPath: string | null;
  onSelect: (file: VirtualFile) => void;
}

export function FileTree({files, selectedPath, onSelect}: FileTreeProps) {
  const tree = useMemo(() => buildTree(files), [files]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleDir = (dirPath: string) => {
    setCollapsed((prev) => ({...prev, [dirPath]: !prev[dirPath]}));
  };

  const renderNodes = (nodes: TreeNode[], depth: number) =>
    nodes.map((node) => {
      if (node.isDir) {
        const isClosed = Boolean(collapsed[node.fullPath]);
        return (
          <div key={node.fullPath}>
            <button
              type="button"
              onClick={() => toggleDir(node.fullPath)}
              className="w-full min-h-[36px] flex items-center gap-1.5 py-1.5 px-2 text-left text-[13px] text-[#1E293B] hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
              style={{paddingLeft: `${depth * 14 + 8}px`}}
            >
              {isClosed ? (
                <ChevronRight className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              )}
              {isClosed ? (
                <Folder className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              ) : (
                <FolderOpen className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              )}
              <span className="truncate font-medium">{node.name}</span>
            </button>
            {!isClosed && <div>{renderNodes(node.children, depth + 1)}</div>}
          </div>
        );
      }

      const file = node.file!;
      const isSelected = selectedPath === file.path;
      return (
        <button
          key={file.path}
          type="button"
          onClick={() => onSelect(file)}
          className={`w-full min-h-[36px] flex items-center justify-between gap-2 py-1.5 pr-2.5 text-left text-[13px] rounded-md transition-colors cursor-pointer ${
            isSelected
              ? 'bg-blue-50 text-blue-700 font-medium'
              : 'text-[#334155] hover:bg-[#F1F5FA] hover:text-[#0F172A]'
          }`}
          style={{paddingLeft: `${depth * 14 + 22}px`}}
        >
          <span className="flex items-center gap-2 min-w-0">
            <FileIcon name={node.name} isBinary={file.isBinary} />
            <span className="truncate font-mono text-[12px]">{node.name}</span>
          </span>
          <span
            className={`text-[11px] font-mono tabular-nums shrink-0 ${
              isSelected ? 'text-blue-600' : 'text-[#64748B]'
            }`}
          >
            {formatBytes(file.sizeBytes)}
          </span>
        </button>
      );
    });

  if (files.length === 0) {
    return (
      <div className="px-4 py-8 text-center text-[13px] text-[#64748B]">
        Dán code để xem cấu trúc tệp trong gói mod.
      </div>
    );
  }

  return <div className="p-1.5 space-y-0.5 select-none">{renderNodes(tree, 0)}</div>;
}
