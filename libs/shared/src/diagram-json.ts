/**
 * DiagramJSON Standard Format
 * Used for all diagram types in Flow
 */

export type DiagramType = 'flowchart' | 'sequence' | 'component' | 'er';

export interface DiagramNode {
  id: string;
  type: 'process' | 'decision' | 'start' | 'end' | 'actor' | 'component' | 'entity';
  label: string;
  description?: string;
  expandable: boolean;
  position?: { x: number; y: number };
  style?: {
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
  };
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: 'default' | 'success' | 'error' | 'async';
  animated?: boolean;
}

export interface DiagramMetadata {
  generatedBy: 'openai' | 'gemini';
  model: string;
  generatedAt: string;
  editedManually: boolean;
}

export interface DiagramJSON {
  type: DiagramType;
  title: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  metadata: DiagramMetadata;
}

export interface BreadcrumbItem {
  id: string;
  label: string;
  level: number;
}

export interface HierarchyTreeNode {
  id: string;
  label: string;
  level: number;
  children: HierarchyTreeNode[];
  isExpanded?: boolean;
}
