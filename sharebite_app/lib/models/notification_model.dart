class AppNotification {
  final int id;
  final int userId;
  final String title;
  final String message;
  final String type;
  final String? referenceType;
  final int? referenceId;
  final bool isRead;
  final String createdAt;

  AppNotification({
    required this.id,
    required this.userId,
    required this.title,
    required this.message,
    required this.type,
    this.referenceType,
    this.referenceId,
    required this.isRead,
    required this.createdAt,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) =>
      AppNotification(
        id: json['id'],
        userId: json['user_id'],
        title: json['title'],
        message: json['message'],
        type: json['type'] ?? 'info',
        referenceType: json['reference_type'],
        referenceId: json['reference_id'],
        isRead: json['is_read'] ?? false,
        createdAt: json['created_at'],
      );
}
