import 'dart:io';
import 'package:excel/excel.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';

class ExcelService {
  Future<void> exportBills(List<Map<String, dynamic>> bills) async {
    final excel = Excel.createExcel();
    final sheet = excel['Bills'];
    excel.setDefaultSheet('Bills');

    // Headers
    sheet.appendRow([
      TextCellValue('Vendor'),
      TextCellValue('Date'),
      TextCellValue('Amount'),
      TextCellValue('Tax'),
      TextCellValue('Group'),
    ]);

    // Data
    for (final bill in bills) {
      sheet.appendRow([
        TextCellValue(bill['vendor_name'] ?? 'Unknown'),
        TextCellValue(bill['date']?.toString().split('T')[0] ?? ''),
        DoubleCellValue(bill['total_amount']?.toDouble() ?? 0.0),
        DoubleCellValue(bill['tax_amount']?.toDouble() ?? 0.0),
        TextCellValue(bill['groups']?['name'] ?? 'Uncategorized'),
      ]);
    }

    // Save
    final directory = await getTemporaryDirectory();
    final filePath = "${directory.path}/bills_export.xlsx";
    final fileBytes = excel.save();

    if (fileBytes != null) {
      final file = File(filePath);
      await file.writeAsBytes(fileBytes);

      // Share
      await Share.shareXFiles([XFile(filePath)], text: 'My Bills Export');
    }
  }
}
