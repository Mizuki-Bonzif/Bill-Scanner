// Basic heuristic parser for receipt text
export interface ParsedBill {
    vendorName: string;
    date: string | null;
    totalAmount: number | null;
    taxAmount: number | null;
    lineItems: { name: string; quantity: number; price: number }[];
    rawText: string;
}

export function parseReceiptText(text: string): ParsedBill {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    let vendorName = 'Unknown Vendor';
    if (lines.length > 0) {
        // Top line is usually the vendor
        vendorName = lines[0];
    }

    // Date regex: DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD
    const dateRegex = /\b(\d{1,4}[-/]\d{1,2}[-/]\d{1,4})\b/;
    const dateMatch = text.match(dateRegex);
    const date = dateMatch ? new Date(dateMatch[1]).toISOString() : null;

    // Money regex: $12.34 or 12.34
    const moneyRegex = /\$?\s*(\d+\.\d{2})/;

    let totalAmount = null;
    let taxAmount = null;

    // Search from bottom up for total
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].toLowerCase();
        if (line.includes('total') && !line.includes('subtotal')) {
            const match = lines[i].match(moneyRegex);
            if (match) {
                totalAmount = parseFloat(match[1]);
                break; // Stop after first total from bottom
            }
        }
    }

    // Search for tax
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].toLowerCase();
        if (line.includes('tax')) {
            const match = lines[i].match(moneyRegex);
            if (match) {
                taxAmount = parseFloat(match[1]);
                break;
            }
        }
    }

    // Fallback if no explicit total label but last lines have amounts
    if (!totalAmount) {
        for (let i = lines.length - 1; i >= Math.max(0, lines.length - 5); i--) {
            const match = lines[i].match(moneyRegex);
            if (match) {
                totalAmount = parseFloat(match[1]);
                break;
            }
        }
    }

    return {
        vendorName,
        date,
        totalAmount,
        taxAmount,
        lineItems: [], // Requires more complex NLP/parsing normally. Not a 100% reliable regex task.
        rawText: text
    };
}
