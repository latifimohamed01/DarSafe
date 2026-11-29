import 'dart:convert';
import 'package:flutter/material.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';

class UserManagementScreen extends StatefulWidget {
  const UserManagementScreen({super.key});
  @override
  State<UserManagementScreen> createState() => _UserManagementScreenState();
}

class _UserManagementScreenState extends State<UserManagementScreen> {
  final _api = ApiClient();
  List<dynamic> _users = [];
  List<dynamic> _filtered = [];
  bool _loading = true;
  String? _error;
  String _search = '';
  String _filterRole = 'All';

  static const _roles = ['All', 'admin', 'resident', 'agent de maintenance', 'agent de securité'];

  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final res = await _api.getRequest(AppConstants.adminUsersEndpoint);
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        final list = (data['users'] as List?) ?? [];
        setState(() { _users = list; _applyFilter(); });
      } else {
        setState(() => _error = 'Failed to load users (${res.statusCode})');
      }
    } catch (e) {
      setState(() => _error = 'Network error: $e');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _applyFilter() {
    setState(() {
      _filtered = _users.where((u) {
        final name = (u['username'] as String? ?? '').toLowerCase();
        final role = u['role'] as String? ?? '';
        final matchSearch = _search.isEmpty || name.contains(_search.toLowerCase());
        final matchRole   = _filterRole == 'All' || role == _filterRole;
        return matchSearch && matchRole;
      }).toList();
    });
  }

  Future<void> _toggleActive(Map<String, dynamic> user) async {
    final newActive = (user['is_active'] as int? ?? 0) == 0 ? 1 : 0;
    try {
      final res = await _api.putRequest(
        '${AppConstants.adminUsersEndpoint}/${user['id']}',
        {'is_active': newActive},
      );
      if (res.statusCode == 200) {
        _load();
        _showSnack(newActive == 1 ? '✅ User approved' : '⛔ User deactivated',
            newActive == 1 ? Colors.green : Colors.orange);
      }
    } catch (_) {}
  }

  Future<void> _deleteUser(Map<String, dynamic> user) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (_) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Text('Delete User'),
        content: Text('Are you sure you want to delete "${user['username']}"? This cannot be undone.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: AppTheme.errorRed),
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;
    try {
      final res = await _api.deleteRequest('${AppConstants.adminUsersEndpoint}/${user['id']}');
      if (res.statusCode == 200) { _load(); _showSnack('🗑️ User deleted', AppTheme.errorRed); }
    } catch (_) {}
  }

  void _showSnack(String msg, Color color) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(msg),
      backgroundColor: color,
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    ));
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Column(children: [
      // ── Search + filter ────────────────────────────────────────────────
      Container(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
        child: Column(children: [
          TextField(
            onChanged: (v) { _search = v; _applyFilter(); },
            decoration: const InputDecoration(
              hintText: 'Search by username…',
              prefixIcon: Icon(Icons.search_rounded),
            ),
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 36,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: _roles.length,
              separatorBuilder: (_, _) => const SizedBox(width: 8),
              itemBuilder: (_, i) {
                final r = _roles[i];
                final selected = _filterRole == r;
                return GestureDetector(
                  onTap: () { setState(() => _filterRole = r); _applyFilter(); },
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    decoration: BoxDecoration(
                      color: selected ? AppTheme.softPurple : Colors.transparent,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: selected ? AppTheme.softPurple : (isDark ? AppTheme.borderDark : AppTheme.borderLight)),
                    ),
                    child: Center(child: Text(r,
                      style: TextStyle(
                        fontSize: 12, fontWeight: FontWeight.w600,
                        color: selected ? Colors.white : (isDark ? Colors.white60 : Colors.black54),
                      ),
                    )),
                  ),
                );
              },
            ),
          ),
        ]),
      ),

      // ── Stats bar ─────────────────────────────────────────────────────
      if (!_loading && _error == null)
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          color: isDark ? AppTheme.bgDark : AppTheme.bgLight,
          child: Row(children: [
            _StatPill('Total', _users.length, Colors.grey),
            const SizedBox(width: 8),
            _StatPill('Active', _users.where((u) => (u['is_active'] as int? ?? 0) == 1).length, Colors.green),
            const SizedBox(width: 8),
            _StatPill('Pending', _users.where((u) => (u['is_active'] as int? ?? 0) == 0).length, Colors.orange),
          ]),
        ),

      // ── List ──────────────────────────────────────────────────────────
      Expanded(
        child: _loading
            ? const Center(child: CircularProgressIndicator(color: AppTheme.softPurple))
            : _error != null
                ? _buildError()
                : RefreshIndicator(
                    color: AppTheme.softPurple,
                    onRefresh: _load,
                    child: _filtered.isEmpty
                        ? ListView(children: [const SizedBox(height: 100), const Center(child: Text('No users found'))])
                        : ListView.separated(
                            padding: const EdgeInsets.fromLTRB(16, 12, 16, 32),
                            itemCount: _filtered.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 10),
                            itemBuilder: (_, i) => _UserCard(
                              user: _filtered[i] as Map<String, dynamic>,
                              isDark: isDark,
                              onToggle: () => _toggleActive(_filtered[i] as Map<String, dynamic>),
                              onDelete: () => _deleteUser(_filtered[i] as Map<String, dynamic>),
                            ),
                          ),
                  ),
      ),
    ]);
  }

  Widget _buildError() => Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
    const Icon(Icons.wifi_off_rounded, size: 48, color: AppTheme.errorRed),
    const SizedBox(height: 12),
    Text(_error!, style: const TextStyle(color: AppTheme.errorRed)),
    const SizedBox(height: 16),
    FilledButton.icon(onPressed: _load, icon: const Icon(Icons.refresh_rounded, size: 18), label: const Text('Retry')),
  ]));
}

// ── User Card ─────────────────────────────────────────────────────────────────
class _UserCard extends StatelessWidget {
  final Map<String, dynamic> user;
  final bool isDark;
  final VoidCallback onToggle, onDelete;
  const _UserCard({required this.user, required this.isDark, required this.onToggle, required this.onDelete});

  Color _roleColor(String role) {
    if (role == 'admin')                    return AppTheme.softPurple;
    if (role == 'agent de maintenance')     return Colors.orange;
    if (role == 'agent de securité')        return Colors.blue;
    return AppTheme.accentTeal;
  }

  @override
  Widget build(BuildContext context) {
    final name     = user['username'] as String? ?? '?';
    final role     = user['role']     as String? ?? 'resident';
    final active   = (user['is_active'] as int? ?? 0) == 1;
    final isAdmin  = role == 'admin';
    final initial  = name.isNotEmpty ? name[0].toUpperCase() : '?';
    final rColor   = _roleColor(role);

    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: active
              ? (isDark ? AppTheme.borderDark : AppTheme.borderLight)
              : Colors.orange.withOpacity(0.4),
        ),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(isDark ? 0.12 : 0.04), blurRadius: 8, offset: const Offset(0, 3))],
      ),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Row(children: [
          // Avatar
          Stack(children: [
            CircleAvatar(
              radius: 24,
              backgroundColor: rColor.withOpacity(0.15),
              child: Text(initial, style: TextStyle(color: rColor, fontWeight: FontWeight.w700, fontSize: 18)),
            ),
            Positioned(
              bottom: 0, right: 0,
              child: Container(
                width: 12, height: 12,
                decoration: BoxDecoration(
                  color: active ? Colors.green : Colors.orange,
                  shape: BoxShape.circle,
                  border: Border.all(color: isDark ? AppTheme.surfaceDark : Colors.white, width: 1.5),
                ),
              ),
            ),
          ]),
          const SizedBox(width: 14),
          // Info
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(name, style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 4),
            Row(children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(color: rColor.withOpacity(0.12), borderRadius: BorderRadius.circular(10)),
                child: Text(role, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: rColor)),
              ),
              const SizedBox(width: 6),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: (active ? Colors.green : Colors.orange).withOpacity(0.12),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(active ? 'Active' : 'Pending',
                  style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: active ? Colors.green : Colors.orange)),
              ),
            ]),
          ])),
          // Actions
          if (!isAdmin) ...[
            IconButton(
              tooltip: active ? 'Deactivate' : 'Approve',
              onPressed: onToggle,
              icon: Icon(
                active ? Icons.block_rounded : Icons.check_circle_outline_rounded,
                color: active ? Colors.orange : Colors.green,
                size: 22,
              ),
            ),
            IconButton(
              tooltip: 'Delete',
              onPressed: onDelete,
              icon: const Icon(Icons.delete_outline_rounded, color: AppTheme.errorRed, size: 22),
            ),
          ] else
            const Padding(
              padding: EdgeInsets.only(right: 8),
              child: Icon(Icons.shield_rounded, color: AppTheme.softPurple, size: 22),
            ),
        ]),
      ),
    );
  }
}

class _StatPill extends StatelessWidget {
  final String label;
  final int count;
  final Color color;
  const _StatPill(this.label, this.count, this.color);
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
    decoration: BoxDecoration(color: color.withOpacity(0.1), borderRadius: BorderRadius.circular(20)),
    child: Row(mainAxisSize: MainAxisSize.min, children: [
      Container(width: 7, height: 7, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
      const SizedBox(width: 6),
      Text('$label: $count', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: color)),
    ]),
  );
}
