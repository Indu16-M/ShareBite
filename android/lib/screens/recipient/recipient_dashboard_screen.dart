import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/food_provider.dart';
import '../../providers/requests_provider.dart';
import '../../providers/auth_provider.dart';
import '../../utils/constants.dart';
import '../../widgets/food_card_widget.dart';
import '../shared/food_detail_screen.dart';
import 'my_requests_screen.dart';
import 'recommendations_screen.dart';

class RecipientDashboardScreen extends ConsumerStatefulWidget {
  const RecipientDashboardScreen({super.key});

  @override
  ConsumerState<RecipientDashboardScreen> createState() => _RecipientDashboardScreenState();
}

class _RecipientDashboardScreenState extends ConsumerState<RecipientDashboardScreen> {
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

    final pendingCount  = requests.myRequests.where((r) => r.isPending).length;
    final approvedCount = requests.myRequests.where((r) => r.isApproved).length;

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        title: Text('Hi, ${user?.profile?.fullName.split(' ').first ?? 'there'}! 👋'),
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
              // Stats
              Row(
                children: [
                  Expanded(child: _statCard('Requests', requests.myRequests.length.toString(), Icons.list_alt, Colors.blue)),
                  const SizedBox(width: 10),
                  Expanded(child: _statCard('Pending', pendingCount.toString(), Icons.hourglass_empty, Colors.orange)),
                  const SizedBox(width: 10),
                  Expanded(child: _statCard('Approved', approvedCount.toString(), Icons.check_circle_outline, Colors.green)),
                ],
              ),
              const SizedBox(height: 16),

              // Quick action buttons
              Row(
                children: [
                  Expanded(
                    child: _actionButton(
                      '🤖 AI Recommendations',
                      const Color(AppConstants.primaryColor),
                      () => Navigator.push(context, MaterialPageRoute(builder: (_) => const RecommendationsScreen())),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _actionButton(
                      '📋 My Requests',
                      const Color(AppConstants.primaryDarkColor),
                      () => Navigator.push(context, MaterialPageRoute(builder: (_) => const MyRequestsScreen())),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Available food
              const Text('Available Food Near You',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Color(AppConstants.textColor))),
              const SizedBox(height: 10),

              if (food.isLoading)
                const Center(child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)))
              else if (food.donations.isEmpty)
                const Center(
                  child: Padding(
                    padding: EdgeInsets.all(32),
                    child: Column(
                      children: [
                        Text('🍽️', style: TextStyle(fontSize: 48)),
                        SizedBox(height: 8),
                        Text('No donations available', style: TextStyle(color: Colors.grey, fontSize: 15)),
                      ],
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
                                final ok = await ref.read(requestsProvider.notifier).submitRequest(d.id, 1);
                                if (ok && context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
                                    content: Text('Request submitted! 🎉'),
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

  Widget _statCard(String label, String value, IconData icon, Color color) => Card(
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

  Widget _actionButton(String label, Color color, VoidCallback onTap) => GestureDetector(
    onTap: onTap,
    child: Container(
      padding: const EdgeInsets.symmetric(vertical: 14),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Center(
        child: Text(label, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13)),
      ),
    ),
  );
}
