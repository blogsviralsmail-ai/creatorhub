class AppConstants {
  static const String appName = 'CreatorHub';
  static const String appVersion = '1.0.0';
  
  // API
  static const String baseUrl = 'http://localhost:3000/api/v1';
  static const String prodUrl = 'https://api.creatorhub.in/api/v1';
  
  // Storage Keys
  static const String tokenKey = 'access_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userKey = 'user_data';
  static const String onboardingKey = 'onboarding_complete';
  
  // Razorpay
  static const String razorpayKey = 'your-razorpay-key';
  
  // Pagination
  static const int defaultPageSize = 20;
}
