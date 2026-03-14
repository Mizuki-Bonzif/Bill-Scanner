import ExcelJS from 'exceljs';

export async function generateExcelBuffer(bills: any[]): Promise<any> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Bills');

    sheet.columns = [
        { header: 'ID', key: 'id', width: 25 },
        { header: 'Vendor', key: 'vendorName', width: 30 },
        { header: 'Date', key: 'date', width: 15 },
        { header: 'Total', key: 'totalAmount', width: 15 },
        { header: 'Tax', key: 'taxAmount', width: 15 },
        { header: 'Group', key: 'group', width: 25 },
        { header: 'Items Summary', key: 'items', width: 50 },
    ];

    for (const bill of bills) {
        const itemsSummary = bill.lineItems && bill.lineItems.length > 0
            ? bill.lineItems.map((i: any) => `${i.name} (x${i.quantity || 1}) - $${i.price || 0}`).join(', ')
            : 'No items';

        const dateFormatted = bill.date ? new Date(bill.date).toLocaleDateString() : '';

        sheet.addRow({
            id: bill.id,
            vendorName: bill.vendorName || 'Unknown',
            date: dateFormatted,
            totalAmount: bill.totalAmount || 0,
            taxAmount: bill.taxAmount || 0,
            group: bill.group ? bill.group.name : 'Uncategorized',
            items: itemsSummary
        });
    }

    // Format header row
    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
}
