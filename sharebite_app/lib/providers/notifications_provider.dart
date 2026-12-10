import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/notification_model.dart';
import '../services/api_service.dart';

class NotificationsState {
  final List<AppNotification> notifications;
  final int unreadCount;
  final bool isLoading;

  const NotificationsState({
    this.notifications = const [],
    this.unreadCount = 0,
    this.isLoading = false,
  });

  NotificationsState copyWith({
    List<AppNotification>? notifications,
    int? unreadCount,
    bool? isLoading,
  }) => NotificationsState(
    notifications: notifications ?? this.notifications,
    unreadCount: unreadCount ?? this.unreadCount,
    isLoading: isLoading ?? this.isLoading,
  );
}

class NotificationsNotifier extends StateNotifier<NotificationsState> {
  final ApiService _api;
  NotificationsNotifier(this._api) : super(const NotificationsState()) {
    load();
  }

  Future<void> load() async {
    state = state.copyWith(isLoading: true);
    try {
      final res = await _api.dio.get('/notifications/');
      final items = (res.data['items'] as List)
          .map((e) => AppNotification.fromJson(e))
          .toList();
      state = state.copyWith(
        notifications: items,
        unreadCount: res.data['unread_count'] ?? 0,
        isLoading: false,
      );
    } catch (_) {
      state = state.copyWith(isLoading: false);
    }
  }

  Future<void> markRead(int id) async {
    try {
      await _api.dio.put('/notifications/$id/read');
      state = state.copyWith(
        notifications: state.notifications
            .map((n) => n.id == id
                ? AppNotification(
                    id: n.id, userId: n.userId, title: n.title,
                    message: n.message, type: n.type,
                    referenceType: n.referenceType, referenceId: n.referenceId,
                    isRead: true, createdAt: n.createdAt)
                : n)
            .toList(),
        unreadCount: (state.unreadCount - 1).clamp(0, 999),
      );
    } catch (_) {}
  }

  Future<void> markAllRead() async {
    try {
      await _api.dio.put('/notifications/read-all');
      state = state.copyWith(
        notifications: state.notifications
            .map((n) => AppNotification(
                id: n.id, userId: n.userId, title: n.title,
                message: n.message, type: n.type,
                referenceType: n.referenceType, referenceId: n.referenceId,
                isRead: true, createdAt: n.createdAt))
            .toList(),
        unreadCount: 0,
      );
    } catch (_) {}
  }
}

final notificationsProvider =
    StateNotifierProvider<NotificationsNotifier, NotificationsState>((ref) {
  return NotificationsNotifier(ApiService());
});
