import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'dart:io';

class ParsedBill {
  final String vendorName;
  final DateTime? date;
  final double? totalAmount;
  final double? taxAmount;
  final String rawText;

  ParsedBill({
    required this.vendorName,
    this.date,
    this.totalAmount,
    this.taxAmount,
    required this.rawText,
  });
}

class OcrService {
  final _textRecognizer = TextRecognizer();

  Future<ParsedBill> recognizeAndParse(File imageFile) async {
    final inputImage = InputImage.fromFile(imageFile);
    final RecognizedText recognizedText = await _textRecognizer.processImage(
      inputImage,
    );

    return _parseReceiptText(recognizedText.text);
  }

  ParsedBill _parseReceiptText(String text) {
    final lines = text
        .split('\n')
        .map((l) => l.trim())
        .where((l) => l.isNotEmpty)
        .toList();

    String vendorName = 'Unknown Vendor';
    if (lines.isNotEmpty) {
      // Top line is usually the vendor
      vendorName = lines[0];
    }

    // Date regex: DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD
    final dateRegex = RegExp(r'\b(\d{1,4}[-/]\d{1,2}[-/]\d{1,4})\b');
    final dateMatch = dateRegex.firstMatch(text);
    DateTime? parsedDate;
    if (dateMatch != null) {
      try {
        parsedDate = DateTime.parse(dateMatch.group(1)!.replaceAll('/', '-'));
      } catch (_) {
        // Fallback for non-ISO dates if needed
      }
    }

    // Money regex: $12.34 or 12.34
    final moneyRegex = RegExp(r'\$?\s*(\d+\.\d{2})');

    double? totalAmount;
    double? taxAmount;

    // Search from bottom up for total
    for (int i = lines.length - 1; i >= 0; i--) {
      final line = lines[i].toLowerCase();
      if (line.contains('total') && !line.contains('subtotal')) {
        final match = moneyRegex.firstMatch(lines[i]);
        if (match != null) {
          totalAmount = double.tryParse(match.group(1)!);
          break;
        }
      }
    }

    // Search for tax
    for (int i = lines.length - 1; i >= 0; i--) {
      final line = lines[i].toLowerCase();
      if (line.contains('tax')) {
        final match = moneyRegex.firstMatch(lines[i]);
        if (match != null) {
          taxAmount = double.tryParse(match.group(1)!);
          break;
        }
      }
    }

    // Fallback if no explicit total label but last lines have amounts
    if (totalAmount == null) {
      for (
        int i = lines.length - 1;
        i >= (lines.length - 5).clamp(0, lines.length);
        i--
      ) {
        final match = moneyRegex.firstMatch(lines[i]);
        if (match != null) {
          totalAmount = double.tryParse(match.group(1)!);
          break;
        }
      }
    }

    return ParsedBill(
      vendorName: vendorName,
      date: parsedDate,
      totalAmount: totalAmount,
      taxAmount: taxAmount,
      rawText: text,
    );
  }

  void dispose() {
    _textRecognizer.close();
  }
}
