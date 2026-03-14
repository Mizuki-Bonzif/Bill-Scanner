import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generateExcelBuffer } from '@/lib/excel/exporter';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const groupId = searchParams.get('groupId');
        const billIdsParam = searchParams.get('billIds'); // Comma separated list of bill IDs

        let whereClause: any = {};
        let filename = 'bills_export.xlsx';

        if (groupId) {
            whereClause.groupId = groupId;
            const group = await prisma.group.findUnique({ where: { id: groupId } });
            if (group) {
                filename = `${group.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_bills.xlsx`;
            }
        } else if (billIdsParam) {
            const billIds = billIdsParam.split(',');
            whereClause.id = { in: billIds };
            filename = 'selected_bills.xlsx';
        } else {
            filename = 'all_bills.xlsx';
        }

        const bills = await prisma.bill.findMany({
            where: whereClause,
            include: {
                group: true,
                lineItems: true
            },
            orderBy: { date: 'desc' }
        });

        const buffer = await generateExcelBuffer(bills);

        return new NextResponse(buffer as any, {
            headers: {
                'Content-Disposition': `attachment; filename="${filename}"`,
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            }
        });
    } catch (error) {
        console.error('Export error:', error);
        return NextResponse.json({ error: 'Failed to export bills' }, { status: 500 });
    }
}
