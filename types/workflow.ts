export interface NodeData {
  id: string;
  workflowId: string;
  type: 'webhook' | 'http' | 'delay' | 'logger';
  positionX: number;
  positionY: number;
  config: Record<string, any>;
}

export interface ConnectionData {
  id: string;
  workflowId: string;
  fromNodeId: string;
  toNodeId: string;
}

export interface WorkflowPayload {
  id: string;
  name: string;
  description?: string | null;
  nodes: NodeData[];
  connections: ConnectionData[];
}
