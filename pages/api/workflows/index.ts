import { getServerSession } from 'next-auth/next';
import type { NextApiRequest, NextApiResponse } from 'next';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '../../../lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.id) return res.status(401).json({ error: 'Unauthorized' });

  if (req.method === 'GET') {
    const workflows = await prisma.workflow.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(workflows);
  }

  if (req.method === 'POST') {
    const { name, description } = req.body;
    try {
      const workflow = await prisma.workflow.create({
        data: {
          name: name || 'Workflow Baru',
          description,
          userId: session.user.id,
          nodes: {
            create: [
              {
                type: 'webhook',
                positionX: 120,
                positionY: 120,
                config: { name: 'Webhook Trigger' }
              }
            ]
          }
        }
      });
      return res.json(workflow);
    } catch (error) {
      console.error('Create workflow error', error);
      return res.status(500).json({ error: 'Failed to create workflow' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
