import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:timeago/timeago.dart' as timeago;
import '../../providers/requests_provider.dart';
import '../../utils/constants.dart';

class MyRequestsScreen extends ConsumerStatefulWidget {
  const MyRequestsScreen({super.key});

  @override
  ConsumerState<MyRequestsScreen> createState() => _MyRequestsScreenState();
}

class _MyRequestsScreenState extends ConsumerState<MyRequestsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(requestsProvider.notifier).loadMyRequests();
    });
  }

  Color _statusColor(String status) {
    switch (status) {
      case 'approved':  return Colors.green;
      case 'pending':   return Colors.orange;
      case 'rejected':  return Colors.red;
      case 'cancelled': return Colors.grey;
      default:          return Colors.blue;
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(requestsProvider);

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(title: const Text('My Requests')),
      body: state.isLoading
          ? const Center(child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)))
          : state.myRequests.isEmpty
              ? const Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.inbox, size: 64, color: Colors.grey),
                      SizedBox(height: 16),
                      Text('No requests yet', style: TextStyle(color: Colors.grey, fontSize: 16)),
                      SizedBox(height: 8),
                      Text('Browse food and submit your first request!',
                          style: TextStyle(color: Colors.grey, fontSize: 13)),
                    ],
                  ),
                )
              : RefreshIndicator(
                  color: const Color(AppConstants.primaryColor),
                  onRefresh: () => ref.read(requestsProvider.notifier).loadMyRequests(),
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: state.myRequests.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                    itemBuilder: (_, i) {
                      final req = state.myRequests[i];
                      return Card(
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        child: Padding(
                          padding: const EdgeInsets.all(14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: _statusColor(req.status).withOpacity(0.1),
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                    child: Text(req.status.toUpperCase(),
                                        style: TextStyle(color: _statusColor(req.status),
                                            fontWeight: FontWeight.bold, fontSize: 11)),
                                  ),
                                  const Spacer(),
                                  Text(timeago.format(DateTime.parse(req.createdAt)),
                                      style: const TextStyle(color: Colors.grey, fontSize: 12)),
                                ],
                              ),
                              const SizedBox(height: 10),
                              Text(req.donation?.title ?? 'Donation #${req.donationId}',
                                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15,
                                      color: Color(AppConstants.textColor))),
                              const SizedBox(height: 4),
                              Text('Quantity: ${req.quantityRequested} ${req.donation?.quantityUnit ?? ''}',
                                  style: const TextStyle(color: Colors.grey, fontSize: 13)),
                              if (req.donation?.pickupAddress != null) ...[
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    const Icon(Icons.location_on, size: 14, color: Color(AppConstants.primaryColor)),
                                    const SizedBox(width: 4),
                                    Expanded(
                                      child: Text(req.donation!.pickupAddress,
                                          style: const TextStyle(color: Colors.grey, fontSize: 12),
                                          maxLines: 1, overflow: TextOverflow.ellipsis),
                                    ),
                                  ],
                                ),
                              ],
                              if (req.isApproved) ...[
                                const SizedBox(height: 10),
                                Container(
                                  padding: const EdgeInsets.all(10),
                                  decoration: BoxDecoration(
                                    color: Colors.green.shade50,
                                    borderRadius: BorderRadius.circular(8),
                                    border: Border.all(color: Colors.green.shade200),
                                  ),
                                  child: Row(
                                    children: const [
                                      Icon(Icons.check_circle, color: Colors.green, size: 18),
                                      SizedBox(width: 8),
                                      Expanded(child: Text('Approved! Please collect from pickup location.',
                                          style: TextStyle(color: Colors.green, fontSize: 12))),
                                    ],
                                  ),
                                ),
                              ],
                              if (req.isPending) ...[
                                const SizedBox(height: 10),
                                Align(
                                  alignment: Alignment.centerRight,
                                  child: TextButton(
                                    onPressed: () async {
                                      await ref.read(requestsProvider.notifier).cancelRequest(req.id);
                                      if (context.mounted) {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          const SnackBar(content: Text('Request cancelled')));
                                      }
                                    },
                                    child: const Text('Cancel Request',
                                        style: TextStyle(color: Colors.red, fontSize: 13)),
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
    );
  }
}
