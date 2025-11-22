import { GetServerSideProps } from 'next';
import { getSession } from 'next-auth/react';
import { useEffect, useMemo, useState } from 'react';
import prisma from '../../lib/prisma';
import { ConnectionData, NodeData, WorkflowPayload } from '../../types/workflow';
import NodeCard from '../../components/NodeCard';
import { useRouter } from 'next/router';

interface Props {
  workflow: WorkflowPayload;
}

const defaultConfig: Record<NodeData['type'], any> = {
  webhook: { name: 'Webhook Trigger' },
  http: { name: 'HTTP Request', url: 'https://example.com', method: 'GET' },
  delay: { name: 'Delay', seconds: 1 },
  logger: { name: 'Logger', message: 'Log message' }
};

export default function WorkflowEditor({ workflow }: Props) {
  const router = useRouter();
  const [nodes, setNodes] = useState<NodeData[]>(workflow.nodes);
  const [connections, setConnections] = useState<ConnectionData[]>(workflow.connections);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [runLog, setRunLog] = useState<any[]>([]);

  useEffect(() => {
    setNodes(workflow.nodes);
    setConnections(workflow.connections);
  }, [workflow]);

  const selectedNode = useMemo(() => nodes.find((n) => n.id === selectedNodeId) || null, [nodes, selectedNodeId]);

  const addNode = (type: NodeData['type']) => {
    const id = `${type}-${Date.now()}`;
    setNodes([...nodes, { id, workflowId: workflow.id, type, positionX: 180, positionY: 180, config: defaultConfig[type] }]);
  };

  const onDragNode = (id: string, x: number, y: number) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, positionX: x, positionY: y } : n)));
  };

  const startConnection = (nodeId: string) => {
    if (connectFrom) {
      if (connectFrom === nodeId) {
        setConnectFrom(null);
        return;
      }
      const id = `conn-${Date.now()}`;
      setConnections([...connections, { id, workflowId: workflow.id, fromNodeId: connectFrom, toNodeId: nodeId }]);
      setConnectFrom(null);
    } else {
      setConnectFrom(nodeId);
      alert('Pilih node tujuan untuk membuat koneksi');
    }
  };

  const updateConfig = (updates: Record<string, any>) => {
    if (!selectedNode) return;
    setNodes((prev) => prev.map((n) => (n.id === selectedNode.id ? { ...n, config: { ...n.config, ...updates } } : n)));
  };

  const save = async () => {
    setSaving(true);
    await fetch(`/api/workflows/${workflow.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: workflow.name, description: workflow.description, nodes, connections })
    });
    setSaving(false);
    alert('Workflow disimpan');
  };

  const run = async () => {
    const res = await fetch(`/api/workflows/${workflow.id}/run`, { method: 'POST' });
    const data = await res.json();
    setRunLog(data.results || []);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
        <div>
          <p className="text-sm text-slate-500">Workflow Editor</p>
          <h1 className="text-2xl font-bold">{workflow.name}</h1>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 border rounded-lg" onClick={() => router.push('/dashboard')}>
            Kembali
          </button>
          <button className="px-4 py-2 bg-white border rounded-lg" onClick={save} disabled={saving}>
            {saving ? 'Menyimpan...' : 'Save'}
          </button>
          <button className="px-4 py-2 bg-slate-900 text-white rounded-lg" onClick={run}>
            Run Workflow
          </button>
        </div>
      </header>

      <div className="grid grid-cols-[240px,1fr,320px] gap-4 p-4 h-[calc(100vh-80px)]">
        <aside className="bg-white rounded-lg shadow-sm p-4 space-y-3">
          <h3 className="font-semibold">Tambah Node</h3>
          <div className="space-y-2">
            <button className="w-full border rounded-lg py-2" onClick={() => addNode('webhook')}>
              Webhook Trigger
            </button>
            <button className="w-full border rounded-lg py-2" onClick={() => addNode('http')}>
              HTTP Request
            </button>
            <button className="w-full border rounded-lg py-2" onClick={() => addNode('delay')}>
              Delay
            </button>
            <button className="w-full border rounded-lg py-2" onClick={() => addNode('logger')}>
              Logger
            </button>
          </div>
        </aside>

        <section className="relative bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="absolute inset-0 grid-background" onClick={() => setSelectedNodeId(null)} />
          <svg className="absolute inset-0 pointer-events-none">
            {connections.map((conn) => {
              const from = nodes.find((n) => n.id === conn.fromNodeId);
              const to = nodes.find((n) => n.id === conn.toNodeId);
              if (!from || !to) return null;
              return (
                <line
                  key={conn.id}
                  x1={from.positionX + 192}
                  y1={from.positionY + 40}
                  x2={to.positionX}
                  y2={to.positionY + 40}
                  stroke="#0f172a"
                  strokeWidth={2}
                />
              );
            })}
          </svg>
          <div className="relative w-full h-full">
            {nodes.map((node) => (
              <div key={node.id} className="absolute" style={{ left: 0, top: 0 }}>
                <NodeCard
                  node={node}
                  selected={node.id === selectedNodeId}
                  onSelect={(id) => setSelectedNodeId(id)}
                  onDrag={onDragNode}
                />
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                  <button
                    className="text-xs bg-white border rounded px-2 py-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      startConnection(node.id);
                    }}
                  >
                    {connectFrom === node.id ? 'Pilih tujuan…' : 'Connect'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="bg-white rounded-lg shadow-sm p-4 space-y-4 overflow-y-auto">
          <h3 className="font-semibold">Konfigurasi</h3>
          {!selectedNode && <p className="text-sm text-slate-500">Pilih node untuk mengedit konfigurasi.</p>}
          {selectedNode && (
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Nama</label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2"
                  value={selectedNode.config.name || ''}
                  onChange={(e) => updateConfig({ name: e.target.value })}
                />
              </div>
              {selectedNode.type === 'http' && (
                <>
                  <div>
                    <label className="text-sm font-medium">URL</label>
                    <input
                      type="text"
                      className="w-full border rounded-lg px-3 py-2"
                      value={selectedNode.config.url || ''}
                      onChange={(e) => updateConfig({ url: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Method</label>
                    <select
                      className="w-full border rounded-lg px-3 py-2"
                      value={selectedNode.config.method || 'GET'}
                      onChange={(e) => updateConfig({ method: e.target.value })}
                    >
                      <option>GET</option>
                      <option>POST</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Body (JSON)</label>
                    <textarea
                      className="w-full border rounded-lg px-3 py-2"
                      value={JSON.stringify(selectedNode.config.body || {})}
                      onChange={(e) => {
                        try {
                          const parsed = JSON.parse(e.target.value || '{}');
                          updateConfig({ body: parsed });
                        } catch (error) {
                          // ignore invalid json
                        }
                      }}
                    />
                  </div>
                </>
              )}
              {selectedNode.type === 'delay' && (
                <div>
                  <label className="text-sm font-medium">Seconds</label>
                  <input
                    type="number"
                    className="w-full border rounded-lg px-3 py-2"
                    value={selectedNode.config.seconds || 1}
                    onChange={(e) => updateConfig({ seconds: Number(e.target.value) })}
                  />
                </div>
              )}
              {selectedNode.type === 'logger' && (
                <div>
                  <label className="text-sm font-medium">Message</label>
                  <input
                    type="text"
                    className="w-full border rounded-lg px-3 py-2"
                    value={selectedNode.config.message || ''}
                    onChange={(e) => updateConfig({ message: e.target.value })}
                  />
                </div>
              )}
            </div>
          )}

          <div className="pt-6 border-t">
            <h4 className="font-semibold mb-2">Hasil Run</h4>
            <div className="space-y-2 text-sm">
              {runLog.length === 0 && <p className="text-slate-500">Belum dijalankan.</p>}
              {runLog.map((r) => (
                <div key={r.nodeId} className="border rounded-lg p-2">
                  <p className="font-semibold">Node: {r.nodeId}</p>
                  <p className={`text-xs ${r.status === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                    {r.status}
                  </p>
                  {r.output && <pre className="bg-slate-100 rounded p-2 text-xs mt-1">{JSON.stringify(r.output, null, 2)}</pre>}
                  {r.error && <p className="text-red-500 text-xs">{r.error}</p>}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getSession(context);
  if (!session?.user?.id) {
    return {
      redirect: { destination: '/auth/login', permanent: false }
    };
  }

  const { id } = context.query;
  if (!id || typeof id !== 'string') return { notFound: true };

  const workflow = await prisma.workflow.findUnique({
    where: { id },
    include: { nodes: true, connections: true }
  });

  if (!workflow || workflow.userId !== session.user.id) {
    return { notFound: true };
  }

  return {
    props: {
      workflow: {
        id: workflow.id,
        name: workflow.name,
        description: workflow.description,
        nodes: workflow.nodes as any,
        connections: workflow.connections as any
      }
    }
  };
};
