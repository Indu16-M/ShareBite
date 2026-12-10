import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:intl/intl.dart';
import '../../providers/food_provider.dart';
import '../../providers/auth_provider.dart';
import '../../models/food_model.dart';
import '../../utils/constants.dart';

class FoodDetailScreen extends ConsumerStatefulWidget {
  final int donationId;
  const FoodDetailScreen({super.key, required this.donationId});

  @override
  ConsumerState<FoodDetailScreen> createState() => _FoodDetailScreenState();
}

class _FoodDetailScreenState extends ConsumerState<FoodDetailScreen> {
  FoodDonation? _donation;
  bool _loading = true;
  int _quantity = 1;
  bool _requesting = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final d = await ref.read(foodProvider.notifier).getDonation(widget.donationId);
    if (mounted) setState(() { _donation = d; _loading = false; });
  }

  Future<void> _request() async {
    if (_donation == null) return;
    setState(() => _requesting = true);
    final ok = await ref.read(foodProvider.notifier).requestFood(_donation!.id, _quantity);
    setState(() => _requesting = false);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(ok ? 'Request submitted!' : 'Could not submit request'),
        backgroundColor: ok ? const Color(AppConstants.primaryColor) : Colors.red,
      ));
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    if (_donation == null) return const Scaffold(body: Center(child: Text('Not found')));

    final d = _donation!;
    final deadline = DateTime.parse(d.collectionDeadline);
    final fmt = DateFormat('dd MMM yyyy, hh:mm a');
    final authState = ref.watch(authProvider);
    final canRequest = authState.isAuthenticated &&
        (authState.user?.role == 'recipient' || authState.user?.role == 'ngo') &&
        d.isAvailable;

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 260,
            pinned: true,
            backgroundColor: const Color(AppConstants.primaryColor),
            flexibleSpace: FlexibleSpaceBar(
              background: d.foodImageUrl != null
                  ? CachedNetworkImage(
                      imageUrl: '${AppConstants.uploadBaseUrl}${d.foodImageUrl}',
                      fit: BoxFit.cover,
                    )
                  : Container(
                      color: const Color(AppConstants.primaryLightColor),
                      child: const Center(child: Text('🍽️', style: TextStyle(fontSize: 80))),
                    ),
            ),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(d.title, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Color(AppConstants.textColor))),
                      ),
                      if (d.isVegetarian)
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(color: Colors.green[50], borderRadius: BorderRadius.circular(20), border: Border.all(color: Colors.green)),
                          child: const Text('🌿 Veg', style: TextStyle(color: Colors.green, fontSize: 12, fontWeight: FontWeight.w600)),
                        ),
                    ],
                  ),
                  if (d.category != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Text('${d.category!.icon} ${d.category!.name}', style: const TextStyle(color: Color(AppConstants.primaryColor), fontWeight: FontWeight.w500)),
                    ),
                  const SizedBox(height: 16),
                  if (d.description != null)
                    Text(d.description!, style: const TextStyle(color: Colors.grey, height: 1.6)),
                  const SizedBox(height: 16),
                  _infoTile(Icons.people, 'Quantity', '${d.quantity} ${d.quantityUnit}'),
                  _infoTile(Icons.location_on, 'Pickup', d.pickupAddress),
                  _infoTile(Icons.access_time, 'Collect by', fmt.format(deadline)),
                  _infoTile(Icons.calendar_today, 'Prepared at', fmt.format(DateTime.parse(d.preparedAt))),
                  if (d.storageInfo != null) _infoTile(Icons.inventory_2, 'Storage', d.storageInfo!),
                  if (d.allergens != null)
                    Container(
                      margin: const EdgeInsets.only(top: 8),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.amber[50],
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: Colors.amber.shade300),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.warning_amber, color: Colors.orange, size: 18),
                          const SizedBox(width: 8),
                          Expanded(child: Text('Allergens: ${d.allergens}', style: const TextStyle(color: Colors.orange, fontSize: 13))),
                        ],
                      ),
                    ),
                  const SizedBox(height: 20),
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(color: Colors.grey[100], borderRadius: BorderRadius.circular(8)),
                    child: const Text(
                      'Food Safety Disclaimer: ShareBite facilitates food sharing. Collect food before the stated deadline and verify safety before consumption.',
                      style: TextStyle(color: Colors.grey, fontSize: 11),
                    ),
                  ),
                  if (canRequest) ...[
                    const SizedBox(height: 24),
                    const Text('Quantity needed:', style: TextStyle(fontWeight: FontWeight.w600)),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        IconButton(
                          onPressed: _quantity > 1 ? () => setState(() => _quantity--) : null,
                          icon: const Icon(Icons.remove_circle_outline),
                          color: const Color(AppConstants.primaryColor),
                        ),
                        Text('$_quantity', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                        IconButton(
                          onPressed: _quantity < d.quantity ? () => setState(() => _quantity++) : null,
                          icon: const Icon(Icons.add_circle_outline),
                          color: const Color(AppConstants.primaryColor),
                        ),
                        Text('of ${d.quantity} ${d.quantityUnit}', style: const TextStyle(color: Colors.grey, fontSize: 13)),
                      ],
                    ),
                    const SizedBox(height: 12),
                    SizedBox(
                      width: double.infinity,
                      height: 52,
                      child: ElevatedButton(
                        onPressed: _requesting ? null : _request,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(AppConstants.primaryColor),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                        child: _requesting
                            ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                            : const Text('Request Food', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600)),
                      ),
                    ),
                  ],
                  const SizedBox(height: 32),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _infoTile(IconData icon, String label, String value) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 18, color: const Color(AppConstants.primaryColor)),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: const TextStyle(color: Colors.grey, fontSize: 11)),
              Text(value, style: const TextStyle(fontWeight: FontWeight.w500, color: Color(AppConstants.textColor))),
            ],
          ),
        ),
      ],
    ),
  );
}
