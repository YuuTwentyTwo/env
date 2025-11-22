import { WorkflowPayload, NodeData } from '../types/workflow';

interface ExecutionResult {
  nodeId: string;
  status: 'success' | 'failed';
  output?: any;
  error?: string;
}

// Simple DFS execution following outgoing connections.
export async function runWorkflow(workflow: WorkflowPayload): Promise<ExecutionResult[]> {
  const results: ExecutionResult[] = [];
  const startNodes = workflow.nodes.filter((n) => n.type === 'webhook');

  for (const start of startNodes) {
    await executeNode(start, workflow, results, { test: true });
  }

  return results;
}

async function executeNode(
  node: NodeData,
  workflow: WorkflowPayload,
  results: ExecutionResult[],
  input: any
): Promise<any> {
  try {
    let output: any = input;
    if (node.type === 'http') {
      const res = await fetch(node.config.url, {
        method: node.config.method || 'GET',
        headers: node.config.headers || {},
        body: node.config.body ? JSON.stringify(node.config.body) : undefined
      });
      output = await res.json().catch(() => res.text());
    } else if (node.type === 'delay') {
      const ms = (Number(node.config.seconds) || 1) * 1000;
      await new Promise((resolve) => setTimeout(resolve, ms));
      output = { delayed: ms };
    } else if (node.type === 'logger') {
      const message = node.config.message || 'Log entry';
      console.log('Logger node', { node: node.id, message, input });
      output = { message, input };
    } else if (node.type === 'webhook') {
      output = input || { test: true };
    }

    results.push({ nodeId: node.id, status: 'success', output });

    const outgoing = workflow.connections.filter((c) => c.fromNodeId === node.id);
    for (const conn of outgoing) {
      const nextNode = workflow.nodes.find((n) => n.id === conn.toNodeId);
      if (nextNode) {
        await executeNode(nextNode, workflow, results, output);
      }
    }

    return output;
  } catch (error: any) {
    results.push({ nodeId: node.id, status: 'failed', error: error?.message || 'Unknown error' });
    return null;
  }
}
