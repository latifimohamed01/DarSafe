import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../providers/auth_provider.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});
  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  final _api = ApiClient();
  bool _loading = true;
  String? _error;
  Map<String, dynamic>? _stats;
  List<dynamic> _recentActivity = [];

  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final res = await _api.getRequest(AppConstants.dashboardEndpoint);
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        setState(() {
          _stats = data['stats'];
          _recentActivity = data['recentActivity'] ?? [];
        });
      } else {
        setState(() => _error = 'Failed to load (${res.statusCode})');
      }
    } catch (e) {
      setState(() => _error = 'Network error: $e');
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = context.read<AuthProvider>().user;
    final username = user?['username'] ?? 'User';
    final isDark = Theme.of(context).brightness == Brightness.dark;

    if (_loading) return const Center(child: CircularProgressIndicator(color: AppTheme.softPurple));
    if (_error != null) return _ErrorView(message: _error!, onRetry: _load);

    return RefreshIndicator(
      color: AppTheme.softPurple,
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 32),
        children: [
          _GreetingBanner(username: username),
          const SizedBox(height: 24),
          _Label('Overview'),
          const SizedBox(height: 12),
          _StatsGrid(stats: _stats, isDark: isDark),
          const SizedBox(height: 28),
          _Label('Recent Activity'),
          const SizedBox(height: 12),
          if (_recentActivity.isEmpty)
            const _EmptyState(icon: Icons.history_rounded, message: 'No recent activity yet')
          else
            ...(_recentActivity.map((item) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: _ActivityCard(item: item as Map<String, dynamic>, isDark: isDark),
            ))),
        ],
      ),
    );
  }
}

class _Label extends StatelessWidget {
  final String text;
  const _Label(this.text);
  @override
  Widget build(BuildContext context) => Text(text,
      style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600));
}

class _GreetingBanner extends StatelessWidget {
  final String username;
  const _GreetingBanner({required this.username});
  String get _greeting {
    final h = DateTime.now().hour;
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: AppTheme.primaryGradient,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [BoxShadow(color: AppTheme.softPurple.withOpacity(0.35), blurRadius: 20, offset: const Offset(0, 8))],
      ),
      child: Row(
        children: [
          Expanded(child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('$_greeting,', style: const TextStyle(color: Colors.white70, fontSize: 13, fontWeight: FontWeight.w500)),
              const SizedBox(height: 4),
              Text(username, style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w800, letterSpacing: -0.3)),
              const SizedBox(height: 6),
              Text('Your building portal', style: TextStyle(color: Colors.white.withOpacity(0.65), fontSize: 12)),
            ],
          )),
          Container(
            width: 52, height: 52,
            decoration: BoxDecoration(color: Colors.white.withOpacity(0.2), borderRadius: BorderRadius.circular(16)),
            child: const Icon(Icons.apartment_rounded, color: Colors.white, size: 28),
          ),
        ],
      ),
    );
  }
}

class _StatsGrid extends StatelessWidget {
  final Map<String, dynamic>? stats;
  final bool isDark;
  const _StatsGrid({required this.stats, required this.isDark});
  @override
  Widget build(BuildContext context) {
    final items = [
      ('Incidents', '${stats?['incidentsPending'] ?? 0}', 'Pending',    Icons.warning_amber_rounded,    Colors.orange),
      ('Events',    '${stats?['eventsPending'] ?? 0}',    'Pending',    Icons.calendar_month_rounded,   AppTheme.accentTeal),
      ('Messages',  '${stats?['unreadMessages'] ?? 0}',   'Unread',     Icons.chat_bubble_rounded,      AppTheme.softPurple),
      ('Users',     '${stats?['usersPending'] ?? 0}',     'Awaiting',   Icons.people_rounded,           Colors.green),
    ];
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2, crossAxisSpacing: 12, mainAxisSpacing: 12, childAspectRatio: 1.5,
      children: items.map((d) => _StatCard(label: d.$1, value: d.$2, subtitle: d.$3, icon: d.$4, color: d.$5, isDark: isDark)).toList(),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String label, value, subtitle;
  final IconData icon;
  final Color color;
  final bool isDark;
  const _StatCard({required this.label, required this.value, required this.subtitle, required this.icon, required this.color, required this.isDark});
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
            Text(label, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: isDark ? const Color(0xFF9095B0) : const Color(0xFF5A5F7A))),
            Container(
              padding: const EdgeInsets.all(7),
              decoration: BoxDecoration(color: color.withOpacity(0.12), borderRadius: BorderRadius.circular(10)),
              child: Icon(icon, size: 16, color: color),
            ),
          ]),
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(value, style: TextStyle(fontSize: 30, fontWeight: FontWeight.w800, color: color, height: 1)),
            const SizedBox(height: 2),
            Text(subtitle, style: TextStyle(fontSize: 11, color: isDark ? const Color(0xFF9095B0) : const Color(0xFF8A8FA8))),
          ]),
        ],
      ),
    );
  }
}

class _ActivityCard extends StatelessWidget {
  final Map<String, dynamic> item;
  final bool isDark;
  const _ActivityCard({required this.item, required this.isDark});

  Color _color(String s) {
    switch (s.toLowerCase()) {
      case 'pending': return Colors.orange;
      case 'approved': case 'resolved': return Colors.green;
      case 'refused': return AppTheme.errorRed;
      case 'in progress': return AppTheme.accentTeal;
      default: return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    final type   = item['type']   as String? ?? '';
    final status = item['status'] as String? ?? '';
    final date   = item['date'] != null ? DateTime.tryParse(item['date'] as String) : null;
    final dateStr = date != null ? '${date.day}/${date.month}/${date.year}' : '';
    final color = _color(status);
    final icon  = type == 'incident' ? Icons.warning_amber_rounded : Icons.calendar_month_rounded;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
      ),
      child: Row(children: [
        Container(width: 42, height: 42,
          decoration: BoxDecoration(color: color.withOpacity(0.12), borderRadius: BorderRadius.circular(12)),
          child: Icon(icon, color: color, size: 20),
        ),
        const SizedBox(width: 12),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(item['title'] as String? ?? '', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontSize: 14), maxLines: 1, overflow: TextOverflow.ellipsis),
          const SizedBox(height: 3),
          Text(dateStr, style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 12)),
        ])),
        const SizedBox(width: 8),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
          decoration: BoxDecoration(color: color.withOpacity(0.12), borderRadius: BorderRadius.circular(20)),
          child: Text(status, style: TextStyle(fontSize: 11, color: color, fontWeight: FontWeight.w600)),
        ),
      ]),
    );
  }
}

class _ErrorView extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  const _ErrorView({required this.message, required this.onRetry});
  @override
  Widget build(BuildContext context) {
    return Center(child: Padding(
      padding: const EdgeInsets.all(32),
      child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(color: AppTheme.errorRed.withOpacity(0.1), shape: BoxShape.circle),
          child: const Icon(Icons.wifi_off_rounded, size: 40, color: AppTheme.errorRed),
        ),
        const SizedBox(height: 20),
        Text('Something went wrong', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 8),
        Text(message, textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodyMedium),
        const SizedBox(height: 24),
        FilledButton.icon(onPressed: onRetry, icon: const Icon(Icons.refresh_rounded, size: 18), label: const Text('Try Again')),
      ]),
    ));
  }
}

class _EmptyState extends StatelessWidget {
  final IconData icon;
  final String message;
  const _EmptyState({required this.icon, required this.message});
  @override
  Widget build(BuildContext context) {
    return Center(child: Padding(
      padding: const EdgeInsets.symmetric(vertical: 40),
      child: Column(children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(color: AppTheme.softPurple.withOpacity(0.08), shape: BoxShape.circle),
          child: Icon(icon, size: 36, color: AppTheme.softPurple.withOpacity(0.5)),
        ),
        const SizedBox(height: 16),
        Text(message, style: Theme.of(context).textTheme.bodyMedium),
      ]),
    ));
  }
}
