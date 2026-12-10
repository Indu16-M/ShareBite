import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/request_model.dart';
import '../services/api_service.dart';

class RequestsState {
  final List<FoodRequest> myRequests;
  final List<FoodRequest> incomingRequests;
  final bool isLoading;
  final String? error;

  const RequestsState({
    this.myRequests = const [],
    this.incomingRequests = const [],
    this.isLoading = false,
    this.error,
  });

  RequestsState copyWith({
    List<FoodRequest>? myRequests,
    List<FoodRequest>? incomingRequests,
    bool? isLoading,
    String? error,
  }) => RequestsState(
    myRequests: myRequests ?? this.myRequests,
    incomingRequests: incomingRequests ?? this.incomingRequests,
    isLoading: isLoading ?? this.isLoading,
    error: error,
  );
}

class RequestsNotifier extends StateNotifier<RequestsState> {
  final ApiService _api;
  RequestsNotifier(this._api) : super(const RequestsState());

  Future<void> loadMyRequests() async {
    state = state.copyWith(isLoading: true);
    try {
      final res = await _api.dio.get('/requests/my', queryParameters: {'page': 1, 'page_size': 50});
      final paginated = PaginatedRequests.fromJson(res.data);
      state = state.copyWith(myRequests: paginated.items, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<void> loadIncomingRequests() async {
    state = state.copyWith(isLoading: true);
    try {
      final res = await _api.dio.get('/requests/incoming', queryParameters: {'page': 1});
      final paginated = PaginatedRequests.fromJson(res.data);
      state = state.copyWith(incomingRequests: paginated.items, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<bool> submitRequest(int donationId, int quantity, {String? notes}) async {
    try {
      await _api.dio.post('/requests/', data: {
        'donation_id': donationId,
        'quantity_requested': quantity,
        if (notes != null && notes.isNotEmpty) 'notes': notes,
      });
      await loadMyRequests();
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<bool> approveRequest(int requestId) async {
    try {
      await _api.dio.put('/requests/$requestId/approve');
      await loadIncomingRequests();
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<bool> rejectRequest(int requestId, {String? reason}) async {
    try {
      await _api.dio.put('/requests/$requestId/reject',
          queryParameters: reason != null ? {'rejection_reason': reason} : null);
      await loadIncomingRequests();
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<bool> cancelRequest(int requestId) async {
    try {
      await _api.dio.put('/requests/$requestId/cancel');
      await loadMyRequests();
      return true;
    } catch (_) {
      return false;
    }
  }
}

final requestsProvider = StateNotifierProvider<RequestsNotifier, RequestsState>((ref) {
  return RequestsNotifier(ApiService());
});
