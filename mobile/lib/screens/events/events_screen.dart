import 'dart:convert';
import 'package:flutter/material.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';

class EventsScreen extends StatefulWidget {
  const EventsScreen({super.key});
  @override
  State<EventsScreen> createState() => _EventsScreenState();
}

class _EventsScreenState extends State<EventsScreen> {
  final _api = ApiClient();
  bool _loading = true;
  String? _error;
  List<dynamic> _events = [];

  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final res = await _api.getRequest(AppConstants.eventsEndpoint);
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        setState(() => _events = data['events'] ?? []);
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
    final isDark = Theme.of(context).brightness == Brightness.dark;
    if (_loading) return const Center(child: CircularProgressIndicator(color: AppTheme.softPurple));
    if (_error != null) return _EventError(message: _error!, onRetry: _load);

    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        color: AppTheme.softPurple,
        onRefresh: _load,
        child: _events.isEmpty
            ? ListView(children: const [SizedBox(height: 120), _EventEmpty()])
            : ListView.separated(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 100),
                itemCount: _events.length,
                separatorBuilder: (_, _) => const SizedBox(height: 12),
                itemBuilder: (_, i) => _EventCard(event: _events[i] as Map<String, dynamic>, isDark: isDark),
              ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showScheduleSheet(context),
        backgroundColor: AppTheme.accentTeal,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add_rounded),
        label: const Text('Schedule', style: TextStyle(fontWeight: FontWeight.w600)),
        elevation: 4,
      ),
    );
  }

  void _showScheduleSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _ScheduleSheet(onSubmitted: _load),
    );
  }
}

// ── Event Card ────────────────────────────────────────────────────────────────
class _EventCard extends StatelessWidget {
  final Map<String, dynamic> event;
  final bool isDark;
  const _EventCard({required this.event, required this.isDark});

  Color _statusColor(String s) {
    switch (s.toLowerCase()) {
      case 'approved': return Colors.green;
      case 'refused':  return AppTheme.errorRed;
      default:         return Colors.orange;
    }
  }

  @override
  Widget build(BuildContext context) {
    final status    = event['status']     as String? ?? 'Pending';
    final location  = event['location']   as String? ?? '';
    final startTime = event['start_time'] as String? ?? '';
    final endTime   = event['end_time']   as String? ?? '';
    final eventDate = event['event_date'] as String? ?? '';
    final date      = eventDate.isNotEmpty ? DateTime.tryParse(eventDate) : null;
    final dateStr   = date != null
        ? '${_weekday(date.weekday)}, ${date.day} ${_month(date.month)}'
        : eventDate;
    final sc = _statusColor(status);

    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Colored top stripe
          Container(
            height: 5,
            decoration: BoxDecoration(
              color: AppTheme.accentTeal,
              borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        event['title'] as String? ?? '',
                        style: Theme.of(context).textTheme.titleMedium,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(
                        color: sc.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(status, style: TextStyle(fontSize: 11, color: sc, fontWeight: FontWeight.w600)),
                    ),
                  ],
                ),
                if ((event['description'] as String? ?? '').isNotEmpty) ...[
                  const SizedBox(height: 6),
                  Text(
                    event['description'] as String,
                    style: Theme.of(context).textTheme.bodyMedium,
                    maxLines: 2, overflow: TextOverflow.ellipsis,
                  ),
                ],
                const SizedBox(height: 14),
                Wrap(
                  spacing: 16, runSpacing: 8,
                  children: [
                    _InfoChip(icon: Icons.calendar_today_rounded, label: dateStr, isDark: isDark),
                    if (startTime.isNotEmpty && endTime.isNotEmpty)
                      _InfoChip(icon: Icons.access_time_rounded, label: '$startTime – $endTime', isDark: isDark),
                    if (location.isNotEmpty)
                      _InfoChip(icon: Icons.location_on_rounded, label: location, isDark: isDark),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  String _weekday(int w) => const ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][w - 1];
  String _month(int m)   => const ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1];
}

class _InfoChip extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isDark;
  const _InfoChip({required this.icon, required this.label, required this.isDark});
  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 13, color: isDark ? const Color(0xFF6B7090) : const Color(0xFF8A8FA8)),
        const SizedBox(width: 4),
        Text(label, style: Theme.of(context).textTheme.labelSmall),
      ],
    );
  }
}

// ── Schedule Bottom Sheet ─────────────────────────────────────────────────────
class _ScheduleSheet extends StatefulWidget {
  final VoidCallback onSubmitted;
  const _ScheduleSheet({required this.onSubmitted});
  @override
  State<_ScheduleSheet> createState() => _ScheduleSheetState();
}

class _ScheduleSheetState extends State<_ScheduleSheet> {
  final _api = ApiClient();
  final _formKey = GlobalKey<FormState>();
  final _titleCtrl = TextEditingController();
  final _descCtrl  = TextEditingController();
  final _locCtrl   = TextEditingController();
  DateTime? _date;
  TimeOfDay? _startTime;
  TimeOfDay? _endTime;
  bool _submitting = false;
  String? _error;

  @override
  void dispose() {
    _titleCtrl.dispose(); _descCtrl.dispose(); _locCtrl.dispose(); super.dispose();
  }

  String _fmt(DateTime? d) => d != null
      ? '${d.year}-${d.month.toString().padLeft(2,'0')}-${d.day.toString().padLeft(2,'0')}'
      : '';
  String _fmtTime(TimeOfDay? t) => t != null
      ? '${t.hour.toString().padLeft(2,'0')}:${t.minute.toString().padLeft(2,'0')}'
      : '';

  Future<void> _pickDate() async {
    final d = await showDatePicker(
      context: context,
      initialDate: DateTime.now().add(const Duration(days: 1)),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );
    if (d != null) setState(() => _date = d);
  }

  Future<void> _pickTime(bool isStart) async {
    final t = await showTimePicker(context: context, initialTime: TimeOfDay.now());
    if (t != null) setState(() { if (isStart) {
      _startTime = t;
    } else {
      _endTime = t;
    } });
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (_date == null)       { setState(() => _error = 'Please select a date');       return; }
    if (_startTime == null)  { setState(() => _error = 'Please select start time');   return; }
    if (_endTime == null)    { setState(() => _error = 'Please select end time');     return; }
    setState(() { _submitting = true; _error = null; });
    try {
      final res = await _api.postRequest(AppConstants.eventsEndpoint, {
        'title':       _titleCtrl.text.trim(),
        'description': _descCtrl.text.trim(),
        'location':    _locCtrl.text.trim(),
        'eventDate':   _fmt(_date),
        'startTime':   _fmtTime(_startTime),
        'endTime':     _fmtTime(_endTime),
      });
      if (res.statusCode == 201) {
        if (mounted) Navigator.pop(context);
        widget.onSubmitted();
      } else {
        final d = json.decode(res.body);
        setState(() => _error = d['message'] ?? 'Failed to submit');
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
    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
      ),
      padding: EdgeInsets.fromLTRB(24, 16, 24, 24 + MediaQuery.of(context).viewInsets.bottom),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(child: Container(width: 40, height: 4,
              decoration: BoxDecoration(color: isDark ? AppTheme.borderDark : AppTheme.borderLight, borderRadius: BorderRadius.circular(2)))),
            const SizedBox(height: 20),
            Text('Schedule an Event', style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 4),
            Text('Submit a request for admin approval', style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 24),
            Form(key: _formKey, child: Column(children: [
              TextFormField(
                controller: _titleCtrl,
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Title required' : null,
                decoration: const InputDecoration(labelText: 'Event Title', prefixIcon: Icon(Icons.event_rounded)),
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: _descCtrl,
                maxLines: 2,
                decoration: const InputDecoration(labelText: 'Description (optional)', prefixIcon: Icon(Icons.notes_rounded), alignLabelWithHint: true),
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: _locCtrl,
                decoration: const InputDecoration(labelText: 'Location (optional)', prefixIcon: Icon(Icons.location_on_rounded)),
              ),
              const SizedBox(height: 14),
              // Date & time pickers
              Row(children: [
                Expanded(child: _PickerTile(
                  label: _date != null ? _fmt(_date) : 'Date',
                  icon: Icons.calendar_today_rounded,
                  isDark: isDark,
                  onTap: _pickDate,
                )),
                const SizedBox(width: 12),
                Expanded(child: _PickerTile(
                  label: _startTime != null ? _fmtTime(_startTime) : 'Start',
                  icon: Icons.access_time_rounded,
                  isDark: isDark,
                  onTap: () => _pickTime(true),
                )),
                const SizedBox(width: 12),
                Expanded(child: _PickerTile(
                  label: _endTime != null ? _fmtTime(_endTime) : 'End',
                  icon: Icons.access_time_filled_rounded,
                  isDark: isDark,
                  onTap: () => _pickTime(false),
                )),
              ]),
              if (_error != null) ...[
                const SizedBox(height: 14),
                Text(_error!, style: TextStyle(color: AppTheme.errorRed, fontSize: 13)),
              ],
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity, height: 52,
                child: FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: AppTheme.accentTeal),
                  onPressed: _submitting ? null : _submit,
                  child: _submitting
                      ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                      : const Text('Submit Request'),
                ),
              ),
            ])),
          ],
        ),
      ),
    );
  }
}

class _PickerTile extends StatelessWidget {
  final String label;
  final IconData icon;
  final bool isDark;
  final VoidCallback onTap;
  const _PickerTile({required this.label, required this.icon, required this.isDark, required this.onTap});
  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
        decoration: BoxDecoration(
          color: isDark ? AppTheme.cardDark : AppTheme.bgLight,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
        ),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(icon, size: 15, color: AppTheme.accentTeal),
          const SizedBox(width: 6),
          Flexible(child: Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w500), overflow: TextOverflow.ellipsis)),
        ]),
      ),
    );
  }
}

class _EventError extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  const _EventError({required this.message, required this.onRetry});
  @override
  Widget build(BuildContext context) => Center(child: Column(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      const Icon(Icons.wifi_off_rounded, size: 48, color: AppTheme.errorRed),
      const SizedBox(height: 16),
      Text(message, textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodyMedium),
      const SizedBox(height: 20),
      FilledButton.icon(onPressed: onRetry, icon: const Icon(Icons.refresh_rounded, size: 18), label: const Text('Retry')),
    ],
  ));
}

class _EventEmpty extends StatelessWidget {
  const _EventEmpty();
  @override
  Widget build(BuildContext context) => Center(child: Column(children: [
    Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(color: AppTheme.accentTeal.withOpacity(0.08), shape: BoxShape.circle),
      child: const Icon(Icons.calendar_month_rounded, size: 48, color: AppTheme.accentTeal),
    ),
    const SizedBox(height: 16),
    Text('No events yet', style: Theme.of(context).textTheme.titleMedium),
    const SizedBox(height: 6),
    Text('Tap + to schedule one.', style: Theme.of(context).textTheme.bodyMedium),
  ]));
}
