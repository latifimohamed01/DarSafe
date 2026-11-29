import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/theme.dart';
import '../../providers/notification_provider.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});
  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  @override
  void initState() {
    super.initState();
    // Refresh on open
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<NotificationProvider>().refresh();
    });
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<NotificationProvider>();
    final isDark   = Theme.of(context).brightness == Brightness.dark;
    final items    = provider.notifications;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          if (items.isNotEmpty)
            TextButton(
              onPressed: () => provider.refresh(),
              child: const Text('Refresh'),
            ),
        ],
      ),
      body: items.isEmpty
          ? _Empty()
          : RefreshIndicator(
              color: AppTheme.softPurple,
              onRefresh: provider.refresh,
              child: ListView.separated(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 32),
                itemCount: items.length,
                separatorBuilder: (_, _) => const SizedBox(height: 10),
                itemBuilder: (_, i) => _NotifCard(item: items[i], isDark: isDark),
              ),
            ),
    );
  }
}

class _NotifCard extends StatelessWidget {
  final NotificationItem item;
  final bool isDark;
  const _NotifCard({required this.item, required this.isDark});

  IconData get _icon {
    switch (item.type) {
      case 'message':  return Icons.chat_bubble_rounded;
      case 'incident': return Icons.warning_amber_rounded;
      case 'event':    return Icons.calendar_month_rounded;
      case 'user':     return Icons.people_rounded;
      default:         return Icons.notifications_rounded;
    }
  }

  Color get _color {
    switch (item.type) {
      case 'message':  return AppTheme.softPurple;
      case 'incident': return Colors.orange;
      case 'event':    return AppTheme.accentTeal;
      case 'user':     return Colors.green;
      default:         return Colors.grey;
    }
  }

  String get _timeAgo {
    if (item.timestamp == null) return '';
    final diff = DateTime.now().difference(item.timestamp!);
    if (diff.inMinutes < 1)  return 'just now';
    if (diff.inHours   < 1)  return '${diff.inMinutes}m ago';
    if (diff.inDays    < 1)  return '${diff.inHours}h ago';
    if (diff.inDays    < 7)  return '${diff.inDays}d ago';
    final d = item.timestamp!;
    return '${d.day}/${d.month}/${d.year}';
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Icon
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: _color.withOpacity(0.12),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(_icon, color: _color, size: 22),
            ),
            const SizedBox(width: 14),
            Expanded(child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(children: [
                  Expanded(child: Text(item.title, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontSize: 14))),
                  if (item.count > 1)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(color: _color, borderRadius: BorderRadius.circular(20)),
                      child: Text('${item.count}', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700)),
                    ),
                ]),
                if (item.body.isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Text(item.body, style: Theme.of(context).textTheme.bodyMedium, maxLines: 2, overflow: TextOverflow.ellipsis),
                ],
                const SizedBox(height: 6),
                Text(_timeAgo, style: Theme.of(context).textTheme.labelSmall),
              ],
            )),
          ],
        ),
      ),
    );
  }
}

class _Empty extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Center(child: Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Container(
          padding: const EdgeInsets.all(28),
          decoration: BoxDecoration(
            color: AppTheme.softPurple.withOpacity(0.08),
            shape: BoxShape.circle,
          ),
          child: Icon(Icons.notifications_none_rounded, size: 52, color: AppTheme.softPurple.withOpacity(0.5)),
        ),
        const SizedBox(height: 20),
        Text("You're all caught up!", style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 8),
        Text('No new notifications', style: Theme.of(context).textTheme.bodyMedium),
      ],
    ));
  }
}
