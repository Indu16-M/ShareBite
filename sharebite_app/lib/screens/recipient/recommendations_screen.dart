import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../services/api_service.dart';
import '../../providers/requests_provider.dart';
import '../../utils/constants.dart';
import '../shared/food_detail_screen.dart';

class RecommendationsScreen extends ConsumerStatefulWidget {
  const RecommendationsScreen({super.key});

  @override
  ConsumerState<RecommendationsScreen> createState() => _RecommendationsScreenState();
}

class _RecommendationsScreenState extends ConsumerState<RecommendationsScreen> {
  List<dynamic> _recs = [];
  String _modelNote   = '';
  bool _loading       = true;
  bool? _isVeg;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final params = <String, dynamic>{'top_n': 20};
      if (_isVeg != null) params['is_vegetarian'] = _isVeg;
      final res = await ApiService().dio.get('/recommendations/', queryParameters: params);
      setState(() {
        _recs      = res.data['recommendations'] ?? [];
        _modelNote = res.data['model_note'] ?? '';
        _loading   = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        title: const Text('AI Recommendations'),
        actions: [
          PopupMenuButton<bool?>(
            icon: const Icon(Icons.filter_list, color: Colors.white),
            onSelected: (v) { setState(() => _isVeg = v); _load(); },
            itemBuilder: (_) => [
              const PopupMenuItem(value: null, child: Text('All Types')),
              const PopupMenuItem(value: true, child: Text('🌿 Vegetarian')),
              const PopupMenuItem(value: false, child: Text('🍗 Non-Veg')),
            ],
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)))
          : Column(
              children: [
                // AI transparency banner
                Container(
                  margin: const EdgeInsets.all(12),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.blue.shade50,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: Colors.blue.shade200),
                  ),
                  child: Row(
                    children: [
                      Icon(Icons.info_outline, color: Colors.blue.shade700, size: 18),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          _modelNote.isNotEmpty ? _modelNote
                              : 'Rule-based engine. Weights: Location 30%, Category 25%, Quantity 20%, Deadline 15%, Requirements 10%.',
                          style: TextStyle(fontSize: 11, color: Colors.blue.shade700),
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: _recs.isEmpty
                      ? const Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text('🤖', style: TextStyle(fontSize: 56)),
                              SizedBox(height: 12),
                              Text('No recommendations yet',
                                  style: TextStyle(color: Colors.grey, fontSize: 16)),
                              SizedBox(height: 8),
                              Text('Update your profile with location for better matches.',
                                  style: TextStyle(color: Colors.grey, fontSize: 12),
                                  textAlign: TextAlign.center),
                            ],
                          ),
                        )
                      : RefreshIndicator(
                          color: const Color(AppConstants.primaryColor),
                          onRefresh: _load,
                          child: ListView.separated(
                            padding: const EdgeInsets.fromLTRB(12, 0, 12, 20),
                            itemCount: _recs.length,
                            separatorBuilder: (_, __) => const SizedBox(height: 10),
                            itemBuilder: (_, i) {
                              final rec = _recs[i];
                              final d   = rec['donation'] as Map<String, dynamic>?;
                              final score = rec['score'] as num? ?? 0;
                              return Card(
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                                child: Padding(
                                  padding: const EdgeInsets.all(14),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        children: [
                                          Expanded(
                                            child: Text(d?['title'] ?? 'Donation #${rec['donation_id']}',
                                                style: const TextStyle(fontWeight: FontWeight.bold,
                                                    fontSize: 15, color: Color(AppConstants.textColor))),
                                          ),
                                          Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                            decoration: BoxDecoration(
                                              color: const Color(AppConstants.primaryColor),
                                              borderRadius: BorderRadius.circular(20),
                                            ),
                                            child: Text('${score.toStringAsFixed(0)}%',
                                                style: const TextStyle(color: Colors.white,
                                                    fontWeight: FontWeight.bold, fontSize: 13)),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 8),
                                      // Score bar
                                      ClipRRect(
                                        borderRadius: BorderRadius.circular(4),
                                        child: LinearProgressIndicator(
                                          value: score / 100,
                                          backgroundColor: Colors.grey.shade200,
                                          valueColor: const AlwaysStoppedAnimation(Color(AppConstants.primaryColor)),
                                          minHeight: 6,
                                        ),
                                      ),
                                      const SizedBox(height: 8),
                                      Text(rec['explanation'] ?? '',
                                          style: const TextStyle(color: Colors.grey, fontSize: 12,
                                              fontStyle: FontStyle.italic)),
                                      if (d != null && d['pickup_address'] != null) ...[
                                        const SizedBox(height: 6),
                                        Row(
                                          children: [
                                            const Icon(Icons.location_on, size: 13, color: Color(AppConstants.primaryColor)),
                                            const SizedBox(width: 4),
                                            Expanded(child: Text(d['pickup_address'],
                                                style: const TextStyle(fontSize: 12, color: Colors.grey),
                                                maxLines: 1, overflow: TextOverflow.ellipsis)),
                                          ],
                                        ),
                                      ],
                                      const SizedBox(height: 12),
                                      Row(
                                        children: [
                                          Expanded(
                                            child: OutlinedButton(
                                              onPressed: () => Navigator.push(context,
                                                  MaterialPageRoute(builder: (_) =>
                                                      FoodDetailScreen(donationId: rec['donation_id']))),
                                              style: OutlinedButton.styleFrom(
                                                  side: const BorderSide(color: Color(AppConstants.primaryColor)),
                                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10))),
                                              child: const Text('View', style: TextStyle(color: Color(AppConstants.primaryColor))),
                                            ),
                                          ),
                                          const SizedBox(width: 10),
                                          Expanded(
                                            child: ElevatedButton(
                                              onPressed: () async {
                                                final ok = await ref
                                                    .read(requestsProvider.notifier)
                                                    .submitRequest(rec['donation_id'], 1);
                                                if (ok && context.mounted) {
                                                  ScaffoldMessenger.of(context).showSnackBar(
                                                    const SnackBar(content: Text('Request submitted!'),
                                                        backgroundColor: Color(AppConstants.primaryColor)));
                                                }
                                              },
                                              style: ElevatedButton.styleFrom(
                                                  backgroundColor: const Color(AppConstants.primaryColor),
                                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10))),
                                              child: const Text('Request', style: TextStyle(color: Colors.white)),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
                        ),
                ),
              ],
            ),
    );
  }
}
