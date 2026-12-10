class AppConstants {
  // API
  // Your PC's Wi-Fi IP — phone must be on the same Wi-Fi network
  static const String baseUrl = 'http://10.99.129.188:8000/api/v1';
  static const String uploadBaseUrl = 'http://10.99.129.188:8000';

  // Colors
  static const int primaryColor = 0xFF168B52;
  static const int primaryDarkColor = 0xFF105C39;
  static const int primaryLightColor = 0xFFE9F7EF;
  static const int bgColor = 0xFFF6F9F7;
  static const int textColor = 0xFF202B26;

  // Storage keys
  static const String accessTokenKey = 'access_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userKey = 'user_data';

  // Timeouts
  static const int connectTimeoutMs = 15000;
  static const int receiveTimeoutMs = 30000;

  // Pagination
  static const int pageSize = 20;
}
