import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../services/ocr_service.dart';
import '../services/supabase_service.dart';

class NewBillPage extends StatefulWidget {
  final List<Map<String, dynamic>> groups;
  const NewBillPage({super.key, required this.groups});

  @override
  State<NewBillPage> createState() => _NewBillPageState();
}

class _NewBillPageState extends State<NewBillPage> {
  final _ocrService = OcrService();
  final _supabaseService = SupabaseService();
  final _picker = ImagePicker();

  File? _image;
  bool _isProcessing = false;
  bool _isSaving = false;

  final _vendorController = TextEditingController();
  final _amountController = TextEditingController();
  final _taxController = TextEditingController();
  DateTime? _selectedDate;
  String? _selectedGroupId;
  String? _rawText;

  Future<void> _pickImage(ImageSource source) async {
    final pickedFile = await _picker.pickImage(source: source);
    if (pickedFile != null) {
      setState(() {
        _image = File(pickedFile.path);
        _isProcessing = true;
      });

      try {
        final parsed = await _ocrService.recognizeAndParse(_image!);
        setState(() {
          _vendorController.text = parsed.vendorName;
          _amountController.text = parsed.totalAmount?.toStringAsFixed(2) ?? '';
          _taxController.text = parsed.taxAmount?.toStringAsFixed(2) ?? '';
          _selectedDate = parsed.date ?? DateTime.now();
          _rawText = parsed.rawText;
        });
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(
            context,
          ).showSnackBar(SnackBar(content: Text('OCR Failed: $e')));
        }
      } finally {
        if (mounted) setState(() => _isProcessing = false);
      }
    }
  }

  Future<void> _saveBill() async {
    if (_vendorController.text.isEmpty || _amountController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter vendor and amount')),
      );
      return;
    }

    setState(() => _isSaving = true);
    try {
      await _supabaseService.createBill(
        vendorName: _vendorController.text.trim(),
        date: _selectedDate ?? DateTime.now(),
        totalAmount: double.parse(_amountController.text),
        taxAmount: double.tryParse(_taxController.text),
        groupId: _selectedGroupId,
        rawText: _rawText,
      );
      if (mounted) Navigator.pop(context, true);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Save failed: $e')));
      }
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Add New Bill')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_image == null)
              Container(
                height: 200,
                decoration: BoxDecoration(
                  color: Colors.white10,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: Colors.white24,
                    style: BorderStyle.solid,
                  ),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    ElevatedButton.icon(
                      onPressed: () => _pickImage(ImageSource.camera),
                      icon: const Icon(Icons.camera_alt),
                      label: const Text('Camera'),
                    ),
                    ElevatedButton.icon(
                      onPressed: () => _pickImage(ImageSource.gallery),
                      icon: const Icon(Icons.photo_library),
                      label: const Text('Gallery'),
                    ),
                  ],
                ),
              )
            else
              Stack(
                alignment: Alignment.center,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(16),
                    child: Image.file(
                      _image!,
                      height: 200,
                      width: double.infinity,
                      fit: BoxFit.cover,
                    ),
                  ),
                  if (_isProcessing) const CircularProgressIndicator(),
                  Positioned(
                    top: 8,
                    right: 8,
                    child: IconButton(
                      icon: const Icon(Icons.close, color: Colors.white),
                      onPressed: () => setState(() => _image = null),
                      style: IconButton.styleFrom(
                        backgroundColor: Colors.black54,
                      ),
                    ),
                  ),
                ],
              ),

            const SizedBox(height: 32),
            TextField(
              controller: _vendorController,
              decoration: const InputDecoration(
                labelText: 'Vendor Name',
                prefixIcon: Icon(Icons.store),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _amountController,
                    decoration: const InputDecoration(
                      labelText: 'Total Amount',
                      prefixIcon: Icon(Icons.attach_money),
                    ),
                    keyboardType: TextInputType.number,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: TextField(
                    controller: _taxController,
                    decoration: const InputDecoration(
                      labelText: 'Tax Amount',
                      prefixIcon: Icon(Icons.percent),
                    ),
                    keyboardType: TextInputType.number,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              value: _selectedGroupId,
              items: widget.groups
                  .map(
                    (g) => DropdownMenuItem(
                      value: g['id'] as String,
                      child: Text(g['name']),
                    ),
                  )
                  .toList(),
              onChanged: (val) => setState(() => _selectedGroupId = val),
              decoration: const InputDecoration(
                labelText: 'Group',
                prefixIcon: Icon(Icons.folder_outlined),
              ),
              hint: const Text('Select Group (Optional)'),
            ),
            const SizedBox(height: 32),
            ElevatedButton(
              onPressed: _isSaving ? null : _saveBill,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
                backgroundColor: Colors.blueAccent,
                foregroundColor: Colors.white,
              ),
              child: _isSaving
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text(
                      'Save Bill',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  void dispose() {
    _ocrService.dispose();
    super.dispose();
  }
}
