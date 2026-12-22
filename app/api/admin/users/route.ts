import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  company: true,
  country: true,
  createdAt: true,
} as const;

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  role: z.enum(['BUYER', 'INVENTOR', 'ADMIN']).default('BUYER'),
});

const updateUserSchema = z.object({
  id: z.string().min(1),
  role: z.enum(['BUYER', 'INVENTOR', 'ADMIN']).optional(),
  name: z.string().trim().min(2).max(100).optional(),
}).refine((data) => data.role !== undefined || data.name !== undefined, {
  message: 'At least one field (role or name) must be provided.',
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: safeUserSelect,
  });
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = createUserSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { name, email, password, role } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, role },
    select: safeUserSelect,
  });

  await prisma.activityLog.create({
    data: {
      userId: (session.user as any).id,
      action: 'CREATED_USER',
      details: `Created user ${user.email} with role ${user.role}`,
    },
  });

  return NextResponse.json(user, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = updateUserSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { id, ...data } = parsed.data;
  const user = await prisma.user.update({
    where: { id },
    data,
    select: safeUserSelect,
  });

  await prisma.activityLog.create({
    data: {
      userId: (session.user as any).id,
      action: 'MODIFIED_USER',
      details: `Updated user ${user.email} to role ${user.role}`,
    },
  });

  return NextResponse.json(user);
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

  const user = await prisma.user.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      userId: (session.user as any).id,
      action: 'DELETED_USER',
      details: `Deleted user ${user.email}`,
    },
  });

  return NextResponse.json({ success: true });
}
