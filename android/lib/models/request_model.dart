import 'food_model.dart';

class FoodRequest {
  final int id;
  final int donationId;
  final int requesterId;
  final int? orgId;
  final String status;
  final String? notes;
  final int quantityRequested;
  final String requestedAt;
  final String? approvedAt;
  final String? rejectedAt;
  final String? rejectionReason;
  final String createdAt;
  final FoodDonation? donation;

  FoodRequest({
    required this.id,
    required this.donationId,
    required this.requesterId,
    this.orgId,
    required this.status,
    this.notes,
    required this.quantityRequested,
    required this.requestedAt,
    this.approvedAt,
    this.rejectedAt,
    this.rejectionReason,
    required this.createdAt,
    this.donation,
  });

  factory FoodRequest.fromJson(Map<String, dynamic> json) => FoodRequest(
        id: json['id'],
        donationId: json['donation_id'],
        requesterId: json['requester_id'],
        orgId: json['org_id'],
        status: json['status'],
        notes: json['notes'],
        quantityRequested: json['quantity_requested'],
        requestedAt: json['requested_at'],
        approvedAt: json['approved_at'],
        rejectedAt: json['rejected_at'],
        rejectionReason: json['rejection_reason'],
        createdAt: json['created_at'],
        donation: json['donation'] != null
            ? FoodDonation.fromJson(json['donation'])
            : null,
      );

  bool get isApproved => status == 'approved';
  bool get isPending => status == 'pending';
}

class PaginatedRequests {
  final List<FoodRequest> items;
  final int total;
  final int page;
  final int pages;

  PaginatedRequests({
    required this.items,
    required this.total,
    required this.page,
    required this.pages,
  });

  factory PaginatedRequests.fromJson(Map<String, dynamic> json) =>
      PaginatedRequests(
        items: (json['items'] as List).map((e) => FoodRequest.fromJson(e)).toList(),
        total: json['total'],
        page: json['page'],
        pages: json['pages'],
      );
}
