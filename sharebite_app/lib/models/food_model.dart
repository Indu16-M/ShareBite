class FoodCategory {
  final int id;
  final String name;
  final String? description;
  final String icon;
  final bool isActive;

  FoodCategory({
    required this.id,
    required this.name,
    this.description,
    required this.icon,
    required this.isActive,
  });

  factory FoodCategory.fromJson(Map<String, dynamic> json) => FoodCategory(
        id: json['id'],
        name: json['name'],
        description: json['description'],
        icon: json['icon'] ?? '🍽️',
        isActive: json['is_active'] ?? true,
      );
}

class FoodDonation {
  final int id;
  final int donorId;
  final int categoryId;
  final String title;
  final String? description;
  final String? foodImageUrl;
  final int quantity;
  final String quantityUnit;
  final bool isVegetarian;
  final String status;
  final String preparedAt;
  final String collectionDeadline;
  final String pickupAddress;
  final double? pickupLat;
  final double? pickupLng;
  final String? storageInfo;
  final String? allergens;
  final String? handlingInstructions;
  final bool isExpired;
  final String createdAt;
  final FoodCategory? category;

  FoodDonation({
    required this.id,
    required this.donorId,
    required this.categoryId,
    required this.title,
    this.description,
    this.foodImageUrl,
    required this.quantity,
    required this.quantityUnit,
    required this.isVegetarian,
    required this.status,
    required this.preparedAt,
    required this.collectionDeadline,
    required this.pickupAddress,
    this.pickupLat,
    this.pickupLng,
    this.storageInfo,
    this.allergens,
    this.handlingInstructions,
    required this.isExpired,
    required this.createdAt,
    this.category,
  });

  factory FoodDonation.fromJson(Map<String, dynamic> json) => FoodDonation(
        id: json['id'],
        donorId: json['donor_id'],
        categoryId: json['category_id'],
        title: json['title'],
        description: json['description'],
        foodImageUrl: json['food_image_url'],
        quantity: json['quantity'],
        quantityUnit: json['quantity_unit'],
        isVegetarian: json['is_vegetarian'] ?? true,
        status: json['status'],
        preparedAt: json['prepared_at'],
        collectionDeadline: json['collection_deadline'],
        pickupAddress: json['pickup_address'],
        pickupLat: (json['pickup_lat'] as num?)?.toDouble(),
        pickupLng: (json['pickup_lng'] as num?)?.toDouble(),
        storageInfo: json['storage_info'],
        allergens: json['allergens'],
        handlingInstructions: json['handling_instructions'],
        isExpired: json['is_expired'] ?? false,
        createdAt: json['created_at'],
        category: json['category'] != null ? FoodCategory.fromJson(json['category']) : null,
      );

  bool get isAvailable => status == 'available' && !isExpired;

  DateTime get deadlineDate => DateTime.parse(collectionDeadline);

  bool get isUrgent {
    final diff = deadlineDate.difference(DateTime.now());
    return diff.inHours < 6 && diff.isNegative == false;
  }
}

class PaginatedDonations {
  final List<FoodDonation> items;
  final int total;
  final int page;
  final int pageSize;
  final int pages;

  PaginatedDonations({
    required this.items,
    required this.total,
    required this.page,
    required this.pageSize,
    required this.pages,
  });

  factory PaginatedDonations.fromJson(Map<String, dynamic> json) => PaginatedDonations(
        items: (json['items'] as List).map((e) => FoodDonation.fromJson(e)).toList(),
        total: json['total'],
        page: json['page'],
        pageSize: json['page_size'],
        pages: json['pages'],
      );
}
