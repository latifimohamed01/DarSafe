import 'dart:convert';
import 'package:flutter/material.dart';
import '../core/api_client.dart';
import '../core/constants.dart';
import '../core/storage_service.dart';

class AuthProvider with ChangeNotifier {
  final ApiClient _apiClient = ApiClient();

  bool _isAuthenticated = false;
  bool _isInitializing = true;
  Map<String, dynamic>? _user;

  bool get isAuthenticated => _isAuthenticated;
  bool get isInitializing  => _isInitializing;
  Map<String, dynamic>? get user => _user;

  AuthProvider() {
    _checkStoredToken();
  }

  // ── Start-up: check if we have a valid stored token ─────────────────────────
  Future<void> _checkStoredToken() async {
    try {
      final token = await StorageService.read(key: AppConstants.tokenKey);
      if (token != null && token.isNotEmpty) {
        _isAuthenticated = true;
        // Try to restore cached user info
        final userJson = await StorageService.read(key: 'cached_user');
        if (userJson != null) {
          _user = json.decode(userJson) as Map<String, dynamic>;
        }
      }
    } catch (e) {
      debugPrint('Auth check error: $e');
    } finally {
      _isInitializing = false;
      notifyListeners();
    }
  }

  // ── Login ────────────────────────────────────────────────────────────────────
  Future<bool> login(String username, String password) async {
    try {
      final response = await _apiClient.postRequest(
        AppConstants.loginEndpoint,
        {'username': username, 'password': password},
      );

      debugPrint('Login status: ${response.statusCode}');
      debugPrint('Login body: ${response.body}');

      if (response.statusCode == 200) {
        final data = json.decode(response.body) as Map<String, dynamic>;

        // ── Token resolution order ──────────────────────────────────────────
        // 1. Body token (works on web + native — our preferred path now that
        //    the backend returns it in the JSON response)
        String? token = data['token'] as String?;

        // 2. Fallback: extract from Set-Cookie header (native only; browsers
        //    block this header for security but native http exposes it)
        if ((token == null || token.isEmpty) && response.headers['set-cookie'] != null) {
          final rawCookie = response.headers['set-cookie']!;
          final match = RegExp(r'jwt=([^;]+)').firstMatch(rawCookie);
          if (match != null) token = match.group(1);
        }

        if (token != null && token.isNotEmpty) {
          await StorageService.write(key: AppConstants.tokenKey, value: token);

          final userData = data['user'] as Map<String, dynamic>?;
          _user = userData;
          if (userData != null) {
            await StorageService.write(key: 'cached_user', value: json.encode(userData));
          }

          _isAuthenticated = true;
          notifyListeners();
          return true;
        }

        // 3. Last resort: backend returned success+user but no token (shouldn't
        //    happen with the fixed backend, kept as safety net)
        if (data['success'] == true && data['user'] != null) {
          debugPrint('⚠️ No token in body — using session marker (limited functionality)');
          final userData = data['user'] as Map<String, dynamic>;
          _user = userData;
          await StorageService.write(
            key: AppConstants.tokenKey,
            value: 'MISSING_TOKEN',
          );
          _isAuthenticated = true;
          notifyListeners();
          return true;
        }
      } else if (response.statusCode == 403) {
        // Account pending approval
        final data = json.decode(response.body) as Map<String, dynamic>;
        debugPrint('Account pending: ${data['message']}');
      }

      return false;
    } catch (e) {
      debugPrint('Login error: $e');
      return false;
    }
  }

  // ── Logout ───────────────────────────────────────────────────────────────────
  Future<void> logout() async {
    // Clear local storage first (so UI responds instantly)
    await StorageService.delete(key: AppConstants.tokenKey);
    await StorageService.delete(key: 'cached_user');
    _isAuthenticated = false;
    _user = null;
    notifyListeners();
    // Tell the backend to clear the cookie (best-effort)
    try {
      await _apiClient.postRequest(AppConstants.logoutEndpoint, {});
    } catch (_) {}
  }
}
