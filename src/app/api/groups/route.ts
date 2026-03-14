import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const groups = await prisma.group.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { bills: true }
                }
            }
        });
        return NextResponse.json(groups);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { name } = await request.json();
        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }
        const group = await prisma.group.create({
            data: { name }
        });
        return NextResponse.json(group);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create group' }, { status: 500 });
    }
}
