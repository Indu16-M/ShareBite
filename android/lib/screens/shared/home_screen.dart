import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/auth_provider.dart';
import '../../providers/food_provider.dart';
import '../../utils/constants.dart';
import '../../widgets/food_card_widget.dart';
import '../../screens/shared/food_detail_screen.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authProvider);
    final foodState = ref.watch(foodProvider);
    final user = authState.user;

    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        backgroundColor: const Color(AppConstants.primaryColor),
        elevation: 0,
        title: Row(
          children: [
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(color: Colors.white.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
              child: const Center(child: Text('S', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold))),
            ),
            const SizedBox(width: 10),
            const Text('ShareBite', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined, color: Colors.white),
            onPressed: () {},
          ),
        ],
      ),
      body: RefreshIndicator(
        color: const Color(AppConstants.primaryColor),
        onRefresh: () => ref.read(foodProvider.notifier).loadDonations(),
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hero greeting
              Container(
                width: double.infinity,
                padding: const EdgeInsets.fromLTRB(20, 20, 20, 32),
                decoration: const BoxDecoration(
                  color: Color(AppConstants.primaryColor),
                  borderRadius: BorderRadius.only(
                    bottomLeft: Radius.circular(28),
                    bottomRight: Radius.circular(28),
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Hello, ${user?.profile?.fullName ?? 'Friend'}! 👋',
                      style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Find food donations near you',
                      style: TextStyle(color: Colors.white70, fontSize: 14),
                    ),
                    const SizedBox(height: 16),
                    // Search bar
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12)),
                      child: const Row(
                        children: [
                          Icon(Icons.search, color: Colors.grey, size: 20),
                          SizedBox(width: 10),
                          Text('Search food donations...', style: TextStyle(color: Colors.grey, fontSize: 14)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 20),

              // Categories
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: const Text('Categories', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Color(AppConstants.textColor))),
              ),
              const SizedBox(height: 10),
              if (foodState.categories.isNotEmpty)
                SizedBox(
                  height: 90,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    itemCount: foodState.categories.length,
                    itemBuilder: (context, i) {
                      final cat = foodState.categories[i];
                      return Container(
                        margin: const EdgeInsets.symmetric(horizontal: 4),
                        width: 76,
                        child: Column(
                          children: [
                            Container(
                              width: 56,
                              height: 56,
                              decoration: BoxDecoration(
                                color: const Color(AppConstants.primaryLightColor),
                                borderRadius: BorderRadius.circular(16),
                              ),
                              child: Center(child: Text(cat.icon, style: const TextStyle(fontSize: 28))),
                            ),
                            const SizedBox(height: 4),
                            Text(cat.name, style: const TextStyle(fontSize: 11, color: Colors.grey), maxLines: 1, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center),
                          ],
                        ),
                      );
                    },
                  ),
                ),

              const SizedBox(height: 20),

              // Available donations
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Available Near You', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Color(AppConstants.textColor))),
                    Text('${foodState.donations.length} items', style: const TextStyle(color: Colors.grey, fontSize: 12)),
                  ],
                ),
              ),
              const SizedBox(height: 10),

              if (foodState.isLoading)
                const Center(child: Padding(
                  padding: EdgeInsets.all(32),
                  child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)),
                ))
              else if (foodState.donations.isEmpty)
                const Center(
                  child: Padding(
                    padding: EdgeInsets.all(40),
                    child: Column(
                      children: [
                        Text('🍽️', style: TextStyle(fontSize: 48)),
                        SizedBox(height: 8),
                        Text('No donations available', style: TextStyle(color: Colors.grey, fontWeight: FontWeight.w500)),
                        Text('Check back soon!', style: TextStyle(color: Colors.grey, fontSize: 12)),
                      ],
                    ),
                  ),
                )
              else
                ListView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  itemCount: foodState.donations.length,
                  itemBuilder: (context, i) {
                    final d = foodState.donations[i];
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: FoodCardWidget(
                        donation: d,
                        onTap: () => Navigator.push(context, MaterialPageRoute(
                          builder: (_) => FoodDetailScreen(donationId: d.id),
                        )),
                        onRequest: authState.isAuthenticated && (user?.role == 'recipient' || user?.role == 'ngo')
                            ? () async {
                                final ok = await ref.read(foodProvider.notifier).requestFood(d.id, 1);
                                if (ok && context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(content: Text('Request submitted!'), backgroundColor: Color(AppConstants.primaryColor)),
                                  );
                                }
                              }
                            : null,
                      ),
                    );
                  },
                ),
              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }
}
