import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'providers/auth_provider.dart';
import 'screens/shared/splash_screen.dart';
import 'screens/shared/onboarding_screen.dart';
import 'screens/shared/home_screen.dart';
import 'screens/shared/notifications_screen.dart';
import 'screens/shared/profile_screen.dart';
import 'screens/shared/chat_rooms_screen.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/register_screen.dart';
import 'screens/donor/donor_dashboard_screen.dart';
import 'screens/recipient/recipient_dashboard_screen.dart';
import 'screens/ngo/ngo_dashboard_screen.dart';
import 'screens/volunteer/volunteer_dashboard_screen.dart';
import 'services/api_service.dart';
import 'utils/constants.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  ApiService().initialize();
  runApp(const ProviderScope(child: ShareBiteApp()));
}

class ShareBiteApp extends StatelessWidget {
  const ShareBiteApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ShareBite',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(AppConstants.primaryColor),
          primary: const Color(AppConstants.primaryColor),
          onPrimary: Colors.white,
          surface: Colors.white,
        ),
        fontFamily: 'Roboto',
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(AppConstants.primaryColor),
          foregroundColor: Colors.white,
          elevation: 0,
          centerTitle: false,
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(AppConstants.primaryColor),
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
        ),
        cardTheme: const CardThemeData(
          elevation: 2,
          surfaceTintColor: Colors.transparent,
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: Colors.white,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: Color(0xFFE0E0E0)),
          ),
        ),
      ),
      home: const AppRoot(),
    );
  }
}

class AppRoot extends StatefulWidget {
  const AppRoot({super.key});

  @override
  State<AppRoot> createState() => _AppRootState();
}

class _AppRootState extends State<AppRoot> {
  bool _showSplash     = true;
  bool _showOnboarding = false;

  @override
  void initState() {
    super.initState();
    _checkOnboarding();
  }

  Future<void> _checkOnboarding() async {
    final prefs = await SharedPreferences.getInstance();
    final seen  = prefs.getBool('onboarding_done') ?? false;
    if (!seen) setState(() => _showOnboarding = true);
  }

  Future<void> _completeOnboarding() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('onboarding_done', true);
    setState(() => _showOnboarding = false);
  }

  @override
  Widget build(BuildContext context) {
    if (_showSplash) {
      return SplashScreen(onComplete: () => setState(() => _showSplash = false));
    }
    if (_showOnboarding) {
      return OnboardingScreen(onDone: _completeOnboarding);
    }
    return const AuthGate();
  }
}

// ── Auth Gate ────────────────────────────────────────────────────────────────

class AuthGate extends ConsumerWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authProvider);

    if (auth.isLoading) {
      return const Scaffold(
        body: Center(
          child: CircularProgressIndicator(color: Color(AppConstants.primaryColor)),
        ),
      );
    }

    if (!auth.isAuthenticated) {
      return const _AuthFlow();
    }

    return _MainApp(role: auth.user!.role);
  }
}

class _AuthFlow extends StatefulWidget {
  const _AuthFlow();

  @override
  State<_AuthFlow> createState() => _AuthFlowState();
}

class _AuthFlowState extends State<_AuthFlow> {
  bool _showLogin = true;

  @override
  Widget build(BuildContext context) {
    return _showLogin
        ? LoginScreen(
            onLoginSuccess: () {},
            onRegisterTap: () => setState(() => _showLogin = false),
          )
        : RegisterScreen(
            onRegisterSuccess: () {},
            onLoginTap: () => setState(() => _showLogin = true),
          );
  }
}

// ── Main App with Bottom Navigation ─────────────────────────────────────────

class _MainApp extends StatefulWidget {
  final String role;
  const _MainApp({required this.role});

  @override
  State<_MainApp> createState() => _MainAppState();
}

class _MainAppState extends State<_MainApp> {
  int _index = 0;

  List<_Tab> get _tabs {
    final roleDash = _roleDashboard(widget.role);
    return [
      _Tab('Home',          Icons.home_outlined,          roleDash),
      _Tab('Browse',        Icons.search,                 const HomeScreen()),
      _Tab('Messages',       Icons.chat_bubble_outline,    const ChatRoomsScreen()),
      _Tab('Notifications', Icons.notifications_outlined, const NotificationsScreen()),
      _Tab('Profile',       Icons.person_outlined,        const ProfileScreen()),
    ];
  }

  Widget _roleDashboard(String role) {
    switch (role) {
      case 'donor':     return const DonorDashboardScreen();
      case 'recipient': return const RecipientDashboardScreen();
      case 'ngo':       return const NGODashboardScreen();
      case 'volunteer': return const VolunteerDashboardScreen();
      default:          return const HomeScreen();
    }
  }

  @override
  Widget build(BuildContext context) {
    final tabs = _tabs;
    return Scaffold(
      body: IndexedStack(
        index: _index,
        children: tabs.map((t) => t.screen).toList(),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        backgroundColor: Colors.white,
        indicatorColor: const Color(AppConstants.primaryLightColor),
        labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
        destinations: tabs.map((t) => NavigationDestination(
          icon: Icon(t.icon),
          label: t.label,
        )).toList(),
      ),
    );
  }
}

class _Tab {
  final String label;
  final IconData icon;
  final Widget screen;
  _Tab(this.label, this.icon, this.screen);
}
