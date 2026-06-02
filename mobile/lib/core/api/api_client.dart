import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/app_constants.dart';

class ApiClient {
  late final Dio _dio;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  ApiClient() {
    _dio = Dio(BaseOptions(
      baseUrl: AppConstants.baseUrl,
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {'Content-Type': 'application/json'},
    ));

    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.read(key: AppConstants.tokenKey);
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
      onError: (error, handler) async {
        if (error.response?.statusCode == 401) {
          final refreshed = await _refreshToken();
          if (refreshed) {
            final token = await _storage.read(key: AppConstants.tokenKey);
            error.requestOptions.headers['Authorization'] = 'Bearer $token';
            final response = await _dio.fetch(error.requestOptions);
            handler.resolve(response);
            return;
          }
        }
        handler.next(error);
      },
    ));
  }

  Future<bool> _refreshToken() async {
    try {
      final refreshToken = await _storage.read(key: AppConstants.refreshTokenKey);
      if (refreshToken == null) return false;

      final response = await Dio(BaseOptions(baseUrl: AppConstants.baseUrl))
          .post('/auth/refresh', data: {'refreshToken': refreshToken});

      if (response.statusCode == 200) {
        await _storage.write(key: AppConstants.tokenKey, value: response.data['accessToken']);
        return true;
      }
    } catch (_) {}
    return false;
  }

  // Auth
  Future<Response> sendOtp(String phone) =>
      _dio.post('/auth/send-otp', data: {'phone': phone});

  Future<Response> verifyOtp(String phone, String code, String role) =>
      _dio.post('/auth/verify-otp', data: {'phone': phone, 'code': code, 'role': role});

  // User
  Future<Response> getMe() => _dio.get('/users/me');

  Future<Response> updateProfile(Map<String, dynamic> data) =>
      _dio.put('/users/me', data: data);

  Future<Response> getInfluencerProfile() =>
      _dio.get('/users/me/influencer-profile');

  Future<Response> updateInfluencerProfile(Map<String, dynamic> data) =>
      _dio.put('/users/me/influencer-profile', data: data);

  Future<Response> getBrandProfile() =>
      _dio.get('/users/me/brand-profile');

  Future<Response> updateBrandProfile(Map<String, dynamic> data) =>
      _dio.put('/users/me/brand-profile', data: data);

  Future<Response> discoverInfluencers({Map<String, dynamic>? params}) =>
      _dio.get('/users/influencers/discover', queryParameters: params);

  // Campaigns
  Future<Response> getCampaignFeed({Map<String, dynamic>? params}) =>
      _dio.get('/campaigns/feed', queryParameters: params);

  Future<Response> getMyCampaigns({String? status}) =>
      _dio.get('/campaigns/my-campaigns', queryParameters: status != null ? {'status': status} : null);

  Future<Response> createCampaign(Map<String, dynamic> data) =>
      _dio.post('/campaigns', data: data);

  Future<Response> getCampaignById(String id) =>
      _dio.get('/campaigns/$id');

  Future<Response> applyToCampaign(String campaignId, Map<String, dynamic> data) =>
      _dio.post('/campaigns/$campaignId/apply', data: data);

  Future<Response> getMyApplications({String? status}) =>
      _dio.get('/campaigns/my-applications', queryParameters: status != null ? {'status': status} : null);

  Future<Response> submitContent(String applicationId, Map<String, dynamic> data) =>
      _dio.post('/campaigns/applications/$applicationId/submit-content', data: data);

  // Chat
  Future<Response> getConversations() => _dio.get('/chat/conversations');

  Future<Response> getMessages(String conversationId, {int page = 1}) =>
      _dio.get('/chat/conversations/$conversationId/messages', queryParameters: {'page': page});

  Future<Response> sendMessage(String conversationId, String content) =>
      _dio.post('/chat/conversations/$conversationId/messages', data: {'content': content});

  // Payments
  Future<Response> createPaymentOrder(Map<String, dynamic> data) =>
      _dio.post('/payments/create-order', data: data);

  Future<Response> verifyPayment(Map<String, dynamic> data) =>
      _dio.post('/payments/verify', data: data);

  Future<Response> getWallet() => _dio.get('/payments/wallet');

  // Notifications
  Future<Response> getNotifications({int page = 1}) =>
      _dio.get('/notifications', queryParameters: {'page': page});

  Future<Response> markNotificationRead(String id) =>
      _dio.patch('/notifications/$id/read');

  // Save/clear tokens
  Future<void> saveTokens(String accessToken, String refreshToken) async {
    await _storage.write(key: AppConstants.tokenKey, value: accessToken);
    await _storage.write(key: AppConstants.refreshTokenKey, value: refreshToken);
  }

  Future<void> clearTokens() async {
    await _storage.delete(key: AppConstants.tokenKey);
    await _storage.delete(key: AppConstants.refreshTokenKey);
  }

  Future<bool> hasToken() async {
    final token = await _storage.read(key: AppConstants.tokenKey);
    return token != null;
  }
}
