import { getServerSession } from 'next-auth/next';
import type { NextApiRequest, NextApiResponse } from 'next';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '../../../lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.id) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.query;
  if (!id || typeof id !== 'string') return res.status(400).json({ error: 'Invalid id' });

  const workflow = await prisma.workflow.findUnique({
    where: { id },
    include: { nodes: true, connections: true }
  });

  if (!workflow || workflow.userId !== session.user.id) return res.status(404).json({ error: 'Not found' });

  if (req.method === 'GET') {
    return res.json(workflow);
  }

  if (req.method === 'PUT') {
    const { name, description, nodes, connections } = req.body;
    try {
      // replace nodes and connections for simplicity
      await prisma.$transaction([
        prisma.connection.deleteMany({ where: { workflowId: id } }),
        prisma.node.deleteMany({ where: { workflowId: id } }),
        prisma.workflow.update({
          where: { id },
          data: {
            name,
            description,
            nodes: { create: nodes?.map((n: any) => ({ ...n, id: n.id })) || [] },
            connections: { create: connections?.map((c: any) => ({ ...c, id: c.id })) || [] }
          }
        })
      ]);

      const updated = await prisma.workflow.findUnique({
        where: { id },
        include: { nodes: true, connections: true }
      });
      return res.json(updated);
    } catch (error) {
      console.error('Update workflow error', error);
      return res.status(500).json({ error: 'Failed to update workflow' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
