import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const groupId = searchParams.get('groupId');

        // Build where clause based on optional groupId filter
        let whereClause = {};
        if (groupId) {
            whereClause = { groupId };
        }

        const bills = await prisma.bill.findMany({
            where: whereClause,
            orderBy: { date: 'desc' },
            include: {
                group: true,
                lineItems: true
            }
        });
        return NextResponse.json(bills);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch bills' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const { vendorName, date, totalAmount, taxAmount, rawText, imageUrl, groupId, lineItems } = data;

        const bill = await prisma.bill.create({
            data: {
                vendorName,
                date: date ? new Date(date) : null,
                totalAmount,
                taxAmount,
                rawText,
                imageUrl,
                groupId,
                lineItems: {
                    create: lineItems || []
                }
            },
            include: {
                group: true,
                lineItems: true
            }
        });
        return NextResponse.json(bill);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create bill' }, { status: 500 });
    }
}
