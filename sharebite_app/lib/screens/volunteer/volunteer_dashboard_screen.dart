import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import '../../services/api_service.dart';
import '../../providers/auth_provider.dart';
import '../../utils/constants.dart';

class VolunteerDashboardScreen extends ConsumerStatefulWidget {
  const VolunteerDashboardScreen({super.key});

  @override
  ConsumerState<VolunteerDashboardScreen> createState() =>
      _VolunteerDashboardScreenState();
}

class _VolunteerDashboardScreenState
    extends ConsumerState<VolunteerDashboardScreen> {
  List<dynamic> _tasks     = [];
  bool _loading            = true;
  int? _updating;
  bool _sharingLocation    = false;
  Timer? _locationTimer;
  String _locationStatus   = 'Location sharing OFF';

  @override
  void initState() {
    super.initState();
    _loadTasks();
  }

  @override
  void dispose() {
    _locationTimer?.cancel();
    super.dispose();
  }

  // ── Load tasks ─────────────────────────────────────────────────────────────

  Future<void> _loadTasks() async {
    setState(() => _loading = true);
    try {
      final res = await ApiService().dio.get('/volunteers/tasks');
      setState(() { _tasks = res.data; _loading = false; });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  // ── Location sharing ───────────────────────────────────────────────────────

  Future<void> _toggleLocationSharing() async {
    if (_sharingLocation) {
      _locationTimer?.cancel();
      setState(() {
        _sharingLocation  = false;
        _locationStatus   = 'Location sharing OFF';
      });
      return;
    }

    // Check permissions
    LocationPermission perm = await Geolocator.checkPermission();
    if (perm == LocationPermission.denied) {
      perm = await Geolocator.requestPermission();
    }
    if (perm == LocationPermission.deniedForever ||
        perm == LocationPermission.denied) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
          content: Text('Location permission required'),
          backgroundColor: Colors.red,
        ));
      }
      return;
    }

    setState(() {
      _sharingLocation = true;
      _locationStatus  = 'Getting location...';
    });

    // Send immediately
    await _sendLocation();

    // Then every 30 seconds
    _locationTimer = Timer.periodic(const Duration(seconds: 30), (_) => _sendLocation());
  }

  Future<void> _sendLocation() async {
    try {
      final pos = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
      await ApiService().dio.put(
        '/tracking/volunteer/location',
        queryParameters: {'lat': pos.latitude, 'lng': pos.longitude},
      );
      if (mounted) {
        setState(() => _locationStatus =
            '📍 ${pos.latitude.toStringAsFixed(4)}, ${pos.longitude.toStringAsFixed(4)}');
      }
    } catch (e) {
      if (mounted) {
        setState(() => _locationStatus = 'Location update failed');
      }
    }
  }

  // ── Update task status ─────────────────────────────────────────────────────

  Future<void> _updateStatus(int id, String status) async {
    setState(() => _updating = id);
    try {
      await ApiService().dio.put('/volunteers/assignments/$id', data: {'status': status});
      await _loadTasks();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text('Status: ${status.replaceAll('_', ' ')}'),
          backgroundColor: const Color(AppConstants.primaryColor),
        ));
      }
    } catch (_) {}
    setState(() => _updating = null);
  }

  @override
  Widget build(BuildContext context) {
    final user   = ref.watch(authProvider).user;
    final active = _tasks.where((t) => !['delivered','cancelled'].contains(t['status'])).length;
    final done   = _tasks.where((t) => t['status'] == 'delivered').length;

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        title: const Text('Volunteer Dashboard'),
        backgroundColor: const Color(AppConstants.primaryColor),
        foregroundColor: Colors.white,
      ),
      body: RefreshIndicator(
        color: const Color(AppConstants.primaryColor),
        onRefresh: _loadTasks,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Welcome
              Text(
                'Hello, ${user?.profile?.fullName.split(' ').first ?? 'Volunteer'}! 🚚',
                style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold,
                    color: Color(AppConstants.textColor)),
              ),
              const Text('Help deliver food to those in need',
                  style: TextStyle(color: Colors.grey)),
              const SizedBox(height: 20),

              // ── LIVE LOCATION TOGGLE ──────────────────────────────────────
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: _sharingLocation
                      ? Colors.green.shade50
                      : const Color(AppConstants.primaryLightColor),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: _sharingLocation
                        ? Colors.green.shade300
                        : const Color(AppConstants.primaryColor).withOpacity(0.3),
                    width: 2,
                  ),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 48,
                      height: 48,
                      decoration: BoxDecoration(
                        color: _sharingLocation ? Colors.green : const Color(AppConstants.primaryColor),
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: const Icon(Icons.location_on, color: Colors.white, size: 26),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _sharingLocation ? 'Sharing Live Location' : 'Share My Location',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              fontSize: 15,
                              color: _sharingLocation ? Colors.green.shade800 : const Color(AppConstants.textColor),
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            _sharingLocation
                                ? _locationStatus
                                : 'Donors & recipients see your position',
                            style: TextStyle(
                              fontSize: 11,
                              color: _sharingLocation ? Colors.green.shade600 : Colors.grey,
                            ),
                          ),
                          if (_sharingLocation) ...[
                            const SizedBox(height: 4),
                            Row(
                              children: [
                                Container(
                                  width: 8, height: 8,
                                  decoration: const BoxDecoration(
                                    color: Colors.green, shape: BoxShape.circle),
                                ),
                                const SizedBox(width: 6),
                                const Text('Updates every 30 seconds',
                                    style: TextStyle(fontSize: 10, color: Colors.green)),
                              ],
                            ),
                          ],
                        ],
                      ),
                    ),
                    Switch(
                      value: _sharingLocation,
                      onChanged: (_) => _toggleLocationSharing(),
                      activeColor: Colors.green,
                    ),
                  ],
                ),
              ),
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
              const SizedBox(height: 20),

              // Tasks heading
              const Text('My Assignments',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16,
                      color: Color(AppConstants.textColor))),
              const SizedBox(height: 10),

              if (_loading)
                const Center(child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)))
              else if (_tasks.isEmpty)
                _emptyCard()
              else
                ListView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: _tasks.length,
                  itemBuilder: (_, i) => _taskCard(_tasks[i]),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _taskCard(Map<String, dynamic> task) {
    final status = task['status'] as String;
    final Map<String, Map<String, dynamic>> actions = {
      'assigned':           {'next': 'accepted',          'label': 'Accept Task'},
      'accepted':           {'next': 'pickup_in_progress','label': 'Start Pickup'},
      'pickup_in_progress': {'next': 'collected',          'label': 'Mark Collected'},
      'collected':          {'next': 'delivered',           'label': 'Mark Delivered'},
    };
    final action = actions[status];

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                _statusChip(status),
                const Spacer(),
                Text('Task #${task['id']}',
                    style: const TextStyle(color: Colors.grey, fontSize: 12)),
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
            if (task['assigned_at'] != null) ...[
              const SizedBox(height: 4),
              Text(
                'Assigned: ${_fmt(task['assigned_at'])}',
                style: const TextStyle(color: Colors.grey, fontSize: 11),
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

  Widget _emptyCard() => Card(
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
    child: const Padding(
      padding: EdgeInsets.all(32),
      child: Column(
        children: [
          Icon(Icons.local_shipping_outlined, size: 48, color: Colors.grey),
          SizedBox(height: 12),
          Text('No assignments yet',
              style: TextStyle(color: Colors.grey, fontSize: 15)),
          SizedBox(height: 8),
          Text("You'll be assigned when food requests are approved.",
              style: TextStyle(color: Colors.grey, fontSize: 12),
              textAlign: TextAlign.center),
        ],
      ),
    ),
  );

  String _fmt(String? iso) {
    if (iso == null) return '';
    try {
      final dt = DateTime.parse(iso).toLocal();
      return '${dt.day}/${dt.month} ${dt.hour.toString().padLeft(2,'0')}:${dt.minute.toString().padLeft(2,'0')}';
    } catch (_) { return ''; }
  }
}
