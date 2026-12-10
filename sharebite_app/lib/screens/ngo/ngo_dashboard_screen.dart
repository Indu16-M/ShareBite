import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/food_provider.dart';
import '../../providers/requests_provider.dart';
import '../../providers/auth_provider.dart';
import '../../utils/constants.dart';
import '../../widgets/food_card_widget.dart';
import '../shared/food_detail_screen.dart';
import '../donor/create_donation_screen.dart';

class NGODashboardScreen extends ConsumerStatefulWidget {
  const NGODashboardScreen({super.key});

  @override
  ConsumerState<NGODashboardScreen> createState() => _NGODashboardScreenState();
}

class _NGODashboardScreenState extends ConsumerState<NGODashboardScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(foodProvider.notifier).loadDonations();
      ref.read(requestsProvider.notifier).loadMyRequests();
    });
  }

  @override
  Widget build(BuildContext context) {
    final food     = ref.watch(foodProvider);
    final requests = ref.watch(requestsProvider);
    final user     = ref.watch(authProvider).user;

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        title: const Text('NGO Dashboard'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline),
            onPressed: () => Navigator.push(context,
                MaterialPageRoute(builder: (_) => const CreateDonationScreen())),
          ),
        ],
      ),
      body: RefreshIndicator(
        color: const Color(AppConstants.primaryColor),
        onRefresh: () async {
          await ref.read(foodProvider.notifier).loadDonations();
          await ref.read(requestsProvider.notifier).loadMyRequests();
        },
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Hello, ${user?.profile?.fullName ?? 'Organization'}!',
                  style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold,
                      color: Color(AppConstants.textColor))),
              const Text('Manage food collection and distribution',
                  style: TextStyle(color: Colors.grey)),
              const SizedBox(height: 20),

              // Stats
              Row(
                children: [
                  Expanded(child: _stat('Available', food.donations.length.toString(), Icons.inventory_2, Colors.green)),
                  const SizedBox(width: 10),
                  Expanded(child: _stat('My Requests', requests.myRequests.length.toString(), Icons.list_alt, Colors.blue)),
                  const SizedBox(width: 10),
                  Expanded(child: _stat('Approved', requests.myRequests.where((r) => r.isApproved).length.toString(), Icons.check_circle, Colors.teal)),
                ],
              ),
              const SizedBox(height: 20),

              // Action buttons
              Row(
                children: [
                  Expanded(
                    child: ElevatedButton.icon(
                      onPressed: () => Navigator.push(context,
                          MaterialPageRoute(builder: (_) => const CreateDonationScreen())),
                      icon: const Icon(Icons.add, color: Colors.white, size: 18),
                      label: const Text('Donate Food', style: TextStyle(color: Colors.white)),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(AppConstants.primaryColor),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        padding: const EdgeInsets.symmetric(vertical: 12),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              const Text('Available Food for Bulk Collection',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16,
                      color: Color(AppConstants.textColor))),
              const SizedBox(height: 10),

              if (food.isLoading)
                const Center(child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)))
              else if (food.donations.isEmpty)
                const Card(
                  child: Padding(
                    padding: EdgeInsets.all(32),
                    child: Center(
                      child: Text('No donations available', style: TextStyle(color: Colors.grey)),
                    ),
                  ),
                )
              else
                ListView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: food.donations.length,
                  itemBuilder: (_, i) {
                    final d = food.donations[i];
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: FoodCardWidget(
                        donation: d,
                        onTap: () => Navigator.push(context,
                            MaterialPageRoute(builder: (_) => FoodDetailScreen(donationId: d.id))),
                        onRequest: d.isAvailable
                            ? () async {
                                final ok = await ref.read(requestsProvider.notifier).submitRequest(d.id, 10);
                                if (ok && context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
                                    content: Text('Bulk request submitted!'),
                                    backgroundColor: Color(AppConstants.primaryColor),
                                  ));
                                  ref.read(requestsProvider.notifier).loadMyRequests();
                                }
                              }
                            : null,
                      ),
                    );
                  },
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _stat(String label, String value, IconData icon, Color color) => Card(
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
    child: Padding(
      padding: const EdgeInsets.all(14),
      child: Column(
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 6),
          Text(value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: color)),
          Text(label, style: const TextStyle(fontSize: 11, color: Colors.grey)),
        ],
      ),
    ),
  );
}
