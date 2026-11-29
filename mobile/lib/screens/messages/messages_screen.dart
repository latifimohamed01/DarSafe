import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../providers/auth_provider.dart';

class MessagesScreen extends StatefulWidget {
  const MessagesScreen({super.key});
  @override
  State<MessagesScreen> createState() => _MessagesScreenState();
}

class _MessagesScreenState extends State<MessagesScreen> {
  final _api = ApiClient();
  bool _loading = true;
  String? _error;
  List<dynamic> _conversations = [];
  int? _myId;
  String _myUsername = '';

  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final user = context.read<AuthProvider>().user;
      _myId       = _parseId(user?['id']);
      _myUsername = user?['username'] as String? ?? '';

      if (_myId == null) {
        setState(() { _error = 'User session lost — please log in again.'; _loading = false; });
        return;
      }

      final res = await _api.getRequest(AppConstants.conversationsEndpoint(_myId.toString()));
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        setState(() => _conversations = (data['conversations'] as List?) ?? []);
      } else {
        setState(() => _error = 'Failed to load (${res.statusCode})');
      }
    } catch (e) {
      setState(() => _error = 'Network error: $e');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  /// JSON integers may arrive as int or num depending on platform
  int? _parseId(dynamic v) {
    if (v == null) return null;
    if (v is int) return v;
    return int.tryParse(v.toString());
  }

  /// The model returns `other_username` and `other_user_id` directly — no manual lookup needed.
  String _otherName(Map<String, dynamic> conv) {
    return conv['other_username'] as String? ?? '?';
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    if (_loading) return const Center(child: CircularProgressIndicator(color: AppTheme.softPurple));
    if (_error != null) return _MsgError(message: _error!, onRetry: _load);

    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        color: AppTheme.softPurple,
        onRefresh: _load,
        child: _conversations.isEmpty
            ? ListView(children: const [SizedBox(height: 140), _MsgEmpty()])
            : ListView.separated(
                padding: EdgeInsets.zero,
                itemCount: _conversations.length,
                separatorBuilder: (_, _) => Divider(
                  indent: 80, height: 1,
                  color: isDark ? AppTheme.borderDark : AppTheme.borderLight,
                ),
                itemBuilder: (_, i) {
                  final conv = _conversations[i] as Map<String, dynamic>;
                  final name = _otherName(conv);
                  return _ConvTile(
                    conversation: conv,
                    otherName: name,
                    isDark: isDark,
                    onTap: () async {
                      final convId = _parseId(conv['id']) ?? 0;
                      await Navigator.of(context).push(MaterialPageRoute(
                        builder: (_) => ConversationScreen(
                          conversationId: convId,
                          currentUserId: _myId!,
                          otherUserName: name,
                          otherUserId: _otherUserId(conv),
                        ),
                      ));
                      _load();
                    },
                  );
                },
              ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showContactPicker(context),
        backgroundColor: AppTheme.softPurple,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.edit_rounded),
        label: const Text('New Message', style: TextStyle(fontWeight: FontWeight.w600)),
      ),
    );
  }

  int _otherUserId(Map<String, dynamic> conv) {
    return _parseId(conv['other_user_id']) ?? 0;
  }

  void _showContactPicker(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _ContactPickerSheet(
        myId: _myId!,
        onConversationOpened: (convId, otherName, otherId) async {
          Navigator.pop(context);
          await Navigator.of(context).push(MaterialPageRoute(
            builder: (_) => ConversationScreen(
              conversationId: convId,
              currentUserId: _myId!,
              otherUserName: otherName,
              otherUserId: otherId,
            ),
          ));
          _load();
        },
      ),
    );
  }
}

// ── Conversation Tile ─────────────────────────────────────────────────────────
class _ConvTile extends StatelessWidget {
  final Map<String, dynamic> conversation;
  final String otherName;
  final bool isDark;
  final VoidCallback onTap;
  const _ConvTile({required this.conversation, required this.otherName, required this.isDark, required this.onTap});

  String get _preview {
    final msg = conversation['last_message'] as String?;
    if (msg == null || msg.isEmpty) return 'Start a conversation…';
    return msg.length > 55 ? '${msg.substring(0, 55)}…' : msg;
  }

  String get _time {
    // model returns last_message_time or updated_at
    final raw = (conversation['last_message_time'] ?? conversation['updated_at']) as String?;
    if (raw == null) return '';
    final dt = DateTime.tryParse(raw);
    if (dt == null) return '';
    final now = DateTime.now();
    final diff = now.difference(dt);
    if (diff.inMinutes < 1) return 'now';
    if (diff.inHours  < 1) return '${diff.inMinutes}m';
    if (diff.inDays   < 1) return '${diff.inHours}h';
    if (diff.inDays   < 7) return '${diff.inDays}d';
    return '${dt.day}/${dt.month}';
  }

  int get _unread => conversation['unread_count'] as int? ?? 0;

  @override
  Widget build(BuildContext context) {
    final initial = otherName.isNotEmpty ? otherName[0].toUpperCase() : '?';
    final unread  = _unread;
    return InkWell(
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        child: Row(children: [
          Stack(
            clipBehavior: Clip.none,
            children: [
              CircleAvatar(
                radius: 26,
                backgroundColor: AppTheme.softPurple.withOpacity(0.15),
                child: Text(initial, style: const TextStyle(color: AppTheme.softPurple, fontWeight: FontWeight.w700, fontSize: 18)),
              ),
              if (unread > 0)
                Positioned(
                  right: 0, top: 0,
                  child: Container(
                    width: 16, height: 16,
                    decoration: const BoxDecoration(color: AppTheme.errorRed, shape: BoxShape.circle),
                    child: Center(
                      child: Text('$unread', style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w800)),
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(width: 14),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(otherName,
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: unread > 0 ? FontWeight.w700 : FontWeight.w600,
              )),
            const SizedBox(height: 3),
            Text(_preview,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                fontSize: 13,
                fontWeight: unread > 0 ? FontWeight.w600 : FontWeight.w400,
                color: unread > 0
                    ? (isDark ? Colors.white70 : AppTheme.darkNavy)
                    : null,
              ),
              maxLines: 1, overflow: TextOverflow.ellipsis),
          ])),
          const SizedBox(width: 8),
          Text(_time, style: Theme.of(context).textTheme.labelSmall),
        ]),
      ),
    );
  }
}

// ── Contact Picker Sheet ───────────────────────────────────────────────────────
class _ContactPickerSheet extends StatefulWidget {
  final int myId;
  final Function(int convId, String otherName, int otherId) onConversationOpened;
  const _ContactPickerSheet({required this.myId, required this.onConversationOpened});
  @override
  State<_ContactPickerSheet> createState() => _ContactPickerSheetState();
}

class _ContactPickerSheetState extends State<_ContactPickerSheet> {
  final _api = ApiClient();
  final _searchCtrl = TextEditingController();
  List<dynamic> _contacts = [];
  List<dynamic> _filtered = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() { super.initState(); _load(); }

  @override
  void dispose() { _searchCtrl.dispose(); super.dispose(); }

  Future<void> _load() async {
    try {
      final res = await _api.getRequest(AppConstants.contactsEndpoint);
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        setState(() { _contacts = data['contacts'] ?? []; _filtered = _contacts; });
      } else {
        setState(() => _error = 'Could not load contacts (${res.statusCode})');
      }
    } catch (e) {
      setState(() => _error = 'Network error: $e');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _filter(String q) {
    setState(() {
      _filtered = q.isEmpty
          ? _contacts
          : _contacts.where((c) => (c['username'] as String).toLowerCase().contains(q.toLowerCase())).toList();
    });
  }

  Future<void> _openConversation(Map<String, dynamic> contact) async {
    final otherId   = contact['id'] as int;
    final otherName = contact['username'] as String;
    try {
      final res = await _api.postRequest(AppConstants.openConversationEndpoint, {
        'userA': widget.myId,
        'userB': otherId,
      });
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        final convId = (data['conversation']?['id'] as int?) ?? 0;
        widget.onConversationOpened(convId, otherName, otherId);
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      height: MediaQuery.of(context).size.height * 0.72,
      decoration: BoxDecoration(
        color: isDark ? AppTheme.surfaceDark : Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
      ),
      child: Column(children: [
        const SizedBox(height: 12),
        Center(child: Container(width: 40, height: 4,
          decoration: BoxDecoration(color: isDark ? AppTheme.borderDark : AppTheme.borderLight, borderRadius: BorderRadius.circular(2)))),
        const SizedBox(height: 16),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('New Message', style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 4),
            Text('Select a person to message', style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 16),
            TextField(
              controller: _searchCtrl,
              onChanged: _filter,
              decoration: const InputDecoration(
                hintText: 'Search by username…',
                prefixIcon: Icon(Icons.search_rounded),
              ),
            ),
          ]),
        ),
        const SizedBox(height: 12),
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator(color: AppTheme.softPurple))
              : _error != null
                  ? Center(child: Text(_error!, style: Theme.of(context).textTheme.bodyMedium))
                  : _filtered.isEmpty
                      ? Center(child: Text('No contacts found', style: Theme.of(context).textTheme.bodyMedium))
                      : ListView.builder(
                          padding: const EdgeInsets.symmetric(horizontal: 12),
                          itemCount: _filtered.length,
                          itemBuilder: (_, i) {
                            final c = _filtered[i] as Map<String, dynamic>;
                            final name = c['username'] as String;
                            final role = c['role'] as String? ?? '';
                            return ListTile(
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                              leading: CircleAvatar(
                                backgroundColor: AppTheme.softPurple.withOpacity(0.15),
                                child: Text(name[0].toUpperCase(),
                                    style: const TextStyle(color: AppTheme.softPurple, fontWeight: FontWeight.w700)),
                              ),
                              title: Text(name, style: Theme.of(context).textTheme.titleMedium),
                              subtitle: Text(role, style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 12)),
                              trailing: const Icon(Icons.chevron_right_rounded, color: AppTheme.softPurple),
                              onTap: () => _openConversation(c),
                            );
                          },
                        ),
        ),
      ]),
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Conversation Screen
// ═══════════════════════════════════════════════════════════════════════════════
class ConversationScreen extends StatefulWidget {
  final int conversationId, currentUserId, otherUserId;
  final String otherUserName;
  const ConversationScreen({
    super.key,
    required this.conversationId,
    required this.currentUserId,
    required this.otherUserName,
    required this.otherUserId,
  });
  @override
  State<ConversationScreen> createState() => _ConversationScreenState();
}

class _ConversationScreenState extends State<ConversationScreen> {
  final _api = ApiClient();
  final _msgCtrl = TextEditingController();
  final _scrollCtrl = ScrollController();
  bool _loading = true;
  bool _sending = false;
  List<dynamic> _messages = [];

  @override
  void initState() { super.initState(); _load(); }

  @override
  void dispose() { _msgCtrl.dispose(); _scrollCtrl.dispose(); super.dispose(); }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final res = await _api.getRequest(AppConstants.conversationMessagesEndpoint(widget.conversationId.toString()));
      if (res.statusCode == 200) {
        final data = json.decode(res.body);
        setState(() => _messages = (data['messages'] as List?) ?? []);
        _scrollToBottom();
        _api.patchRequest(AppConstants.markReadEndpoint(widget.conversationId.toString()), {'currentUserId': widget.currentUserId});
      }
    } catch (_) {} finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollCtrl.hasClients) {
        _scrollCtrl.animateTo(_scrollCtrl.position.maxScrollExtent,
            duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
      }
    });
  }

  Future<void> _send() async {
    final text = _msgCtrl.text.trim();
    if (text.isEmpty) return;
    _msgCtrl.clear();
    setState(() => _sending = true);
    try {
      final res = await _api.postRequest(AppConstants.sendMessageEndpoint, {
        'senderId':   widget.currentUserId,
        'receiverId': widget.otherUserId,
        'message':    text,
      });
      if (res.statusCode == 201) await _load();
    } catch (_) {} finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Scaffold(
      appBar: AppBar(
        title: Row(children: [
          CircleAvatar(
            radius: 16,
            backgroundColor: AppTheme.softPurple.withOpacity(0.15),
            child: Text(widget.otherUserName.isNotEmpty ? widget.otherUserName[0].toUpperCase() : '?',
                style: const TextStyle(color: AppTheme.softPurple, fontWeight: FontWeight.w700, fontSize: 13)),
          ),
          const SizedBox(width: 10),
          Text(widget.otherUserName),
        ]),
      ),
      body: Column(children: [
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator(color: AppTheme.softPurple))
              : _messages.isEmpty
                  ? const _ChatEmpty()
                  : ListView.builder(
                      controller: _scrollCtrl,
                      padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
                      itemCount: _messages.length,
                      itemBuilder: (_, i) {
                        final msg = _messages[i] as Map<String, dynamic>;
                        final isMe = (msg['sender_id'] as int? ?? 0) == widget.currentUserId;
                        return _Bubble(message: msg, isMe: isMe, isDark: isDark);
                      },
                    ),
        ),
        // ── Input bar ────────────────────────────────────────────────────
        Container(
          padding: EdgeInsets.fromLTRB(16, 10, 16, 10 + MediaQuery.of(context).viewInsets.bottom),
          decoration: BoxDecoration(
            color: isDark ? AppTheme.surfaceDark : Colors.white,
            border: Border(top: BorderSide(color: isDark ? AppTheme.borderDark : AppTheme.borderLight)),
          ),
          child: SafeArea(
            top: false,
            child: Row(children: [
              Expanded(
                child: TextField(
                  controller: _msgCtrl,
                  minLines: 1, maxLines: 4,
                  textInputAction: TextInputAction.send,
                  onSubmitted: (_) => _send(),
                  decoration: InputDecoration(
                    hintText: 'Type a message…',
                    hintStyle: Theme.of(context).textTheme.bodyMedium,
                    filled: true,
                    fillColor: isDark ? AppTheme.cardDark : AppTheme.bgLight,
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(24), borderSide: BorderSide(color: isDark ? AppTheme.borderDark : AppTheme.borderLight)),
                    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(24), borderSide: BorderSide(color: isDark ? AppTheme.borderDark : AppTheme.borderLight)),
                    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(24), borderSide: const BorderSide(color: AppTheme.softPurple, width: 2)),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Material(
                color: AppTheme.softPurple,
                shape: const CircleBorder(),
                child: InkWell(
                  customBorder: const CircleBorder(),
                  onTap: _sending ? null : _send,
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: _sending
                        ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                        : const Icon(Icons.send_rounded, color: Colors.white, size: 20),
                  ),
                ),
              ),
            ]),
          ),
        ),
      ]),
    );
  }
}

// ── Chat Bubble ───────────────────────────────────────────────────────────────
class _Bubble extends StatelessWidget {
  final Map<String, dynamic> message;
  final bool isMe, isDark;
  const _Bubble({required this.message, required this.isMe, required this.isDark});

  String get _time {
    final raw = message['created_at'] as String?;
    if (raw == null) return '';
    final dt = DateTime.tryParse(raw);
    if (dt == null) return '';
    return '${dt.hour.toString().padLeft(2,'0')}:${dt.minute.toString().padLeft(2,'0')}';
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: isMe ? MainAxisAlignment.end : MainAxisAlignment.start,
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          if (!isMe) ...[
            CircleAvatar(radius: 14, backgroundColor: AppTheme.softPurple.withOpacity(0.15),
              child: const Icon(Icons.person_rounded, size: 14, color: AppTheme.softPurple)),
            const SizedBox(width: 8),
          ],
          Flexible(child: Column(
            crossAxisAlignment: isMe ? CrossAxisAlignment.end : CrossAxisAlignment.start,
            children: [
              Container(
                constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.72),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(
                  color: isMe ? AppTheme.softPurple : (isDark ? AppTheme.cardDark : Colors.white),
                  borderRadius: BorderRadius.only(
                    topLeft:     const Radius.circular(18),
                    topRight:    const Radius.circular(18),
                    bottomLeft:  Radius.circular(isMe ? 18 : 4),
                    bottomRight: Radius.circular(isMe ? 4  : 18),
                  ),
                  border: isMe ? null : Border.all(color: isDark ? AppTheme.borderDark : AppTheme.borderLight),
                  boxShadow: [BoxShadow(color: Colors.black.withOpacity(isDark ? 0.2 : 0.06), blurRadius: 6, offset: const Offset(0, 2))],
                ),
                child: Text(message['message'] as String? ?? '',
                    style: TextStyle(color: isMe ? Colors.white : (isDark ? Colors.white : AppTheme.darkNavy), fontSize: 14)),
              ),
              const SizedBox(height: 4),
              Text(_time, style: Theme.of(context).textTheme.labelSmall?.copyWith(fontSize: 10)),
            ],
          )),
          if (isMe) const SizedBox(width: 4),
        ],
      ),
    );
  }
}

// ── Empty / Error ─────────────────────────────────────────────────────────────
class _ChatEmpty extends StatelessWidget {
  const _ChatEmpty();
  @override
  Widget build(BuildContext context) => Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
    Container(padding: const EdgeInsets.all(24), decoration: BoxDecoration(color: AppTheme.softPurple.withOpacity(0.08), shape: BoxShape.circle),
      child: const Icon(Icons.chat_bubble_outline_rounded, size: 48, color: AppTheme.softPurple)),
    const SizedBox(height: 16),
    Text('No messages yet', style: Theme.of(context).textTheme.titleMedium),
    const SizedBox(height: 6),
    Text('Send the first message!', style: Theme.of(context).textTheme.bodyMedium),
  ]));
}

class _MsgError extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  const _MsgError({required this.message, required this.onRetry});
  @override
  Widget build(BuildContext context) => Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
    const Icon(Icons.wifi_off_rounded, size: 48, color: AppTheme.errorRed),
    const SizedBox(height: 16),
    Text(message, textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodyMedium),
    const SizedBox(height: 20),
    FilledButton.icon(onPressed: onRetry, icon: const Icon(Icons.refresh_rounded, size: 18), label: const Text('Retry')),
  ]));
}

class _MsgEmpty extends StatelessWidget {
  const _MsgEmpty();
  @override
  Widget build(BuildContext context) => Center(child: Column(children: [
    Container(padding: const EdgeInsets.all(24), decoration: BoxDecoration(color: AppTheme.softPurple.withOpacity(0.08), shape: BoxShape.circle),
      child: const Icon(Icons.chat_bubble_outline_rounded, size: 48, color: AppTheme.softPurple)),
    const SizedBox(height: 16),
    Text('No conversations yet', style: Theme.of(context).textTheme.titleMedium),
    const SizedBox(height: 6),
    Text('Tap + to start messaging.', style: Theme.of(context).textTheme.bodyMedium),
  ]));
}
