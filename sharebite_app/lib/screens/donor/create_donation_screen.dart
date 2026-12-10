import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'dart:io';
import '../../providers/food_provider.dart';
import '../../utils/constants.dart';

class CreateDonationScreen extends ConsumerStatefulWidget {
  const CreateDonationScreen({super.key});

  @override
  ConsumerState<CreateDonationScreen> createState() => _CreateDonationScreenState();
}

class _CreateDonationScreenState extends ConsumerState<CreateDonationScreen> {
  final _formKey  = GlobalKey<FormState>();
  final _titleCtrl   = TextEditingController();
  final _descCtrl    = TextEditingController();
  final _qtyCtrl     = TextEditingController();
  final _addressCtrl = TextEditingController();
  final _storageCtrl = TextEditingController();
  final _allergensCtrl = TextEditingController();

  int _categoryId     = 1;
  String _qtyUnit     = 'servings';
  bool _isVeg         = true;
  DateTime _preparedAt = DateTime.now();
  DateTime _deadline   = DateTime.now().add(const Duration(hours: 24));
  File? _imageFile;
  bool _loading = false;

  @override
  void dispose() {
    _titleCtrl.dispose(); _descCtrl.dispose(); _qtyCtrl.dispose();
    _addressCtrl.dispose(); _storageCtrl.dispose(); _allergensCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickImage() async {
    final picker = ImagePicker();
    final img = await picker.pickImage(source: ImageSource.gallery, imageQuality: 80);
    if (img != null) setState(() => _imageFile = File(img.path));
  }

  Future<void> _pickDate(bool isDeadline) async {
    final now = DateTime.now();
    final picked = await showDateTimePicker(context, now);
    if (picked != null) setState(() => isDeadline ? _deadline = picked : _preparedAt = picked);
  }

  Future<DateTime?> showDateTimePicker(BuildContext ctx, DateTime initial) async {
    final date = await showDatePicker(
      context: ctx, initialDate: initial,
      firstDate: DateTime.now().subtract(const Duration(days: 1)),
      lastDate: DateTime.now().add(const Duration(days: 30)),
    );
    if (date == null) return null;
    final time = await showTimePicker(context: ctx, initialTime: TimeOfDay.fromDateTime(initial));
    if (time == null) return null;
    return DateTime(date.year, date.month, date.day, time.hour, time.minute);
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);

    final data = {
      'category_id': _categoryId,
      'title': _titleCtrl.text.trim(),
      'description': _descCtrl.text.trim().isNotEmpty ? _descCtrl.text.trim() : null,
      'quantity': int.parse(_qtyCtrl.text.trim()),
      'quantity_unit': _qtyUnit,
      'is_vegetarian': _isVeg,
      'prepared_at': _preparedAt.toUtc().toIso8601String(),
      'collection_deadline': _deadline.toUtc().toIso8601String(),
      'pickup_address': _addressCtrl.text.trim(),
      'storage_info': _storageCtrl.text.trim().isNotEmpty ? _storageCtrl.text.trim() : null,
      'allergens': _allergensCtrl.text.trim().isNotEmpty ? _allergensCtrl.text.trim() : null,
    };

    final ok = await ref.read(foodProvider.notifier).createDonation(data);
    setState(() => _loading = false);

    if (ok && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Donation listed successfully! 🎉'),
            backgroundColor: Color(AppConstants.primaryColor)));
      Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    final cats = ref.watch(foodProvider).categories;
    final fmt  = DateFormat('dd MMM yyyy, hh:mm a');

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(title: const Text('Create Donation')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Safety notice
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.amber.shade50,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.amber.shade300),
                ),
                child: Row(
                  children: [
                    Icon(Icons.warning_amber, color: Colors.amber.shade700, size: 20),
                    const SizedBox(width: 8),
                    const Expanded(
                      child: Text(
                        'Only share food that is safe to consume. Set an accurate collection deadline.',
                        style: TextStyle(fontSize: 12, color: Colors.brown),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              _field('Food Name / Title *', _titleCtrl, validator: (v) => v!.length < 3 ? 'Min 3 chars' : null),
              _field('Description', _descCtrl, maxLines: 3),

              // Category
              const Text('Category *', style: TextStyle(fontWeight: FontWeight.w500, fontSize: 13)),
              const SizedBox(height: 6),
              DropdownButtonFormField<int>(
                value: _categoryId,
                decoration: _decor(''),
                items: cats.map((c) => DropdownMenuItem(
                  value: c.id,
                  child: Text('${c.icon} ${c.name}'),
                )).toList(),
                onChanged: (v) => setState(() => _categoryId = v!),
              ),
              const SizedBox(height: 14),

              // Veg toggle
              Row(
                children: [
                  const Text('Food Type:', style: TextStyle(fontWeight: FontWeight.w500)),
                  const SizedBox(width: 12),
                  ChoiceChip(
                    label: const Text('🌿 Vegetarian'),
                    selected: _isVeg,
                    onSelected: (_) => setState(() => _isVeg = true),
                    selectedColor: const Color(AppConstants.primaryLightColor),
                  ),
                  const SizedBox(width: 8),
                  ChoiceChip(
                    label: const Text('🍗 Non-Veg'),
                    selected: !_isVeg,
                    onSelected: (_) => setState(() => _isVeg = false),
                    selectedColor: Colors.orange.shade100,
                  ),
                ],
              ),
              const SizedBox(height: 14),

              Row(
                children: [
                  Expanded(child: _field('Quantity *', _qtyCtrl,
                      type: TextInputType.number,
                      validator: (v) => int.tryParse(v ?? '') == null ? 'Enter a number' : null)),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Unit', style: TextStyle(fontWeight: FontWeight.w500, fontSize: 13)),
                        const SizedBox(height: 6),
                        DropdownButtonFormField<String>(
                          value: _qtyUnit,
                          decoration: _decor(''),
                          items: ['servings','kg','pieces','packets','boxes','litres']
                              .map((u) => DropdownMenuItem(value: u, child: Text(u)))
                              .toList(),
                          onChanged: (v) => setState(() => _qtyUnit = v!),
                        ),
                      ],
                    ),
                  ),
                ],
              ),

              // Dates
              _dateRow('Prepared At', _preparedAt, fmt, () => _pickDate(false)),
              const SizedBox(height: 10),
              _dateRow('Collection Deadline *', _deadline, fmt, () => _pickDate(true)),
              const SizedBox(height: 14),

              _field('Pickup Address *', _addressCtrl,
                  maxLines: 2,
                  validator: (v) => v!.length < 5 ? 'Enter a valid address' : null),
              _field('Storage Information', _storageCtrl),
              _field('Allergens', _allergensCtrl, hint: 'e.g. Contains nuts, dairy'),

              // Image
              const SizedBox(height: 8),
              const Text('Food Photo', style: TextStyle(fontWeight: FontWeight.w500, fontSize: 13)),
              const SizedBox(height: 8),
              GestureDetector(
                onTap: _pickImage,
                child: Container(
                  height: 150,
                  decoration: BoxDecoration(
                    color: const Color(AppConstants.primaryLightColor),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(AppConstants.primaryColor).withOpacity(0.3)),
                  ),
                  child: _imageFile != null
                      ? ClipRRect(
                          borderRadius: BorderRadius.circular(12),
                          child: Image.file(_imageFile!, fit: BoxFit.cover, width: double.infinity),
                        )
                      : const Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.camera_alt_outlined, size: 36, color: Color(AppConstants.primaryColor)),
                            SizedBox(height: 8),
                            Text('Tap to add photo', style: TextStyle(color: Color(AppConstants.primaryColor))),
                          ],
                        ),
                ),
              ),
              const SizedBox(height: 24),

              SizedBox(
                width: double.infinity,
                height: 54,
                child: ElevatedButton(
                  onPressed: _loading ? null : _submit,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(AppConstants.primaryColor),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  child: _loading
                      ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                      : const Text('List Donation',
                          style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600)),
                ),
              ),
              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }

  Widget _field(String label, TextEditingController ctrl, {
    int maxLines = 1,
    TextInputType type = TextInputType.text,
    String? Function(String?)? validator,
    String? hint,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontWeight: FontWeight.w500, fontSize: 13)),
          const SizedBox(height: 6),
          TextFormField(
            controller: ctrl,
            maxLines: maxLines,
            keyboardType: type,
            decoration: _decor(hint ?? label),
            validator: validator,
          ),
        ],
      ),
    );
  }

  Widget _dateRow(String label, DateTime dt, DateFormat fmt, VoidCallback onTap) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(label, style: const TextStyle(fontWeight: FontWeight.w500, fontSize: 13)),
      const SizedBox(height: 6),
      GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(color: const Color(0xFFE0E0E0)),
          ),
          child: Row(
            children: [
              const Icon(Icons.calendar_today, size: 18, color: Color(AppConstants.primaryColor)),
              const SizedBox(width: 10),
              Text(fmt.format(dt), style: const TextStyle(fontSize: 14)),
            ],
          ),
        ),
      ),
    ],
  );

  InputDecoration _decor(String hint) => InputDecoration(
    hintText: hint,
    filled: true, fillColor: Colors.white,
    border: OutlineInputBorder(borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: Color(AppConstants.primaryColor), width: 2)),
    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
  );
}
