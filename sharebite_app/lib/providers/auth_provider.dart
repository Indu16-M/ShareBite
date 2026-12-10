import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/user_model.dart';
import '../services/api_service.dart';

class AuthState {
  final User? user;
  final bool isLoading;
  final String? error;

  const AuthState({this.user, this.isLoading = false, this.error});

  bool get isAuthenticated => user != null;

  AuthState copyWith({User? user, bool? isLoading, String? error}) {
    return AuthState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  final ApiService _api;

  AuthNotifier(this._api) : super(const AuthState()) {
    _loadUser();
  }

  Future<void> _loadUser() async {
    state = state.copyWith(isLoading: true);
    final token = await _api.getAccessToken();
    if (token == null) {
      state = const AuthState();
      return;
    }
    try {
      final res = await _api.dio.get('/auth/me');
      state = AuthState(user: User.fromJson(res.data));
    } catch (_) {
      await _api.clearTokens();
      state = const AuthState();
    }
  }

  Future<bool> login(String email, String password) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final res = await _api.dio.post('/auth/login', data: {
        'email': email,
        'password': password,
      });
      final auth = AuthResponse.fromJson(res.data);
      await _api.saveTokens(auth.accessToken, auth.refreshToken);
      state = AuthState(user: auth.user);
      return true;
    } catch (e) {
      final msg = _extractError(e);
      state = AuthState(error: msg);
      return false;
    }
  }

  Future<bool> register({
    required String email,
    required String password,
    required String role,
    required String fullName,
    String? phone,
    String? city,
    String? state_,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final res = await _api.dio.post('/auth/register', data: {
        'email': email,
        'password': password,
        'role': role,
        'full_name': fullName,
        if (phone != null) 'phone': phone,
        if (city != null) 'city': city,
        if (state_ != null) 'state': state_,
      });
      final auth = AuthResponse.fromJson(res.data);
      await _api.saveTokens(auth.accessToken, auth.refreshToken);
      state = AuthState(user: auth.user);
      return true;
    } catch (e) {
      final msg = _extractError(e);
      state = AuthState(error: msg);
      return false;
    }
  }

  Future<void> logout() async {
    await _api.clearTokens();
    state = const AuthState();
  }

  String _extractError(dynamic e) {
    if (e is Exception) {
      return e.toString().replaceAll('Exception:', '').trim();
    }
    return 'An error occurred';
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(ApiService());
});
