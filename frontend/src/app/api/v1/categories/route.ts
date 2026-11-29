import { connection } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  // Request-time data must not run during prerendering.
  await connection();
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        attributeKeys: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return Response.json({
      data: categories,
    });
  } catch (error) {
    console.error('Error fetching categories:', error);

    return Response.json(
      {
        message: 'No se pudieron consultar las categorías.',
      },
      {
        status: 500,
      },
    );
  }
}
