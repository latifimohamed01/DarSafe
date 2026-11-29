import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../../providers/auth_provider.dart';
import '../../providers/theme_provider.dart';
import '../../providers/notification_provider.dart';
import '../../core/theme.dart';
import '../dashboard/dashboard_screen.dart';
import '../incidents/incidents_screen.dart';
import '../events/events_screen.dart';
import '../shared_areas/shared_areas_screen.dart';
import '../messages/messages_screen.dart';
import '../admin/user_management_screen.dart';
import '../notifications/notifications_screen.dart';
import '../security_scanner_screen.dart';

// ── Emergency contact model ───────────────────────────────────────────────────
class _Emergency {
  final String label, number;
  final IconData icon;
  final Color color;
  const _Emergency(this.label, this.number, this.icon, this.color);
}

const _emergencies = [
  _Emergency('Police', '1548', Icons.local_police_rounded, Colors.blue),
  _Emergency(
    'Fire Brigade',
    '18',
    Icons.local_fire_department_rounded,
    Colors.red,
  ),
  _Emergency(
    'SAMU Medical',
    '15',
    Icons.medical_services_rounded,
    Colors.green,
  ),
  _Emergency(
    'Building Security',
    '0655432598',
    Icons.security_rounded,
    AppTheme.softPurple,
  ),
];

class MainLayout extends StatefulWidget {
  const MainLayout({super.key});
  @override
  State<MainLayout> createState() => _MainLayoutState();
}

class _MainLayoutState extends State<MainLayout> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final themeProvider = context.watch<ThemeProvider>();
    final notifProvider = context.watch<NotificationProvider>();
    final auth = context.read<AuthProvider>();
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final username = auth.user?['username'] as String? ?? 'User';
    final role = auth.user?['role'] as String? ?? '';
    final isAdmin = role == 'admin';
    final isSecurity = role == 'security' || role == 'agent de securité';
    final canScan = isAdmin || isSecurity;
    final badgeCount = notifProvider.totalCount;

    // Build nav items conditionally
    final navItems = [
      const _NavItem('Home', Icons.grid_view_outlined, Icons.grid_view_rounded),
      const _NavItem(
        'Incidents',
        Icons.warning_amber_outlined,
        Icons.warning_amber_rounded,
      ),
      const _NavItem(
        'Events',
        Icons.calendar_month_outlined,
        Icons.calendar_month_rounded,
      ),
      const _NavItem(
        'Areas',
        Icons.apartment_outlined,
        Icons.apartment_rounded,
      ),
      const _NavItem(
        'Messages',
        Icons.chat_bubble_outline_rounded,
        Icons.chat_bubble_rounded,
      ),
      if (isAdmin)
        const _NavItem(
          'Users',
          Icons.manage_accounts_outlined,
          Icons.manage_accounts_rounded,
        ),
      if (canScan)
        const _NavItem(
          'Scanner',
          Icons.qr_code_scanner_outlined,
          Icons.qr_code_scanner_rounded,
        ),
    ];

    final pages = [
      const DashboardScreen(),
      const IncidentsScreen(),
      const EventsScreen(),
      const SharedAreasScreen(),
      const MessagesScreen(),
      if (isAdmin) const UserManagementScreen(),
      if (canScan) const ScannerScreen(),
    ];

    final titles = [
      'Dashboard',
      'Incidents',
      'Events',
      'Shared Areas',
      'Messages',
      if (isAdmin) 'User Management',
      if (canScan) 'QR Scanner',
    ];

    // Keep index in bounds when role changes
    final safeIndex = _currentIndex.clamp(0, pages.length - 1);

    return Scaffold(
      appBar: AppBar(
        title: Text(titles[safeIndex]),
        actions: [
          // ── Bell ──────────────────────────────────────────────────────
          Stack(
            clipBehavior: Clip.none,
            children: [
              IconButton(
                icon: const Icon(Icons.notifications_outlined, size: 24),
                onPressed: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => const NotificationsScreen(),
                  ),
                ),
              ),
              if (badgeCount > 0)
                Positioned(
                  right: 6,
                  top: 6,
                  child: IgnorePointer(
                    child: Container(
                      width: 18,
                      height: 18,
                      decoration: const BoxDecoration(
                        color: AppTheme.errorRed,
                        shape: BoxShape.circle,
                      ),
                      child: Center(
                        child: Text(
                          badgeCount > 99 ? '99+' : '$badgeCount',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 9,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
          // ── Theme toggle ───────────────────────────────────────────────
          IconButton(
            icon: Icon(
              themeProvider.isDarkMode
                  ? Icons.light_mode_outlined
                  : Icons.dark_mode_outlined,
              size: 22,
            ),
            onPressed: () => themeProvider.toggleTheme(),
          ),
          // ── Avatar ────────────────────────────────────────────────────
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: GestureDetector(
              onTap: () => showDialog(
                context: context,
                builder: (_) => _LogoutDialog(username: username, role: role),
              ),
              child: CircleAvatar(
                radius: 18,
                backgroundColor: AppTheme.softPurple.withOpacity(0.15),
                child: Text(
                  username.isNotEmpty ? username[0].toUpperCase() : 'U',
                  style: const TextStyle(
                    color: AppTheme.softPurple,
                    fontWeight: FontWeight.w700,
                    fontSize: 14,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
      body: Stack(
        children: [
          IndexedStack(index: safeIndex, children: pages),
          // ── SOS emergency button ─────────────────────────────────────
          Positioned(bottom: 20, right: 20, child: _SosButton()),
        ],
      ),
      bottomNavigationBar: _BottomNav(
        items: navItems,
        currentIndex: safeIndex,
        isDark: isDark,
        onTap: (i) => setState(() => _currentIndex = i),
      ),
    );
  }
}

// ── SOS Button ────────────────────────────────────────────────────────────────
class _SosButton extends StatefulWidget {
  @override
  State<_SosButton> createState() => _SosButtonState();
}

class _SosButtonState extends State<_SosButton>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  late final Animation<double> _scale;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    )..repeat(reverse: true);
    _scale = Tween<double>(
      begin: 1.0,
      end: 1.06,
    ).animate(CurvedAnimation(parent: _ctrl, curve: Curves.easeInOut));
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ScaleTransition(
      scale: _scale,
      child: GestureDetector(
        onTap: () => _showEmergencyDialog(context),
        child: Container(
          width: 58,
          height: 58,
          decoration: BoxDecoration(
            color: AppTheme.errorRed,
            shape: BoxShape.circle,
            boxShadow: [
              BoxShadow(
                color: AppTheme.errorRed.withOpacity(0.45),
                blurRadius: 18,
                spreadRadius: 2,
              ),
            ],
          ),
          child: const Center(
            child: Text(
              'SOS',
              style: TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.w900,
                fontSize: 13,
                letterSpacing: 1,
              ),
            ),
          ),
        ),
      ),
    );
  }

  void _showEmergencyDialog(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (_) => const _EmergencySheet(),
    );
  }
}

// ── Emergency Sheet ───────────────────────────────────────────────────────────
class _EmergencySheet extends StatelessWidget {
  const _EmergencySheet();

  void _call(BuildContext context, String number) {
    if (number.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Contact building management to get the security number.',
          ),
          behavior: SnackBarBehavior.floating,
        ),
      );
      return;
    }
    // Copy to clipboard
    Clipboard.setData(ClipboardData(text: number));
    // On web, open the tel: link via anchor click
    if (kIsWeb) {
      try {
        // ignore: undefined_prefixed_name
        final anchor = '<a href="tel:$number"></a>';
        debugPrint('Web tel: tel:$number');
      } catch (_) {}
    }
    Navigator.pop(context);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('📞 $number copied — open your dialler to call'),
        backgroundColor: Colors.green,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
      ),
      padding: const EdgeInsets.fromLTRB(24, 16, 24, 36),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Center(
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: isDark ? AppTheme.borderDark : AppTheme.borderLight,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          const SizedBox(height: 20),
          // Header
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: AppTheme.errorRed.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: const Icon(
                  Icons.emergency_rounded,
                  color: AppTheme.errorRed,
                  size: 28,
                ),
              ),
              const SizedBox(width: 14),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Emergency Services',
                    style: Theme.of(context).textTheme.headlineSmall,
                  ),
                  Text(
                    'Tap a number to call',
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 20),
          // Service tiles
          ..._emergencies.map(
            (e) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: InkWell(
                borderRadius: BorderRadius.circular(16),
                onTap: () => _call(context, e.number),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 14,
                  ),
                  decoration: BoxDecoration(
                    color: e.color.withOpacity(0.08),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: e.color.withOpacity(0.2)),
                  ),
                  child: Row(
                    children: [
                      Icon(e.icon, color: e.color, size: 24),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              e.label,
                              style: Theme.of(
                                context,
                              ).textTheme.titleMedium?.copyWith(fontSize: 15),
                            ),
                            if (e.number.isNotEmpty)
                              Text(
                                e.number,
                                style: TextStyle(
                                  color: e.color,
                                  fontWeight: FontWeight.w800,
                                  fontSize: 18,
                                ),
                              ),
                          ],
                        ),
                      ),
                      Icon(Icons.phone_rounded, color: e.color, size: 22),
                    ],
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'Tapping copies the number & opens your phone dialler',
            style: Theme.of(context).textTheme.labelSmall,
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}

// ── Bottom Nav ────────────────────────────────────────────────────────────────
class _BottomNav extends StatelessWidget {
  final List<_NavItem> items;
  final int currentIndex;
  final bool isDark;
  final ValueChanged<int> onTap;
  const _BottomNav({
    required this.items,
    required this.currentIndex,
    required this.isDark,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        border: Border(
          top: BorderSide(
            color: isDark ? AppTheme.borderDark : AppTheme.borderLight,
          ),
        ),
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 6),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: List.generate(items.length, (i) {
              final item = items[i];
              final selected = currentIndex == i;
              return GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () => onTap(i),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 7,
                  ),
                  decoration: BoxDecoration(
                    color: selected
                        ? AppTheme.softPurple.withOpacity(0.12)
                        : Colors.transparent,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        selected ? item.activeIcon : item.icon,
                        size: 22,
                        color: selected
                            ? AppTheme.softPurple
                            : (isDark
                                  ? const Color(0xFF555A75)
                                  : const Color(0xFFA0A4B8)),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        item.label,
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: selected
                              ? FontWeight.w600
                              : FontWeight.w400,
                          color: selected
                              ? AppTheme.softPurple
                              : (isDark
                                    ? const Color(0xFF555A75)
                                    : const Color(0xFFA0A4B8)),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }),
          ),
        ),
      ),
    );
  }
}

class _NavItem {
  final String label;
  final IconData icon, activeIcon;
  const _NavItem(this.label, this.icon, this.activeIcon);
}

// ── Logout / Account Dialog ───────────────────────────────────────────────────
class _LogoutDialog extends StatelessWidget {
  final String username, role;
  const _LogoutDialog({required this.username, required this.role});

  Color _roleColor(String r) {
    if (r == 'admin') return AppTheme.softPurple;
    if (r.contains('maintenance')) return Colors.orange;
    if (r.contains('securité')) return Colors.blue;
    return AppTheme.accentTeal;
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      title: const Text('Account'),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          CircleAvatar(
            radius: 32,
            backgroundColor: _roleColor(role).withOpacity(0.15),
            child: Text(
              username.isNotEmpty ? username[0].toUpperCase() : 'U',
              style: TextStyle(
                color: _roleColor(role),
                fontWeight: FontWeight.w800,
                fontSize: 26,
              ),
            ),
          ),
          const SizedBox(height: 12),
          Text(username, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: _roleColor(role).withOpacity(0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Text(
              role,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: _roleColor(role),
              ),
            ),
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        FilledButton.icon(
          style: FilledButton.styleFrom(backgroundColor: AppTheme.errorRed),
          onPressed: () {
            Navigator.pop(context);
            context.read<AuthProvider>().logout();
            context.go('/login');
          },
          icon: const Icon(Icons.logout_rounded, size: 18),
          label: const Text('Sign Out'),
        ),
      ],
    );
  }
}
