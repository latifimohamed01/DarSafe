import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';

import 'core/theme.dart';
import 'providers/auth_provider.dart';
import 'providers/theme_provider.dart';
import 'providers/notification_provider.dart';
import 'screens/auth/login_screen.dart';
import 'screens/home/main_layout.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        ChangeNotifierProvider(create: (_) => ThemeProvider()),
        ChangeNotifierProvider(create: (_) => NotificationProvider()),
      ],
      child: const BblMobileApp(),
    ),
  );
}

class BblMobileApp extends StatefulWidget {
  const BblMobileApp({super.key});
  @override
  State<BblMobileApp> createState() => _BblMobileAppState();
}

class _BblMobileAppState extends State<BblMobileApp> {
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();

    // Start / stop notification polling whenever auth state changes
    context.read<AuthProvider>().addListener(_onAuthChanged);

    _router = GoRouter(
      initialLocation: '/splash',
      refreshListenable: context.read<AuthProvider>(),
      redirect: (context, state) {
        final auth = context.read<AuthProvider>();
        if (auth.isInitializing) return '/splash';
        final onLogin = state.matchedLocation == '/login';
        if (!auth.isAuthenticated && !onLogin) return '/login';
        if (auth.isAuthenticated  &&  onLogin)  return '/dashboard';
        return null;
      },
      routes: [
        GoRoute(path: '/splash',    builder: (_, _) => const _SplashScreen()),
        GoRoute(path: '/login',     builder: (_, _) => const LoginScreen()),
        GoRoute(path: '/dashboard', builder: (_, _) => const MainLayout()),
      ],
    );
  }

  void _onAuthChanged() {
    final auth     = context.read<AuthProvider>();
    final notifPvr = context.read<NotificationProvider>();
    if (auth.isAuthenticated) {
      notifPvr.startPolling();
    } else {
      notifPvr.stopPolling();
    }
  }

  @override
  void dispose() {
    context.read<AuthProvider>().removeListener(_onAuthChanged);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final themeProvider = context.watch<ThemeProvider>();
    return MaterialApp.router(
      title: 'BBL Portal',
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: themeProvider.themeMode,
      routerConfig: _router,
      debugShowCheckedModeBanner: false,
    );
  }
}

// ── Animated Splash ───────────────────────────────────────────────────────────
class _SplashScreen extends StatefulWidget {
  const _SplashScreen();
  @override
  State<_SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<_SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  late final Animation<double> _scale, _fade;

  @override
  void initState() {
    super.initState();
    _ctrl  = AnimationController(vsync: this, duration: const Duration(milliseconds: 900));
    _scale = Tween<double>(begin: 0.7, end: 1.0)
        .animate(CurvedAnimation(parent: _ctrl, curve: Curves.elasticOut));
    _fade  = CurvedAnimation(parent: _ctrl, curve: Curves.easeIn);
    _ctrl.forward();
  }

  @override
  void dispose() { _ctrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(gradient: AppTheme.primaryGradient),
        child: Center(
          child: FadeTransition(
            opacity: _fade,
            child: ScaleTransition(
              scale: _scale,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 88, height: 88,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.2), blurRadius: 24, offset: const Offset(0, 12))],
                    ),
                    child: const Center(
                      child: Text('BBL', style: TextStyle(
                        color: AppTheme.softPurple, fontSize: 26,
                        fontWeight: FontWeight.w900, letterSpacing: -0.5,
                      )),
                    ),
                  ),
                  const SizedBox(height: 20),
                  const Text('Building Portal', style: TextStyle(
                    color: Colors.white, fontSize: 20,
                    fontWeight: FontWeight.w700, letterSpacing: -0.3,
                  )),
                  const SizedBox(height: 40),
                  const SizedBox(width: 24, height: 24,
                    child: CircularProgressIndicator(strokeWidth: 2.5,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white70))),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
