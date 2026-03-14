import fs from 'fs';

async function testUpload() {
    try {
        const filePath = 'C:\\Users\\dhanv\\.gemini\\antigravity\\brain\\1d70b9eb-3ec4-42a2-a0db-d4ec1b007c96\\sample_receipt_1772658107860.png';
        const fileBuffer = fs.readFileSync(filePath);
        const blob = new Blob([fileBuffer], { type: 'image/png' });
        const formData = new FormData();
        formData.append('file', blob, 'sample_receipt.png');

        console.log('Uploading sample receipt to /api/upload...');
        const response = await fetch('http://localhost:3000/api/upload', {
            method: 'POST',
            body: formData,
        });

        const result = await response.json();
        console.log('Status code:', response.status);
        console.log('Response body:', JSON.stringify(result, null, 2));

        if (response.ok) {
            console.log('Successfully tested the OCR engine via the API route.');
        } else {
            console.error('OCR test failed.');
        }

    } catch (error) {
        console.error('Error during test-upload:', error);
    }
}

testUpload();
