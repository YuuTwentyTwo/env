import { getServerSession } from 'next-auth/next';
import type { NextApiRequest, NextApiResponse } from 'next';
import { authOptions } from '../../auth/[...nextauth]';
import prisma from '../../../../lib/prisma';
import { runWorkflow } from '../../../../lib/workflowExecutor';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.id) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.query;
  if (!id || typeof id !== 'string') return res.status(400).json({ error: 'Invalid id' });

  const workflow = await prisma.workflow.findUnique({
    where: { id },
    include: { nodes: true, connections: true }
  });

  if (!workflow || workflow.userId !== session.user.id) return res.status(404).json({ error: 'Not found' });

  try {
    const results = await runWorkflow({
      id: workflow.id,
      name: workflow.name,
      description: workflow.description,
      nodes: workflow.nodes as any,
      connections: workflow.connections as any
    });
    return res.json({ results });
  } catch (error) {
    console.error('Run workflow error', error);
    return res.status(500).json({ error: 'Failed to run workflow' });
  }
}
