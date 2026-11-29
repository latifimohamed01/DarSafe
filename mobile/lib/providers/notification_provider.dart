import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import '../core/api_client.dart';
import '../core/constants.dart';

class NotificationItem {
  final String id;
  final String type;   // message | incident | event | user
  final String title;
  final String body;
  final int count;
  final DateTime? timestamp;
  final dynamic ref;

  const NotificationItem({
    required this.id,
    required this.type,
    required this.title,
    required this.body,
    required this.count,
    this.timestamp,
    this.ref,
  });

  factory NotificationItem.fromJson(Map<String, dynamic> j) => NotificationItem(
    id:        j['id'] as String,
    type:      j['type'] as String,
    title:     j['title'] as String,
    body:      j['body'] as String? ?? '',
    count:     j['count'] as int? ?? 1,
    timestamp: j['timestamp'] != null ? DateTime.tryParse(j['timestamp'] as String) : null,
    ref:       j['ref'],
  );
}

class NotificationProvider with ChangeNotifier {
  final ApiClient _api = ApiClient();

  int _totalCount = 0;
  List<NotificationItem> _notifications = [];
  bool _initialized = false;
  Timer? _timer;

  int get totalCount => _totalCount;
  List<NotificationItem> get notifications => _notifications;
  bool get hasNew => _totalCount > 0;

  /// Start polling. Call once after login.
  void startPolling() {
    _fetch(); // immediate first fetch
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 30), (_) => _fetch());
  }

  /// Stop polling. Call on logout.
  void stopPolling() {
    _timer?.cancel();
    _timer = null;
    _totalCount = 0;
    _notifications = [];
    _initialized = false;
    notifyListeners();
  }

  Future<void> refresh() => _fetch();

  Future<void> _fetch() async {
    try {
      final res = await _api.getRequest(AppConstants.notificationsEndpoint);
      if (res.statusCode == 200) {
        final data = json.decode(res.body) as Map<String, dynamic>;
        _totalCount = data['totalCount'] as int? ?? 0;
        _notifications = ((data['notifications'] as List?) ?? [])
            .map((e) => NotificationItem.fromJson(e as Map<String, dynamic>))
            .toList();
        _initialized = true;
        notifyListeners();
      }
    } catch (_) {
      // Silently fail — polling should never crash the app
    }
  }
}
