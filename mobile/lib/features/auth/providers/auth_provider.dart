import 'package:flutter/material.dart';
import '../../../core/api/api_client.dart';

enum AuthState { initial, loading, otpSent, authenticated, error }

class AuthProvider extends ChangeNotifier {
  final ApiClient _api = ApiClient();
  
  AuthState _state = AuthState.initial;
  String? _errorMessage;
  Map<String, dynamic>? _user;
  bool _isNewUser = false;
  String _selectedRole = 'influencer';

  AuthState get state => _state;
  String? get errorMessage => _errorMessage;
  Map<String, dynamic>? get user => _user;
  bool get isNewUser => _isNewUser;
  String get selectedRole => _selectedRole;
  bool get isAuthenticated => _state == AuthState.authenticated;

  void setRole(String role) {
    _selectedRole = role;
    notifyListeners();
  }

  Future<bool> sendOtp(String phone) async {
    _state = AuthState.loading;
    _errorMessage = null;
    notifyListeners();

    try {
      await _api.sendOtp(phone);
      _state = AuthState.otpSent;
      notifyListeners();
      return true;
    } catch (e) {
      _state = AuthState.error;
      _errorMessage = _extractError(e);
      notifyListeners();
      return false;
    }
  }

  Future<bool> verifyOtp(String phone, String code) async {
    _state = AuthState.loading;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _api.verifyOtp(phone, code, _selectedRole);
      final data = response.data;
      
      await _api.saveTokens(data['accessToken'], data['refreshToken']);
      _user = data['user'];
      _isNewUser = data['isNewUser'];
      _state = AuthState.authenticated;
      notifyListeners();
      return true;
    } catch (e) {
      _state = AuthState.error;
      _errorMessage = _extractError(e);
      notifyListeners();
      return false;
    }
  }

  Future<void> checkAuthStatus() async {
    final hasToken = await _api.hasToken();
    if (hasToken) {
      try {
        final response = await _api.getMe();
        _user = response.data;
        _state = AuthState.authenticated;
      } catch (_) {
        await _api.clearTokens();
        _state = AuthState.initial;
      }
    }
    notifyListeners();
  }

  Future<void> logout() async {
    await _api.clearTokens();
    _user = null;
    _state = AuthState.initial;
    notifyListeners();
  }

  String _extractError(dynamic e) {
    if (e is Exception) {
      return e.toString().replaceAll('Exception: ', '');
    }
    return 'Something went wrong';
  }
}
