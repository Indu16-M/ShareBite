import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/food_provider.dart';
import '../../providers/requests_provider.dart';
import '../../providers/auth_provider.dart';
import '../../utils/constants.dart';
import 'create_donation_screen.dart';
import 'donation_tracking_screen.dart';

class DonorDashboardScreen extends ConsumerStatefulWidget {
  const DonorDashboardScreen({super.key});

  @override
  ConsumerState<DonorDashboardScreen> createState() => _DonorDashboardScreenState();
}

class _DonorDashboardScreenState extends ConsumerState<DonorDashboardScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(foodProvider.notifier).getMyDonations();
      ref.read(requestsProvider.notifier).loadIncomingRequests();
    });
  }

  @override
  Widget build(BuildContext context) {
    final food     = ref.watch(foodProvider);
    final requests = ref.watch(requestsProvider);
    final user     = ref.watch(authProvider).user;

    final myDonations = food.myDonations;
    final pending  = requests.incomingRequests.where((r) => r.isPending).length;

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        title: const Text('Donor Dashboard'),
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
          await ref.read(foodProvider.notifier).getMyDonations();
          await ref.read(requestsProvider.notifier).loadIncomingRequests();
        },
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Welcome
              Text('Hello, ${user?.profile?.fullName ?? 'Donor'}!',
                  style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold,
                      color: Color(AppConstants.textColor))),
              const Text('Manage your food donations',
                  style: TextStyle(color: Colors.grey)),
              const SizedBox(height: 20),

              // Stats
              Row(
                children: [
                  Expanded(child: _statCard('Total', myDonations.length.toString(), Icons.inventory_2, Colors.blue)),
                  const SizedBox(width: 10),
                  Expanded(child: _statCard('Active',
                      myDonations.where((d) => d.status == 'available').length.toString(),
                      Icons.check_circle_outline, Colors.green)),
                  const SizedBox(width: 10),
                  Expanded(child: _statCard('Requests', pending.toString(),
                      Icons.inbox, Colors.orange)),
                ],
              ),
              const SizedBox(height: 20),

              // Create donation button
              SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton.icon(
                  onPressed: () => Navigator.push(context,
                      MaterialPageRoute(builder: (_) => const CreateDonationScreen())),
                  icon: const Icon(Icons.add, color: Colors.white),
                  label: const Text('Create New Donation',
                      style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 16)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(AppConstants.primaryColor),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // Recent donations
              const Text('My Donations',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16,
                      color: Color(AppConstants.textColor))),
              const SizedBox(height: 10),
              if (food.isLoading)
                const Center(child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)))
              else if (myDonations.isEmpty)
                _emptyCard('No donations yet', 'Create your first food donation above.')
              else
                ListView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: myDonations.length,
                  itemBuilder: (_, i) => _donationTile(myDonations[i]),
                ),

              const SizedBox(height: 24),

              // Incoming requests
              const Text('Incoming Requests',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16,
                      color: Color(AppConstants.textColor))),
              const SizedBox(height: 10),
              if (requests.isLoading)
                const Center(child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)))
              else if (requests.incomingRequests.isEmpty)
                _emptyCard('No requests yet', 'Requests for your donations will appear here.')
              else
                ListView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: requests.incomingRequests.length,
                  itemBuilder: (_, i) {
                    final req = requests.incomingRequests[i];
                    return Card(
                      margin: const EdgeInsets.only(bottom: 8),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      child: ListTile(
                        title: Text(req.donation?.title ?? 'Donation #${req.donationId}',
                            style: const TextStyle(fontWeight: FontWeight.w600)),
                        subtitle: Text('Qty: ${req.quantityRequested} · ${req.status}'),
                        trailing: req.isPending
                            ? Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  IconButton(
                                    icon: const Icon(Icons.check_circle, color: Colors.green),
                                    onPressed: () async {
                                      final ok = await ref.read(requestsProvider.notifier).approveRequest(req.id);
                                      if (ok && context.mounted) {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          const SnackBar(content: Text('Request approved!'),
                                              backgroundColor: Color(AppConstants.primaryColor)));
                                      }
                                    },
                                  ),
                                  IconButton(
                                    icon: const Icon(Icons.cancel, color: Colors.red),
                                    onPressed: () async {
                                      await ref.read(requestsProvider.notifier).rejectRequest(req.id);
                                    },
                                  ),
                                ],
                              )
                            : _statusChip(req.status),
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
          Icon(icon, color: color, size: 26),
          const SizedBox(height: 6),
          Text(value, style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: color)),
          Text(label, style: const TextStyle(fontSize: 11, color: Colors.grey)),
        ],
      ),
    ),
  );

  Widget _donationTile(dynamic d) {
    final colors = {
      'available': Colors.green, 'requested': Colors.blue,
      'expired': Colors.grey, 'completed': Colors.teal,
      'cancelled': Colors.red,
    };
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: ListTile(
        leading: Container(
          width: 44, height: 44,
          decoration: BoxDecoration(color: const Color(AppConstants.primaryLightColor),
              borderRadius: BorderRadius.circular(10)),
          child: Center(child: Text(d.category?.icon ?? '🍽️',
              style: const TextStyle(fontSize: 22))),
        ),
        title: Text(d.title, style: const TextStyle(fontWeight: FontWeight.w600),
            maxLines: 1, overflow: TextOverflow.ellipsis),
        subtitle: Text('${d.quantity} ${d.quantityUnit}',
            style: const TextStyle(color: Colors.grey, fontSize: 12)),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            _statusChip(d.status),
            const SizedBox(width: 6),
            GestureDetector(
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => DonationTrackingScreen(
                    donationId: d.id,
                    donationTitle: d.title,
                  ),
                ),
              ),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: Colors.blue.shade50,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.blue.shade200),
                ),
                child: const Text('Track',
                    style: TextStyle(
                        color: Colors.blue,
                        fontSize: 11,
                        fontWeight: FontWeight.w600)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _statusChip(String status) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
    decoration: BoxDecoration(
      color: Colors.grey.withOpacity(0.1),
      borderRadius: BorderRadius.circular(20),
    ),
    child: Text(status.replaceAll('_', ' '),
        style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: Colors.grey)),
  );

  Widget _emptyCard(String title, String sub) => Card(
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    child: Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        children: [
          const Icon(Icons.inbox, color: Colors.grey, size: 40),
          const SizedBox(height: 8),
          Text(title, style: const TextStyle(fontWeight: FontWeight.w600, color: Colors.grey)),
          Text(sub, style: const TextStyle(color: Colors.grey, fontSize: 12), textAlign: TextAlign.center),
        ],
      ),
    ),
  );
}
