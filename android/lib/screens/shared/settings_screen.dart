import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/auth_provider.dart';
import '../../utils/constants.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _section('Account', [
            _tile(Icons.person_outline, 'Edit Profile', () {}),
            _tile(Icons.lock_outline, 'Change Password', () {}),
            _tile(Icons.notifications_outlined, 'Notification Preferences', () {}),
          ]),
          const SizedBox(height: 12),
          _section('App', [
            _tile(Icons.info_outline, 'About ShareBite', () {
              showAboutDialog(
                context: context,
                applicationName: 'ShareBite',
                applicationVersion: '1.0.0',
                applicationLegalese: 'AI-Driven Food Sharing Platform\n© 2024 ShareBite',
              );
            }),
            _tile(Icons.policy_outlined, 'Privacy Policy', () {}),
            _tile(Icons.gavel_outlined, 'Terms of Service', () {}),
          ]),
          const SizedBox(height: 12),
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: ListTile(
              leading: const Icon(Icons.logout, color: Colors.red),
              title: const Text('Logout', style: TextStyle(color: Colors.red, fontWeight: FontWeight.w600)),
              onTap: () async {
                final confirm = await showDialog<bool>(
                  context: context,
                  builder: (_) => AlertDialog(
                    title: const Text('Logout'),
                    content: const Text('Are you sure you want to logout?'),
                    actions: [
                      TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')),
                      TextButton(onPressed: () => Navigator.pop(context, true),
                          child: const Text('Logout', style: TextStyle(color: Colors.red))),
                    ],
                  ),
                );
                if (confirm == true && context.mounted) {
                  ref.read(authProvider.notifier).logout();
                }
              },
            ),
          ),
          const SizedBox(height: 20),
          const Center(
            child: Text('ShareBite v1.0.0',
                style: TextStyle(color: Colors.grey, fontSize: 12)),
          ),
        ],
      ),
    );
  }

  Widget _section(String title, List<Widget> tiles) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Padding(
        padding: const EdgeInsets.only(left: 4, bottom: 6),
        child: Text(title,
            style: const TextStyle(fontWeight: FontWeight.bold,
                color: Color(AppConstants.textColor), fontSize: 13)),
      ),
      Card(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        child: Column(children: tiles),
      ),
    ],
  );

  Widget _tile(IconData icon, String label, VoidCallback onTap) => ListTile(
    leading: Icon(icon, color: const Color(AppConstants.primaryColor)),
    title: Text(label),
    trailing: const Icon(Icons.chevron_right, color: Colors.grey, size: 20),
    onTap: onTap,
  );
}
