import 'package:supabase_flutter/supabase_flutter.dart';

class SupabaseService {
  final _client = Supabase.instance.client;

  // -- AUTH --

  User? get currentUser => _client.auth.currentUser;

  Stream<AuthState> get authStateChanges => _client.auth.onAuthStateChange;

  Future<AuthResponse> signIn(String email, String password) async {
    return await _client.auth.signInWithPassword(
      email: email,
      password: password,
    );
  }

  Future<AuthResponse> signUp(String email, String password) async {
    return await _client.auth.signUp(email: email, password: password);
  }

  Future<void> signOut() async {
    await _client.auth.signOut();
  }

  // -- DATA --

  // Groups
  Future<List<Map<String, dynamic>>> getGroups() async {
    final response = await _client.from('groups').select().order('name');
    return List<Map<String, dynamic>>.from(response);
  }

  Future<void> createGroup(String name) async {
    await _client.from('groups').insert({
      'name': name,
      'user_id': _client.auth.currentUser!.id,
    });
  }

  // Bills
  Future<List<Map<String, dynamic>>> getBills({String? groupId}) async {
    var query = _client.from('bills').select('*, groups(*), line_items(*)');
    if (groupId != null) {
      query = query.eq('group_id', groupId);
    }
    final response = await query.order('date', ascending: false);
    return List<Map<String, dynamic>>.from(response);
  }

  Future<void> createBill({
    required String vendorName,
    required DateTime date,
    required double totalAmount,
    double? taxAmount,
    String? groupId,
    String? rawText,
    String? imageUrl,
    List<Map<String, dynamic>>? lineItems,
  }) async {
    final user = _client.auth.currentUser!;

    // Insert Bill
    final billResponse = await _client
        .from('bills')
        .insert({
          'user_id': user.id,
          'vendor_name': vendorName,
          'date': date.toIso8601String(),
          'total_amount': totalAmount,
          'tax_amount': taxAmount,
          'group_id': groupId,
          'raw_text': rawText,
          'image_url': imageUrl,
        })
        .select()
        .single();

    final billId = billResponse['id'];

    // Insert Line Items if any
    if (lineItems != null && lineItems.isNotEmpty) {
      final itemsToInsert = lineItems
          .map(
            (item) => {
              'bill_id': billId,
              'name': item['name'],
              'quantity': item['quantity'],
              'price': item['price'],
            },
          )
          .toList();

      await _client.from('line_items').insert(itemsToInsert);
    }
  }
}
