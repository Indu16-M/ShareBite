import 'dart:async';
import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../utils/constants.dart';

class DonationTrackingScreen extends StatefulWidget {
  final int donationId;
  final String donationTitle;

  const DonationTrackingScreen({
    super.key,
    required this.donationId,
    required this.donationTitle,
  });

  @override
  State<DonationTrackingScreen> createState() => _DonationTrackingScreenState();
}

class _DonationTrackingScreenState extends State<DonationTrackingScreen> {
  Map<String, dynamic>? _data;
  bool _loading = true;
  DateTime _lastUpdated = DateTime.now();
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _load();
    // Auto-refresh every 30 seconds
    _timer = Timer.periodic(const Duration(seconds: 30), (_) => _load());
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final res = await ApiService().dio.get(
        '/tracking/donation/${widget.donationId}',
      );
      if (mounted) {
        setState(() {
          _data = res.data;
          _loading = false;
          _lastUpdated = DateTime.now();
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        title: Text(
          widget.donationTitle,
          overflow: TextOverflow.ellipsis,
        ),
        backgroundColor: const Color(AppConstants.primaryColor),
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _load,
            tooltip: 'Refresh',
          ),
        ],
      ),
      body: _loading
          ? const Center(
              child: CircularProgressIndicator(
                  color: Color(AppConstants.primaryColor)))
          : _data == null
              ? const Center(child: Text('Unable to load tracking data'))
              : RefreshIndicator(
                  color: const Color(AppConstants.primaryColor),
                  onRefresh: _load,
                  child: SingleChildScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Last updated
                        Row(
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
                            Icon(Icons.access_time,
                                size: 12, color: Colors.grey.shade400),
                            const SizedBox(width: 4),
                            Text(
                              'Updated ${_lastUpdated.hour.toString().padLeft(2,'0')}:${_lastUpdated.minute.toString().padLeft(2,'0')}:${_lastUpdated.second.toString().padLeft(2,'0')}',
                              style: TextStyle(
                                  fontSize: 11, color: Colors.grey.shade400),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),

                        // Donation summary card
                        _donationCard(),
                        const SizedBox(height: 16),

                        // Timeline
                        _timelineCard(),
                        const SizedBox(height: 16),

                        // Receiver / NGO
                        if (_data!['organization'] != null) ...[
                          _orgCard(),
                          const SizedBox(height: 16),
                        ] else if (_data!['receiver'] != null) ...[
                          _receiverCard(),
                          const SizedBox(height: 16),
                        ],

                        // Volunteer
                        if (_data!['volunteer'] != null) ...[
                          _volunteerCard(),
                          const SizedBox(height: 16),
                        ],

                        // No request yet
                        if (_data!['request'] == null)
                          _noRequestCard(),
                      ],
                    ),
                  ),
                ),
    );
  }

  // ── Donation summary ──────────────────────────────────────────────────────

  Widget _donationCard() {
    final d = _data!['donation'];
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(d['title'],
                      style: const TextStyle(
                          fontWeight: FontWeight.bold, fontSize: 16,
                          color: Color(AppConstants.textColor))),
                  const SizedBox(height: 4),
                  Text('${d['quantity']} ${d['quantity_unit']}',
                      style: const TextStyle(color: Colors.grey, fontSize: 13)),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      const Icon(Icons.location_on,
                          size: 13, color: Color(AppConstants.primaryColor)),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(d['pickup_address'],
                            style: const TextStyle(
                                color: Colors.grey, fontSize: 12),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            _statusChip(d['status']),
          ],
        ),
      ),
    );
  }

  // ── Timeline ──────────────────────────────────────────────────────────────

  Widget _timelineCard() {
    final steps = _data!['timeline'] as List<dynamic>;
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                Icon(Icons.timeline,
                    color: Color(AppConstants.primaryColor), size: 20),
                SizedBox(width: 8),
                Text('Delivery Timeline',
                    style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                        color: Color(AppConstants.textColor))),
              ],
            ),
            const SizedBox(height: 16),
            ...List.generate(steps.length, (i) {
              final step = steps[i];
              final done = step['done'] == true;
              final isLast = i == steps.length - 1;
              return IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Circle + line
                    SizedBox(
                      width: 36,
                      child: Column(
                        children: [
                          Container(
                            width: 32,
                            height: 32,
                            decoration: BoxDecoration(
                              color: done
                                  ? const Color(AppConstants.primaryColor)
                                  : Colors.grey.shade200,
                              shape: BoxShape.circle,
                              border: Border.all(
                                color: done
                                    ? const Color(AppConstants.primaryColor)
                                    : Colors.grey.shade300,
                                width: 2,
                              ),
                            ),
                            child: Center(
                              child: done
                                  ? const Icon(Icons.check,
                                      color: Colors.white, size: 16)
                                  : Text(
                                      step['icon'] ?? '○',
                                      style: const TextStyle(fontSize: 14),
                                    ),
                            ),
                          ),
                          if (!isLast)
                            Expanded(
                              child: Container(
                                width: 2,
                                color: done
                                    ? const Color(AppConstants.primaryColor)
                                    : Colors.grey.shade200,
                                margin: const EdgeInsets.symmetric(vertical: 2),
                              ),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 12),
                    // Text
                    Expanded(
                      child: Padding(
                        padding: EdgeInsets.only(bottom: isLast ? 0 : 20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              step['label'],
                              style: TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 14,
                                color: done
                                    ? const Color(AppConstants.textColor)
                                    : Colors.grey.shade400,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              step['description'],
                              style: TextStyle(
                                fontSize: 12,
                                color: done
                                    ? Colors.grey
                                    : Colors.grey.shade300,
                              ),
                            ),
                            if (step['timestamp'] != null) ...[
                              const SizedBox(height: 4),
                              Text(
                                _formatTime(step['timestamp']),
                                style: const TextStyle(
                                    fontSize: 11, color: Colors.grey),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }),
          ],
        ),
      ),
    );
  }

  // ── Organization card ─────────────────────────────────────────────────────

  Widget _orgCard() {
    final org = _data!['organization'];
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                Icon(Icons.business,
                    color: Color(AppConstants.primaryColor), size: 20),
                SizedBox(width: 8),
                Text('Organization Details',
                    style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                        color: Color(AppConstants.textColor))),
              ],
            ),
            const SizedBox(height: 14),
            // Header
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(AppConstants.primaryLightColor),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Row(
                children: [
                  Container(
                    width: 44, height: 44,
                    decoration: BoxDecoration(
                      color: const Color(AppConstants.primaryColor),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Icon(Icons.business,
                        color: Colors.white, size: 22),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(org['name'] ?? 'Organization',
                            style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                color: Color(AppConstants.textColor))),
                        if (org['type'] != null)
                          Text(org['type'],
                              style: const TextStyle(
                                  color: Colors.grey, fontSize: 12)),
                      ],
                    ),
                  ),
                  if (org['status'] == 'approved')
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: Colors.green.shade100,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Text('✓ Verified',
                          style: TextStyle(
                              color: Colors.green,
                              fontSize: 11,
                              fontWeight: FontWeight.bold)),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 10),
            if (org['contact_email'] != null)
              _infoRow(Icons.email_outlined, 'Email', org['contact_email']),
            if (org['contact_phone'] != null)
              _infoRow(Icons.phone_outlined, 'Phone', org['contact_phone']),
            if (org['address'] != null)
              _infoRow(Icons.location_on_outlined, 'Address', org['address']),
            if (org['registration_number'] != null)
              _infoRow(Icons.verified_outlined, 'Registration',
                  org['registration_number']),
          ],
        ),
      ),
    );
  }

  // ── Receiver card ─────────────────────────────────────────────────────────

  Widget _receiverCard() {
    final rec = _data!['receiver'];
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                Icon(Icons.person_outline,
                    color: Color(AppConstants.primaryColor), size: 20),
                SizedBox(width: 8),
                Text('Receiver Details',
                    style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                        color: Color(AppConstants.textColor))),
              ],
            ),
            const SizedBox(height: 14),
            _infoRow(Icons.person_outline, 'Name', rec['full_name'] ?? '—'),
            if (rec['email'] != null)
              _infoRow(Icons.email_outlined, 'Email', rec['email']),
            if (rec['phone'] != null)
              _infoRow(Icons.phone_outlined, 'Phone', rec['phone']),
            if (rec['city'] != null)
              _infoRow(Icons.location_city_outlined, 'City', rec['city']),
          ],
        ),
      ),
    );
  }

  // ── Volunteer card ────────────────────────────────────────────────────────

  Widget _volunteerCard() {
    final vol = _data!['volunteer'];
    final assign = _data!['assignment'];
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                Icon(Icons.local_shipping_outlined,
                    color: Color(AppConstants.primaryColor), size: 20),
                SizedBox(width: 8),
                Text('Delivery Volunteer',
                    style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                        color: Color(AppConstants.textColor))),
              ],
            ),
            const SizedBox(height: 14),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(AppConstants.primaryLightColor),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Row(
                children: [
                  Container(
                    width: 44, height: 44,
                    decoration: BoxDecoration(
                      color: const Color(AppConstants.primaryColor),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Icon(Icons.local_shipping,
                        color: Colors.white, size: 22),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(vol['name'] ?? 'Volunteer',
                            style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                color: Color(AppConstants.textColor))),
                        Text(
                          '${vol['total_deliveries']} deliveries completed',
                          style: const TextStyle(
                              color: Colors.grey, fontSize: 12),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 10),
            if (vol['phone'] != null)
              _infoRow(Icons.phone_outlined, 'Phone', vol['phone']),
            if (assign != null)
              _infoRow(Icons.info_outline, 'Status',
                  assign['status'].toString().replaceAll('_', ' ')),
          ],
        ),
      ),
    );
  }

  // ── No request yet ────────────────────────────────────────────────────────

  Widget _noRequestCard() {
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: const Padding(
        padding: EdgeInsets.all(32),
        child: Column(
          children: [
            Text('📭', style: TextStyle(fontSize: 48)),
            SizedBox(height: 12),
            Text('No requests yet',
                style: TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 16,
                    color: Color(AppConstants.textColor))),
            SizedBox(height: 8),
            Text(
              'Once someone requests this donation, you\'ll see their details and delivery tracking here.',
              style: TextStyle(color: Colors.grey, fontSize: 13),
              textAlign: TextAlign.center,
            ),
            SizedBox(height: 8),
            Text('Auto-refreshing every 30 seconds...',
                style: TextStyle(color: Colors.grey, fontSize: 11)),
          ],
        ),
      ),
    );
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  Widget _infoRow(IconData icon, String label, String value) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Row(
      children: [
        Icon(icon, size: 16, color: const Color(AppConstants.primaryColor)),
        const SizedBox(width: 8),
        Text('$label: ',
            style: const TextStyle(color: Colors.grey, fontSize: 13)),
        Expanded(
          child: Text(value,
              style: const TextStyle(
                  fontWeight: FontWeight.w500,
                  fontSize: 13,
                  color: Color(AppConstants.textColor)),
              overflow: TextOverflow.ellipsis),
        ),
      ],
    ),
  );

  Widget _statusChip(String status) {
    final colors = {
      'available': Colors.green,
      'requested': Colors.blue,
      'approved': Colors.teal,
      'assigned': Colors.purple,
      'pickup_in_progress': Colors.orange,
      'collected': Colors.cyan,
      'delivered': Colors.indigo,
      'completed': const Color(AppConstants.primaryColor),
      'expired': Colors.grey,
      'cancelled': Colors.red,
    };
    final color = colors[status] ?? Colors.grey;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: color.withOpacity(0.4)),
      ),
      child: Text(
        status.replaceAll('_', ' ').toUpperCase(),
        style: TextStyle(
            color: color, fontWeight: FontWeight.bold, fontSize: 10),
      ),
    );
  }

  String _formatTime(String? iso) {
    if (iso == null) return '';
    try {
      final dt = DateTime.parse(iso).toLocal();
      return '${dt.day}/${dt.month}/${dt.year} ${dt.hour.toString().padLeft(2,'0')}:${dt.minute.toString().padLeft(2,'0')}';
    } catch (_) {
      return '';
    }
  }
}
