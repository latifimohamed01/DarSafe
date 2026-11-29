import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../providers/auth_provider.dart';

class SharedAreasScreen extends StatefulWidget {
  const SharedAreasScreen({super.key});
  @override
  State<SharedAreasScreen> createState() => _SharedAreasScreenState();
}

class _SharedAreasScreenState extends State<SharedAreasScreen>
    with SingleTickerProviderStateMixin {
  final _api = ApiClient();
  late final TabController _tabs;

  List<dynamic> _areas = [];
  List<dynamic> _myBookings = [];
  bool _loadingAreas = true, _loadingBookings = true;
  String? _areasError, _bookingsError;

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 2, vsync: this);
    _loadAreas();
    _loadBookings();
  }

  @override
  void dispose() { _tabs.dispose(); super.dispose(); }

  Future<void> _loadAreas() async {
    setState(() { _loadingAreas = true; _areasError = null; });
    try {
      final res = await _api.getRequest(AppConstants.sharedAreasEndpoint);
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        setState(() => _areas = data is List ? data : (data['areas'] ?? []));
      } else { setState(() => _areasError = 'Failed (${res.statusCode})'); }
    } catch (e) { setState(() => _areasError = 'Network error'); }
    finally { if (mounted) setState(() => _loadingAreas = false); }
  }

  Future<void> _loadBookings() async {
    setState(() { _loadingBookings = true; _bookingsError = null; });
    try {
      final res = await _api.getRequest(AppConstants.myBookingsEndpoint);
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        setState(() => _myBookings = data is List ? data : []);
      } else { setState(() => _bookingsError = 'Failed (${res.statusCode})'); }
    } catch (e) { setState(() => _bookingsError = 'Network error'); }
    finally { if (mounted) setState(() => _loadingBookings = false); }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Column(children: [
      // Tab bar
      Container(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        child: TabBar(
          controller: _tabs,
          labelColor: AppTheme.softPurple,
          unselectedLabelColor: isDark ? const Color(0xFF555A75) : const Color(0xFFA0A4B8),
          indicatorColor: AppTheme.softPurple,
          indicatorWeight: 3,
          tabs: const [Tab(text: 'Shared Areas'), Tab(text: 'My Bookings')],
        ),
      ),
      Expanded(child: TabBarView(controller: _tabs, children: [
        // ── Tab 1: Areas list ──────────────────────────────────────────────
        RefreshIndicator(
          color: AppTheme.softPurple,
          onRefresh: _loadAreas,
          child: _loadingAreas
              ? const Center(child: CircularProgressIndicator(color: AppTheme.softPurple))
              : _areasError != null
                  ? _ErrorState(msg: _areasError!, onRetry: _loadAreas)
                  : _areas.isEmpty
                      ? const _EmptyState(icon: Icons.apartment_rounded, label: 'No shared areas yet')
                      : ListView.separated(
                          padding: const EdgeInsets.fromLTRB(16, 14, 16, 32),
                          itemCount: _areas.length,
                          separatorBuilder: (_, _) => const SizedBox(height: 14),
                          itemBuilder: (_, i) => _AreaCard(
                            area: _areas[i] as Map<String, dynamic>,
                            isDark: isDark,
                            onBook: () => _openBookingSheet(_areas[i] as Map<String, dynamic>),
                          ),
                        ),
        ),
        // ── Tab 2: My bookings ────────────────────────────────────────────
        RefreshIndicator(
          color: AppTheme.softPurple,
          onRefresh: _loadBookings,
          child: _loadingBookings
              ? const Center(child: CircularProgressIndicator(color: AppTheme.softPurple))
              : _bookingsError != null
                  ? _ErrorState(msg: _bookingsError!, onRetry: _loadBookings)
                  : _myBookings.isEmpty
                      ? const _EmptyState(icon: Icons.event_busy_rounded, label: 'No bookings yet')
                      : ListView.separated(
                          padding: const EdgeInsets.fromLTRB(16, 14, 16, 32),
                          itemCount: _myBookings.length,
                          separatorBuilder: (_, _) => const SizedBox(height: 10),
                          itemBuilder: (_, i) => _BookingCard(
                            booking: _myBookings[i] as Map<String, dynamic>,
                            isDark: isDark,
                          ),
                        ),
        ),
      ])),
    ]);
  }

  void _openBookingSheet(Map<String, dynamic> area) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _BookingSheet(
        area: area,
        userId: context.read<AuthProvider>().user?['id'],
        onBooked: () { _loadBookings(); _tabs.animateTo(1); },
      ),
    );
  }
}

// ── Area Card ─────────────────────────────────────────────────────────────────
class _AreaCard extends StatelessWidget {
  final Map<String, dynamic> area;
  final bool isDark;
  final VoidCallback onBook;
  const _AreaCard({required this.area, required this.isDark, required this.onBook});

  IconData _icon(String name) {
    final n = name.toLowerCase();
    if (n.contains('gym') || n.contains('sport')) return Icons.fitness_center_rounded;
    if (n.contains('pool') || n.contains('swim')) return Icons.pool_rounded;
    if (n.contains('garden') || n.contains('park') || n.contains('roof')) return Icons.park_rounded;
    if (n.contains('meeting') || n.contains('conference')) return Icons.meeting_room_rounded;
    if (n.contains('parking') || n.contains('garage')) return Icons.local_parking_rounded;
    if (n.contains('library') || n.contains('study')) return Icons.menu_book_rounded;
    if (n.contains('laundry') || n.contains('wash')) return Icons.local_laundry_service_rounded;
    return Icons.apartment_rounded;
  }

  Color _accent(int id) {
    const colors = [AppTheme.softPurple, AppTheme.accentTeal, Colors.orange, Colors.green, Colors.blue, Colors.pink];
    return colors[id % colors.length];
  }

  String _fmt(String? t) {
    if (t == null || t.isEmpty) return '—';
    final p = t.split(':');
    if (p.length < 2) return t;
    final h = int.tryParse(p[0]) ?? 0;
    final m = p[1].padLeft(2, '0');
    return '${h > 12 ? h - 12 : (h == 0 ? 12 : h)}:$m ${h >= 12 ? 'PM' : 'AM'}';
  }

  @override
  Widget build(BuildContext context) {
    final name   = area['name'] as String? ?? 'Area';
    final desc   = area['description'] as String? ?? '';
    final id     = area['id'] as int? ?? 0;
    final accent = _accent(id);

    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(isDark ? 0.15 : 0.05), blurRadius: 12, offset: const Offset(0, 4))],
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        // Header
        Container(
          height: 80,
          decoration: BoxDecoration(
            gradient: LinearGradient(colors: [accent, accent.withOpacity(0.6)], begin: Alignment.topLeft, end: Alignment.bottomRight),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(22)),
          ),
          child: Center(child: Icon(_icon(name), color: Colors.white, size: 36)),
        ),
        Padding(
          padding: const EdgeInsets.all(16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Expanded(child: Text(name, style: Theme.of(context).textTheme.titleMedium)),
              FilledButton.icon(
                onPressed: onBook,
                style: FilledButton.styleFrom(
                  backgroundColor: accent,
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                icon: const Icon(Icons.calendar_today_rounded, size: 16),
                label: const Text('Book', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
              ),
            ]),
            if (desc.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(desc, style: Theme.of(context).textTheme.bodyMedium, maxLines: 2, overflow: TextOverflow.ellipsis),
            ],
            const SizedBox(height: 12),
            Row(children: [
              _HoursChip(Icons.wb_sunny_rounded, 'Opens', _fmt(area['opening_time'] as String?), Colors.orange, isDark),
              const SizedBox(width: 10),
              _HoursChip(Icons.nights_stay_rounded, 'Closes', _fmt(area['closing_time'] as String?), AppTheme.softPurple, isDark),
              const Spacer(),
              Text('Max 2h', style: Theme.of(context).textTheme.labelSmall?.copyWith(color: accent)),
            ]),
          ]),
        ),
      ]),
    );
  }
}

class _HoursChip extends StatelessWidget {
  final IconData icon;
  final String label, time;
  final Color color;
  final bool isDark;
  const _HoursChip(this.icon, this.label, this.time, this.color, this.isDark);
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
    decoration: BoxDecoration(color: color.withOpacity(0.1), borderRadius: BorderRadius.circular(10), border: Border.all(color: color.withOpacity(0.2))),
    child: Row(mainAxisSize: MainAxisSize.min, children: [
      Icon(icon, size: 13, color: color),
      const SizedBox(width: 5),
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(label, style: TextStyle(fontSize: 9, color: color, fontWeight: FontWeight.w600)),
        Text(time, style: TextStyle(fontSize: 12, color: color, fontWeight: FontWeight.w700)),
      ]),
    ]),
  );
}

// ── Booking Sheet ─────────────────────────────────────────────────────────────
class _BookingSheet extends StatefulWidget {
  final Map<String, dynamic> area;
  final dynamic userId;
  final VoidCallback onBooked;
  const _BookingSheet({required this.area, required this.userId, required this.onBooked});
  @override
  State<_BookingSheet> createState() => _BookingSheetState();
}

class _BookingSheetState extends State<_BookingSheet> {
  final _api = ApiClient();
  DateTime _date = DateTime.now();
  TimeOfDay _start = TimeOfDay.now();
  TimeOfDay _end   = TimeOfDay(hour: TimeOfDay.now().hour + 1, minute: TimeOfDay.now().minute);
  bool _submitting = false;
  String? _error;

  String _fmtTime(TimeOfDay t) => '${t.hour.toString().padLeft(2,'0')}:${t.minute.toString().padLeft(2,'0')}';

  String _iso(DateTime d, TimeOfDay t) {
    final dt = DateTime(d.year, d.month, d.day, t.hour, t.minute);
    return dt.toIso8601String();
  }

  double get _durationH {
    final s = _start.hour * 60 + _start.minute;
    final e = _end.hour   * 60 + _end.minute;
    return (e - s) / 60.0;
  }

  Future<void> _pickDate() async {
    final d = await showDatePicker(
      context: context,
      initialDate: _date,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 60)),
    );
    if (d != null) setState(() => _date = d);
  }

  Future<void> _pickStart() async {
    final t = await showTimePicker(context: context, initialTime: _start);
    if (t != null) {
      setState(() {
        _start = t;
        // auto-set end to start + 1h
        final endH = t.hour + 1;
        _end = TimeOfDay(hour: endH > 23 ? 23 : endH, minute: t.minute);
      });
    }
  }

  Future<void> _pickEnd() async {
    final t = await showTimePicker(context: context, initialTime: _end);
    if (t != null) setState(() => _end = t);
  }

  Future<void> _submit() async {
    setState(() { _error = null; });
    if (_durationH <= 0) { setState(() => _error = 'End time must be after start time.'); return; }
    if (_durationH > 2)  { setState(() => _error = 'Maximum booking duration is 2 hours.'); return; }

    setState(() => _submitting = true);
    try {
      final res = await _api.postRequest(AppConstants.bookingsEndpoint, {
        'shared_area_id': widget.area['id'],
        'start_time': _iso(_date, _start),
        'end_time':   _iso(_date, _end),
      });
      if (res.statusCode == 200 || res.statusCode == 201) {
        if (mounted) Navigator.pop(context);
        widget.onBooked();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('✅ ${widget.area['name']} booked successfully!'),
            backgroundColor: Colors.green,
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
        );
      } else {
        final body = json.decode(res.body);
        setState(() => _error = body['message'] ?? 'Booking failed (${res.statusCode})');
      }
    } catch (e) {
      setState(() => _error = 'Network error: $e');
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final name   = widget.area['name'] as String? ?? 'Area';
    final dur    = _durationH;
    final durOk  = dur > 0 && dur <= 2;

    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: Container(
        decoration: BoxDecoration(
          color: isDark ? AppTheme.surfaceDark : Colors.white,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
        ),
        padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Center(child: Container(width: 40, height: 4,
            decoration: BoxDecoration(color: isDark ? AppTheme.borderDark : AppTheme.borderLight, borderRadius: BorderRadius.circular(2)))),
          const SizedBox(height: 18),
          Text('Book $name', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 4),
          Text('Max 2 hours per booking', style: Theme.of(context).textTheme.bodyMedium),
          const SizedBox(height: 20),

          // Date
          _SheetRow(
            icon: Icons.calendar_month_rounded,
            label: 'Date',
            value: '${_date.day}/${_date.month}/${_date.year}',
            onTap: _pickDate,
            isDark: isDark,
          ),
          const SizedBox(height: 12),

          // Start / End time
          Row(children: [
            Expanded(child: _SheetRow(icon: Icons.access_time_rounded, label: 'Start', value: _fmtTime(_start), onTap: _pickStart, isDark: isDark)),
            const SizedBox(width: 12),
            Expanded(child: _SheetRow(icon: Icons.timer_off_rounded, label: 'End', value: _fmtTime(_end), onTap: _pickEnd, isDark: isDark)),
          ]),
          const SizedBox(height: 12),

          // Duration chip
          AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              color: dur <= 0 ? AppTheme.errorRed.withOpacity(0.08)
                  : dur > 2  ? Colors.orange.withOpacity(0.08)
                             : Colors.green.withOpacity(0.08),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(children: [
              Icon(dur <= 0 ? Icons.error_outline : dur > 2 ? Icons.warning_amber_rounded : Icons.check_circle_outline_rounded,
                size: 18,
                color: dur <= 0 ? AppTheme.errorRed : dur > 2 ? Colors.orange : Colors.green,
              ),
              const SizedBox(width: 8),
              Text(
                dur <= 0 ? 'Invalid time selection'
                    : dur > 2  ? '${dur.toStringAsFixed(1)}h — exceeds 2h limit'
                               : '${dur.toStringAsFixed(1)}h booking',
                style: TextStyle(
                  fontWeight: FontWeight.w600, fontSize: 13,
                  color: dur <= 0 ? AppTheme.errorRed : dur > 2 ? Colors.orange : Colors.green,
                ),
              ),
            ]),
          ),

          if (_error != null) ...[
            const SizedBox(height: 12),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: AppTheme.errorRed.withOpacity(0.08), borderRadius: BorderRadius.circular(12)),
              child: Text(_error!, style: const TextStyle(color: AppTheme.errorRed, fontSize: 13, fontWeight: FontWeight.w500)),
            ),
          ],

          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            child: FilledButton(
              onPressed: (!durOk || _submitting) ? null : _submit,
              style: FilledButton.styleFrom(
                backgroundColor: AppTheme.softPurple,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              child: _submitting
                  ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                  : const Text('Confirm Booking', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
            ),
          ),
        ]),
      ),
    );
  }
}

class _SheetRow extends StatelessWidget {
  final IconData icon;
  final String label, value;
  final VoidCallback onTap;
  final bool isDark;
  const _SheetRow({required this.icon, required this.label, required this.value, required this.onTap, required this.isDark});
  @override
  Widget build(BuildContext context) => InkWell(
    onTap: onTap,
    borderRadius: BorderRadius.circular(14),
    child: Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: isDark ? AppTheme.cardDark : AppTheme.bgLight,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
      ),
      child: Row(children: [
        Icon(icon, size: 18, color: AppTheme.softPurple),
        const SizedBox(width: 8),
        Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w500, color: AppTheme.softPurple)),
          Text(value, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontSize: 14)),
        ]),
        const Spacer(),
        Icon(Icons.chevron_right_rounded, size: 18, color: isDark ? const Color(0xFF555A75) : const Color(0xFFA0A4B8)),
      ]),
    ),
  );
}

// ── My Booking Card ───────────────────────────────────────────────────────────
class _BookingCard extends StatelessWidget {
  final Map<String, dynamic> booking;
  final bool isDark;
  const _BookingCard({required this.booking, required this.isDark});

  String _fmtDt(String? raw) {
    if (raw == null) return '—';
    final dt = DateTime.tryParse(raw);
    if (dt == null) return raw;
    final h  = dt.hour;
    final m  = dt.minute.toString().padLeft(2, '0');
    final hr = h > 12 ? h - 12 : (h == 0 ? 12 : h);
    final ap = h >= 12 ? 'PM' : 'AM';
    return '${dt.day}/${dt.month}/${dt.year}  $hr:$m $ap';
  }

  @override
  Widget build(BuildContext context) {
    final name  = booking['shared_area_name'] as String? ?? 'Area';
    final start = booking['start_time'] as String?;
    final end   = booking['end_time']   as String?;

    // Determine if booking is past
    final startDt = start != null ? DateTime.tryParse(start) : null;
    final isPast  = startDt != null && startDt.isBefore(DateTime.now());

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
      ),
      child: Row(children: [
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: (isPast ? Colors.grey : AppTheme.softPurple).withOpacity(0.12),
            borderRadius: BorderRadius.circular(14),
          ),
          child: Icon(Icons.apartment_rounded, color: isPast ? Colors.grey : AppTheme.softPurple, size: 24),
        ),
        const SizedBox(width: 14),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(name, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          Text('From  ${_fmtDt(start)}', style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 12)),
          Text('Until  ${_fmtDt(end)}',  style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 12)),
        ])),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
          decoration: BoxDecoration(
            color: (isPast ? Colors.grey : Colors.green).withOpacity(0.12),
            borderRadius: BorderRadius.circular(20),
          ),
          child: Text(isPast ? 'Past' : 'Upcoming',
            style: TextStyle(
              fontSize: 11, fontWeight: FontWeight.w600,
              color: isPast ? Colors.grey : Colors.green,
            )),
        ),
      ]),
    );
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
class _EmptyState extends StatelessWidget {
  final IconData icon;
  final String label;
  const _EmptyState({required this.icon, required this.label});
  @override
  Widget build(BuildContext context) => Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
    Container(padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(color: AppTheme.softPurple.withOpacity(0.08), shape: BoxShape.circle),
      child: Icon(icon, size: 48, color: AppTheme.softPurple)),
    const SizedBox(height: 16),
    Text(label, style: Theme.of(context).textTheme.titleMedium),
  ]));
}

class _ErrorState extends StatelessWidget {
  final String msg;
  final VoidCallback onRetry;
  const _ErrorState({required this.msg, required this.onRetry});
  @override
  Widget build(BuildContext context) => Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
    const Icon(Icons.wifi_off_rounded, size: 48, color: AppTheme.errorRed),
    const SizedBox(height: 12),
    Text(msg, style: Theme.of(context).textTheme.bodyMedium),
    const SizedBox(height: 16),
    FilledButton.icon(onPressed: onRetry, icon: const Icon(Icons.refresh_rounded, size: 18), label: const Text('Retry')),
  ]));
}
