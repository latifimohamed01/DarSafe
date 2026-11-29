import 'dart:convert';
import 'package:flutter/material.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';

class IncidentsScreen extends StatefulWidget {
  const IncidentsScreen({super.key});
  @override
  State<IncidentsScreen> createState() => _IncidentsScreenState();
}

class _IncidentsScreenState extends State<IncidentsScreen> {
  final _api = ApiClient();
  bool _loading = true;
  String? _error;
  List<dynamic> _incidents = [];

  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final res = await _api.getRequest(AppConstants.incidentsEndpoint);
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        setState(() => _incidents = data['incidents'] ?? []);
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
    if (_error != null) return _IncidentError(message: _error!, onRetry: _load);

    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        color: AppTheme.softPurple,
        onRefresh: _load,
        child: _incidents.isEmpty
            ? ListView(children: const [
                SizedBox(height: 120),
                _IncidentEmpty(),
              ])
            : ListView.separated(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 100),
                itemCount: _incidents.length,
                separatorBuilder: (_, _) => const SizedBox(height: 12),
                itemBuilder: (_, i) => _IncidentCard(
                  incident: _incidents[i] as Map<String, dynamic>,
                  isDark: isDark,
                ),
              ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showReportSheet(context),
        backgroundColor: AppTheme.softPurple,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add_rounded),
        label: const Text('Report', style: TextStyle(fontWeight: FontWeight.w600)),
        elevation: 4,
      ),
    );
  }

  void _showReportSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _ReportSheet(onSubmitted: _load),
    );
  }
}

// ── Incident Card ─────────────────────────────────────────────────────────────
class _IncidentCard extends StatelessWidget {
  final Map<String, dynamic> incident;
  final bool isDark;
  const _IncidentCard({required this.incident, required this.isDark});

  Color _statusColor(String s) {
    switch (s.toLowerCase()) {
      case 'pending':     return Colors.orange;
      case 'in progress': return AppTheme.accentTeal;
      case 'resolved':    return Colors.green;
      case 'refused':     return AppTheme.errorRed;
      default:            return Colors.grey;
    }
  }

  Color _priorityColor(String p) {
    switch (p.toLowerCase()) {
      case 'high':   return AppTheme.errorRed;
      case 'medium': return Colors.orange;
      default:       return Colors.green;
    }
  }

  @override
  Widget build(BuildContext context) {
    final status   = incident['status']   as String? ?? 'Pending';
    final priority = incident['priority'] as String? ?? 'Low';
    final category = incident['category'] as String? ?? '';
    final date     = incident['created_at'] != null
        ? DateTime.tryParse(incident['created_at'] as String)
        : null;
    final dateStr  = date != null ? '${date.day}/${date.month}/${date.year}' : '';
    final sc = _statusColor(status);
    final pc = _priorityColor(priority);

    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                  decoration: BoxDecoration(
                    color: pc.withOpacity(0.12),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(priority.toUpperCase(),
                      style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: pc, letterSpacing: 0.5)),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                  decoration: BoxDecoration(
                    color: AppTheme.softPurple.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(category,
                      style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: AppTheme.softPurple)),
                ),
                const Spacer(),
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
            const SizedBox(height: 12),
            Text(
              incident['title'] as String? ?? '',
              style: Theme.of(context).textTheme.titleMedium,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
            const SizedBox(height: 4),
            Text(
              incident['description'] as String? ?? '',
              style: Theme.of(context).textTheme.bodyMedium,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Icon(Icons.schedule_rounded, size: 13,
                    color: isDark ? const Color(0xFF6B7090) : const Color(0xFF8A8FA8)),
                const SizedBox(width: 4),
                Text(dateStr, style: Theme.of(context).textTheme.labelSmall),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

// ── Report Bottom Sheet ───────────────────────────────────────────────────────
class _ReportSheet extends StatefulWidget {
  final VoidCallback onSubmitted;
  const _ReportSheet({required this.onSubmitted});
  @override
  State<_ReportSheet> createState() => _ReportSheetState();
}

class _ReportSheetState extends State<_ReportSheet> {
  final _api = ApiClient();
  final _formKey = GlobalKey<FormState>();
  final _titleCtrl = TextEditingController();
  final _descCtrl  = TextEditingController();
  String _category = 'Maintenance';
  String _priority = 'Medium';
  bool _submitting = false;
  String? _error;

  static const _categories = ['Maintenance', 'Security', 'Cleaning', 'Other'];
  static const _priorities  = ['Low', 'Medium', 'High'];

  @override
  void dispose() {
    _titleCtrl.dispose(); _descCtrl.dispose(); super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() { _submitting = true; _error = null; });
    try {
      final res = await _api.postRequest(AppConstants.incidentsEndpoint, {
        'title': _titleCtrl.text.trim(),
        'description': _descCtrl.text.trim(),
        'category': _category,
        'priority': _priority,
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
      padding: EdgeInsets.fromLTRB(24, 16, 24,
          24 + MediaQuery.of(context).viewInsets.bottom),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(
            child: Container(
              width: 40, height: 4,
              decoration: BoxDecoration(
                color: isDark ? AppTheme.borderDark : AppTheme.borderLight,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          const SizedBox(height: 20),
          Text('Report an Incident', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 4),
          Text('Fill in the details below', style: Theme.of(context).textTheme.bodyMedium),
          const SizedBox(height: 24),
          Form(
            key: _formKey,
            child: Column(children: [
              TextFormField(
                controller: _titleCtrl,
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Title required' : null,
                decoration: const InputDecoration(labelText: 'Title', prefixIcon: Icon(Icons.title_rounded)),
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: _descCtrl,
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Description required' : null,
                maxLines: 3,
                decoration: const InputDecoration(labelText: 'Description', prefixIcon: Icon(Icons.description_rounded), alignLabelWithHint: true),
              ),
              const SizedBox(height: 14),
              Row(children: [
                Expanded(child: DropdownButtonFormField<String>(
                  initialValue: _category,
                  decoration: const InputDecoration(labelText: 'Category'),
                  items: _categories.map((c) => DropdownMenuItem(value: c, child: Text(c))).toList(),
                  onChanged: (v) => setState(() => _category = v!),
                )),
                const SizedBox(width: 12),
                Expanded(child: DropdownButtonFormField<String>(
                  initialValue: _priority,
                  decoration: const InputDecoration(labelText: 'Priority'),
                  items: _priorities.map((p) => DropdownMenuItem(value: p, child: Text(p))).toList(),
                  onChanged: (v) => setState(() => _priority = v!),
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
                  onPressed: _submitting ? null : _submit,
                  child: _submitting
                      ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                      : const Text('Submit Report'),
                ),
              ),
            ]),
          ),
        ],
      ),
    );
  }
}

class _IncidentError extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  const _IncidentError({required this.message, required this.onRetry});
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

class _IncidentEmpty extends StatelessWidget {
  const _IncidentEmpty();
  @override
  Widget build(BuildContext context) => Center(child: Column(children: [
    Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(color: Colors.orange.withOpacity(0.08), shape: BoxShape.circle),
      child: const Icon(Icons.check_circle_outline_rounded, size: 48, color: Colors.orange),
    ),
    const SizedBox(height: 16),
    Text('No incidents', style: Theme.of(context).textTheme.titleMedium),
    const SizedBox(height: 6),
    Text('All clear! Tap + to report one.', style: Theme.of(context).textTheme.bodyMedium),
  ]));
}
