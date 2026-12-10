import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/food_model.dart';
import '../services/api_service.dart';

class FoodState {
  final List<FoodDonation> donations;
  final List<FoodDonation> myDonations;
  final List<FoodCategory> categories;
  final bool isLoading;
  final String? error;
  final int page;
  final int totalPages;

  const FoodState({
    this.donations = const [],
    this.myDonations = const [],
    this.categories = const [],
    this.isLoading = false,
    this.error,
    this.page = 1,
    this.totalPages = 1,
  });

  FoodState copyWith({
    List<FoodDonation>? donations,
    List<FoodDonation>? myDonations,
    List<FoodCategory>? categories,
    bool? isLoading,
    String? error,
    int? page,
    int? totalPages,
  }) => FoodState(
        donations: donations ?? this.donations,
        myDonations: myDonations ?? this.myDonations,
        categories: categories ?? this.categories,
        isLoading: isLoading ?? this.isLoading,
        error: error,
        page: page ?? this.page,
        totalPages: totalPages ?? this.totalPages,
      );
}

class FoodNotifier extends StateNotifier<FoodState> {
  final ApiService _api;

  FoodNotifier(this._api) : super(const FoodState()) {
    loadCategories();
    loadDonations();
  }

  Future<void> loadCategories() async {
    try {
      final res = await _api.dio.get('/food/categories');
      final cats = (res.data as List).map((e) => FoodCategory.fromJson(e)).toList();
      state = state.copyWith(categories: cats);
    } catch (_) {}
  }

  Future<void> loadDonations({
    int page = 1,
    String? search,
    int? categoryId,
    bool? isVegetarian,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final params = <String, dynamic>{
        'page': page,
        'page_size': 20,
        if (search != null && search.isNotEmpty) 'search': search,
        if (categoryId != null) 'category_id': categoryId,
        if (isVegetarian != null) 'is_vegetarian': isVegetarian,
      };
      final res = await _api.dio.get('/food/donations', queryParameters: params);
      final paginated = PaginatedDonations.fromJson(res.data);
      state = state.copyWith(
        donations: paginated.items,
        isLoading: false,
        page: paginated.page,
        totalPages: paginated.pages,
      );
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<FoodDonation?> getDonation(int id) async {
    try {
      final res = await _api.dio.get('/food/donations/$id');
      return FoodDonation.fromJson(res.data);
    } catch (_) {
      return null;
    }
  }

  Future<bool> createDonation(Map<String, dynamic> data) async {
    try {
      await _api.dio.post('/food/donations', data: data);
      await loadDonations();
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<bool> requestFood(int donationId, int quantity, {String? notes}) async {
    try {
      await _api.dio.post('/requests/', data: {
        'donation_id': donationId,
        'quantity_requested': quantity,
        if (notes != null) 'notes': notes,
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<void> getMyDonations() async {
    state = state.copyWith(isLoading: true);
    try {
      final res = await _api.dio.get('/food/donations/my', queryParameters: {'page': 1, 'page_size': 50});
      final paginated = PaginatedDonations.fromJson(res.data);
      state = state.copyWith(myDonations: paginated.items, isLoading: false);
    } catch (_) {
      state = state.copyWith(isLoading: false);
    }
  }
}

final foodProvider = StateNotifierProvider<FoodNotifier, FoodState>((ref) {
  return FoodNotifier(ApiService());
});
