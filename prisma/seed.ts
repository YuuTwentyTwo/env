import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@simpleflow.dev' },
    update: {},
    create: {
      email: 'demo@simpleflow.dev',
      name: 'Demo User',
      passwordHash
    }
  });

  const workflow = await prisma.workflow.upsert({
    where: { id: 'seed-workflow' },
    update: {},
    create: {
      id: 'seed-workflow',
      userId: user.id,
      name: 'Sample Logger Flow',
      description: 'Webhook trigger -> Logger',
      nodes: {
        create: [
          {
            id: 'trigger-node',
            type: 'webhook',
            positionX: 80,
            positionY: 80,
            config: { name: 'Webhook Trigger' }
          },
          {
            id: 'logger-node',
            type: 'logger',
            positionX: 280,
            positionY: 80,
            config: { message: 'Hello from seed workflow' }
          }
        ]
      },
      connections: {
        create: [
          {
            id: 'connection-1',
            fromNodeId: 'trigger-node',
            toNodeId: 'logger-node'
          }
        ]
      }
    }
  });

  console.log('Seed completed', { user: user.email, workflow: workflow.name });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
