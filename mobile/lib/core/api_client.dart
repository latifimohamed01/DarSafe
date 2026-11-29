import 'dart:convert';
import 'package:http/http.dart' as http;
import 'constants.dart';
import 'storage_service.dart';

class ApiClient {
  Future<Map<String, String>> _getHeaders() async {
    final token = await StorageService.read(key: AppConstants.tokenKey);
    return {
      'Content-Type': 'application/json',
      if (token != null && !token.startsWith('session:'))
        'Authorization': 'Bearer $token',
    };
  }

  Future<http.Response> getRequest(String endpoint) async {
    final headers = await _getHeaders();
    final url = Uri.parse('${AppConstants.baseUrl}$endpoint');
    return await http.get(url, headers: headers);
  }

  Future<http.Response> postRequest(String endpoint, Map<String, dynamic> body) async {
    final headers = await _getHeaders();
    final url = Uri.parse('${AppConstants.baseUrl}$endpoint');
    return await http.post(url, headers: headers, body: json.encode(body));
  }

  Future<http.Response> putRequest(String endpoint, Map<String, dynamic> body) async {
    final headers = await _getHeaders();
    final url = Uri.parse('${AppConstants.baseUrl}$endpoint');
    return await http.put(url, headers: headers, body: json.encode(body));
  }

  Future<http.Response> patchRequest(String endpoint, Map<String, dynamic> body) async {
    final headers = await _getHeaders();
    final url = Uri.parse('${AppConstants.baseUrl}$endpoint');
    return await http.patch(url, headers: headers, body: json.encode(body));
  }

  Future<http.Response> deleteRequest(String endpoint) async {
    final headers = await _getHeaders();
    final url = Uri.parse('${AppConstants.baseUrl}$endpoint');
    return await http.delete(url, headers: headers);
  }
}
