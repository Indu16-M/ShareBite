class UserProfile {
  final int id;
  final int userId;
  final String fullName;
  final String? phone;
  final String? avatarUrl;
  final String? address;
  final double? latitude;
  final double? longitude;
  final String? city;
  final String? state;
  final String? country;

  UserProfile({
    required this.id,
    required this.userId,
    required this.fullName,
    this.phone,
    this.avatarUrl,
    this.address,
    this.latitude,
    this.longitude,
    this.city,
    this.state,
    this.country,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) => UserProfile(
        id: json['id'],
        userId: json['user_id'],
        fullName: json['full_name'] ?? '',
        phone: json['phone'],
        avatarUrl: json['avatar_url'],
        address: json['address'],
        latitude: (json['latitude'] as num?)?.toDouble(),
        longitude: (json['longitude'] as num?)?.toDouble(),
        city: json['city'],
        state: json['state'],
        country: json['country'],
      );
}

class User {
  final int id;
  final String email;
  final String role;
  final bool isActive;
  final bool isVerified;
  final String createdAt;
  final UserProfile? profile;

  User({
    required this.id,
    required this.email,
    required this.role,
    required this.isActive,
    required this.isVerified,
    required this.createdAt,
    this.profile,
  });

  factory User.fromJson(Map<String, dynamic> json) => User(
        id: json['id'],
        email: json['email'],
        role: json['role'],
        isActive: json['is_active'] ?? true,
        isVerified: json['is_verified'] ?? false,
        createdAt: json['created_at'] ?? '',
        profile: json['profile'] != null ? UserProfile.fromJson(json['profile']) : null,
      );

  String get displayName => profile?.fullName ?? email;
}

class AuthResponse {
  final String accessToken;
  final String refreshToken;
  final String tokenType;
  final User user;

  AuthResponse({
    required this.accessToken,
    required this.refreshToken,
    required this.tokenType,
    required this.user,
  });

  factory AuthResponse.fromJson(Map<String, dynamic> json) => AuthResponse(
        accessToken: json['access_token'],
        refreshToken: json['refresh_token'],
        tokenType: json['token_type'],
        user: User.fromJson(json['user']),
      );
}
