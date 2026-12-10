import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:timeago/timeago.dart' as timeago;
import '../models/food_model.dart';
import '../utils/constants.dart';

class FoodCardWidget extends StatelessWidget {
  final FoodDonation donation;
  final VoidCallback? onTap;
  final VoidCallback? onRequest;

  const FoodCardWidget({
    super.key,
    required this.donation,
    this.onTap,
    this.onRequest,
  });

  @override
  Widget build(BuildContext context) {
    final deadline = DateTime.parse(donation.collectionDeadline);
    final isUrgent = deadline.difference(DateTime.now()).inHours < 6 &&
        !deadline.isBefore(DateTime.now());

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Image
            SizedBox(
              height: 160,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  donation.foodImageUrl != null
                      ? CachedNetworkImage(
                          imageUrl: '${AppConstants.uploadBaseUrl}${donation.foodImageUrl}',
                          fit: BoxFit.cover,
                          placeholder: (_, __) => Container(color: const Color(AppConstants.primaryLightColor)),
                          errorWidget: (_, __, ___) => _placeholder(),
                        )
                      : _placeholder(),
                  Positioned(
                    top: 8,
                    left: 8,
                    child: Wrap(
                      spacing: 4,
                      children: [
                        _statusChip(donation.status),
                        if (donation.isVegetarian)
                          _chip('🌿 Veg', Colors.green),
                        if (isUrgent)
                          _chip('Urgent', Colors.red),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            // Content
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    donation.title,
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  if (donation.category != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      '${donation.category!.icon} ${donation.category!.name}',
                      style: const TextStyle(color: Color(AppConstants.primaryColor), fontSize: 12),
                    ),
                  ],
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      const Icon(Icons.people, size: 14, color: Color(AppConstants.primaryColor)),
                      const SizedBox(width: 4),
                      Text('${donation.quantity} ${donation.quantityUnit}', style: const TextStyle(fontSize: 12, color: Colors.grey)),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      const Icon(Icons.location_on, size: 14, color: Color(AppConstants.primaryColor)),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(
                          donation.pickupAddress,
                          style: const TextStyle(fontSize: 12, color: Colors.grey),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Icon(Icons.access_time, size: 14, color: isUrgent ? Colors.red : const Color(AppConstants.primaryColor)),
                      const SizedBox(width: 4),
                      Text(
                        'Collect ${timeago.format(deadline, allowFromNow: true)}',
                        style: TextStyle(fontSize: 12, color: isUrgent ? Colors.red : Colors.grey),
                      ),
                    ],
                  ),
                  if (onRequest != null && donation.isAvailable) ...[
                    const SizedBox(height: 10),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: onRequest,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(AppConstants.primaryColor),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                          padding: const EdgeInsets.symmetric(vertical: 8),
                        ),
                        child: const Text('Request Food', style: TextStyle(color: Colors.white, fontSize: 13)),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _placeholder() => Container(
    color: const Color(AppConstants.primaryLightColor),
    child: const Center(child: Text('🍽️', style: TextStyle(fontSize: 48))),
  );

  Widget _chip(String label, Color color) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
    decoration: BoxDecoration(
      color: color.withOpacity(0.9),
      borderRadius: BorderRadius.circular(20),
    ),
    child: Text(label, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600)),
  );

  Widget _statusChip(String status) {
    final colors = {
      'available': Colors.green,
      'requested': Colors.blue,
      'expired': Colors.grey,
      'completed': Colors.teal,
    };
    return _chip(status.replaceAll('_', ' '), colors[status] ?? Colors.grey);
  }
}
