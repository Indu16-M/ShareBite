import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../services/api_service.dart';
import '../../providers/auth_provider.dart';
import '../../utils/constants.dart';

class VolunteerDashboardScreen extends ConsumerStatefulWidget {
  const VolunteerDashboardScreen({super.key});

  @override
  ConsumerState<VolunteerDashboardScreen> createState() => _VolunteerDashboardScreenState();
}

class _VolunteerDashboardScreenState extends ConsumerState<VolunteerDashboardScreen> {
  List<dynamic> _tasks = [];
  bool _loading = true;
  int? _updating;

  @override
  void initState() {
    super.initState();
    _loadTasks();
  }

  Future<void> _loadTasks() async {
    setState(() => _loading = true);
    try {
      final res = await ApiService().dio.get('/volunteers/tasks');
      setState(() { _tasks = res.data; _loading = false; });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Future<void> _updateStatus(int id, String status) async {
    setState(() => _updating = id);
    try {
      await ApiService().dio.put('/volunteers/assignments/$id', data: {'status': status});
      await _loadTasks();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text('Status updated: ${status.replaceAll('_', ' ')}'),
          backgroundColor: const Color(AppConstants.primaryColor),
        ));
      }
    } catch (_) {}
    setState(() => _updating = null);
  }

  @override
  Widget build(BuildContext context) {
    final user   = ref.watch(authProvider).user;
    final active = _tasks.where((t) => !['delivered', 'cancelled'].contains(t['status'])).length;
    final done   = _tasks.where((t) => t['status'] == 'delivered').length;

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(title: const Text('Volunteer Dashboard')),
      body: RefreshIndicator(
        color: const Color(AppConstants.primaryColor),
        onRefresh: _loadTasks,
        child: _loading
            ? const Center(child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)))
            : SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Hello, ${user?.profile?.fullName.split(' ').first ?? 'Volunteer'}! 🚚',
                        style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold,
                            color: Color(AppConstants.textColor))),
                    const Text('Help deliver food to those in need',
                        style: TextStyle(color: Colors.grey)),
                    const SizedBox(height: 20),

                    // Stats
                    Row(
                      children: [
                        Expanded(child: _stat('Total', _tasks.length.toString(), Icons.assignment, Colors.blue)),
                        const SizedBox(width: 10),
                        Expanded(child: _stat('Active', active.toString(), Icons.local_shipping, Colors.orange)),
                        const SizedBox(width: 10),
                        Expanded(child: _stat('Done', done.toString(), Icons.check_circle, Colors.green)),
                      ],
                    ),
                    const SizedBox(height: 24),

                    const Text('My Assignments',
                        style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16,
                            color: Color(AppConstants.textColor))),
                    const SizedBox(height: 10),

                    if (_tasks.isEmpty)
                      const Card(
                        child: Padding(
                          padding: EdgeInsets.all(32),
                          child: Column(
                            children: [
                              Icon(Icons.local_shipping_outlined, size: 48, color: Colors.grey),
                              SizedBox(height: 12),
                              Text('No assignments yet', style: TextStyle(color: Colors.grey, fontSize: 15)),
                              SizedBox(height: 8),
                              Text("You'll be assigned when food requests are approved.",
                                  style: TextStyle(color: Colors.grey, fontSize: 12),
                                  textAlign: TextAlign.center),
                            ],
                          ),
                        ),
                      )
                    else
                      ListView.builder(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        itemCount: _tasks.length,
                        itemBuilder: (_, i) {
                          final task   = _tasks[i];
                          final status = task['status'] as String;
                          return _taskCard(task, status);
                        },
                      ),
                  ],
                ),
              ),
      ),
    );
  }

  Widget _taskCard(Map<String, dynamic> task, String status) {
    final Map<String, Map<String, dynamic>> actions = {
      'assigned':           {'next': 'accepted',         'label': 'Accept Task'},
      'accepted':           {'next': 'pickup_in_progress', 'label': 'Start Pickup'},
      'pickup_in_progress': {'next': 'collected',         'label': 'Mark Collected'},
      'collected':          {'next': 'delivered',          'label': 'Mark Delivered'},
    };
    final action = actions[status];

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                _statusChip(status),
                const Spacer(),
                Text('Task #${task['id']}', style: const TextStyle(color: Colors.grey, fontSize: 12)),
              ],
            ),
            const SizedBox(height: 10),
            Text(task['donation_title'] ?? 'Pickup Task',
                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15,
                    color: Color(AppConstants.textColor))),
            if (task['pickup_address'] != null) ...[
              const SizedBox(height: 6),
              Row(
                children: [
                  const Icon(Icons.location_on, size: 14, color: Color(AppConstants.primaryColor)),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(task['pickup_address'],
                        style: const TextStyle(color: Colors.grey, fontSize: 12),
                        maxLines: 2, overflow: TextOverflow.ellipsis),
                  ),
                ],
              ),
            ],
            if (action != null) ...[
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _updating == task['id']
                      ? null
                      : () => _updateStatus(task['id'], action['next']! as String),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(AppConstants.primaryColor),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    padding: const EdgeInsets.symmetric(vertical: 10),
                  ),
                  child: _updating == task['id']
                      ? const SizedBox(height: 18, width: 18,
                          child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                      : Text(action['label']! as String,
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600)),
                ),
              ),
            ],
          ],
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

  Widget _statusChip(String status) {
    final colors = {
      'assigned': Colors.blue, 'accepted': Colors.indigo,
      'pickup_in_progress': Colors.orange, 'collected': Colors.cyan,
      'delivered': Colors.green, 'cancelled': Colors.grey,
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: (colors[status] ?? Colors.grey).withOpacity(0.1),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: (colors[status] ?? Colors.grey).withOpacity(0.4)),
      ),
      child: Text(status.replaceAll('_', ' ').toUpperCase(),
          style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold,
              color: colors[status] ?? Colors.grey)),
    );
  }
}
