import 'package:flutter/foundation.dart';

class AppConstants {
  static const String baseUrl = 'http://172.20.10.6:5000/api';

  // ── Auth ──────────────────────────────────────────────────────────────────
  static const String loginEndpoint    = '/auth/login';
  static const String logoutEndpoint   = '/auth/logout';
  static const String registerEndpoint = '/auth/register';
  static const String contactsEndpoint = '/auth/contacts';
  static const String adminUsersEndpoint = '/auth/users';

  // ── Core modules ──────────────────────────────────────────────────────────
  static const String dashboardEndpoint     = '/dashboard/stats';
  static const String incidentsEndpoint     = '/incidents';
  static const String eventsEndpoint        = '/events';
  static const String sharedAreasEndpoint   = '/shared-areas';
  static const String notificationsEndpoint = '/notifications';
  static const String bookingsEndpoint      = '/bookings';
  static const String myBookingsEndpoint    = '/bookings/my';

  // ── Messages ──────────────────────────────────────────────────────────────
  static const String messagesEndpoint = '/messages';
  static const String sendMessageEndpoint = '/messages/send';
  static const String openConversationEndpoint = '/messages/conversation';
  static String conversationsEndpoint(String userId) => '/messages/conversations/$userId';
  static String conversationMessagesEndpoint(String conversationId) => '/messages/$conversationId';
  static String markReadEndpoint(String conversationId) => '/messages/read/$conversationId';

  // ── Storage Keys ──────────────────────────────────────────────────────────
  static const String tokenKey  = 'jwt_token';
  static const String themeKey  = 'theme_mode';
  static const String localeKey = 'locale_selected';
}
