import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const bill = await prisma.bill.findUnique({
            where: { id },
            include: {
                group: true,
                lineItems: true
            }
        });
        if (!bill) {
            return NextResponse.json({ error: 'Bill not found' }, { status: 404 });
        }
        return NextResponse.json(bill);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch bill' }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = await request.json();
        const { vendorName, date, totalAmount, taxAmount, rawText, imageUrl, groupId, lineItems } = data;

        // Best practice for lineItems update: delete existing and recreate
        // This avoids complex diffing for updates
        const updateData: any = {
            vendorName,
            date: date ? new Date(date) : null,
            totalAmount,
            taxAmount,
            rawText,
            imageUrl,
            groupId
        };

        if (lineItems) {
            // First delete all existing line items
            await prisma.lineItem.deleteMany({
                where: { billId: id }
            });
            // Then recreate with the new data
            updateData.lineItems = {
                create: lineItems
            };
        }

        const bill = await prisma.bill.update({
            where: { id },
            data: updateData,
            include: {
                group: true,
                lineItems: true
            }
        });
        return NextResponse.json(bill);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update bill' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        // lineItems are deleted automatically due to onDelete: Cascade in prisma schema
        await prisma.bill.delete({
            where: { id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete bill' }, { status: 500 });
    }
}
