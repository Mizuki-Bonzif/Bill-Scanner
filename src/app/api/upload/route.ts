import { NextResponse } from 'next/server';
import Tesseract from 'tesseract.js';
import { parseReceiptText } from '@/lib/ocr/parser';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Convert File to Buffer for Tesseract
        const buffer = Buffer.from(await file.arrayBuffer());

        // Run OCR
        const result = await Tesseract.recognize(
            buffer,
            'eng',
            { logger: m => console.log(m) } // Optional: log progress
        );

        const text = result.data.text;

        // Parse the extracted text
        const parsedData = parseReceiptText(text);

        return NextResponse.json({
            success: true,
            text,
            parsedData
        });
    } catch (error) {
        console.error('OCR Error:', error);
        return NextResponse.json({ error: 'Failed to process image' }, { status: 500 });
    }
}
