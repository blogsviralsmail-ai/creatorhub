import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/theme/app_theme.dart';
import '../../auth/providers/auth_provider.dart';
import '../../auth/screens/login_screen.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final user = auth.user;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile'),
        actions: [
          IconButton(icon: const Icon(Icons.settings_outlined), onPressed: () {}),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            // Avatar & Name
            CircleAvatar(
              radius: 50,
              backgroundColor: AppTheme.primaryColor.withValues(alpha: 0.1),
              child: Text(
                (user?['name'] ?? 'U').substring(0, 1).toUpperCase(),
                style: const TextStyle(fontSize: 36, fontWeight: FontWeight.bold, color: AppTheme.primaryColor),
              ),
            ),
            const SizedBox(height: 16),
            Text(
              user?['name'] ?? 'Complete your profile',
              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 4),
            Text(
              user?['phone'] ?? '',
              style: const TextStyle(fontSize: 14, color: AppTheme.textSecondary),
            ),
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
              decoration: BoxDecoration(
                color: AppTheme.primaryColor.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                user?['role']?.toString().toUpperCase() ?? 'INFLUENCER',
                style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppTheme.primaryColor),
              ),
            ),

            const SizedBox(height: 32),

            // Menu Items
            _menuItem(Icons.person_outline, 'Edit Profile', () {}),
            _menuItem(Icons.account_balance_wallet_outlined, 'Wallet & Payments', () {}),
            _menuItem(Icons.verified_outlined, 'KYC Verification', () {}),
            _menuItem(Icons.link, 'Connect Instagram', () {}),
            _menuItem(Icons.bar_chart, 'Analytics', () {}),
            _menuItem(Icons.help_outline, 'Help & Support', () {}),
            _menuItem(Icons.info_outline, 'About', () {}),
            
            const SizedBox(height: 16),
            const Divider(),
            const SizedBox(height: 16),

            // Logout
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () async {
                  await auth.logout();
                  if (context.mounted) {
                    Navigator.pushAndRemoveUntil(
                      context,
                      MaterialPageRoute(builder: (_) => const LoginScreen()),
                      (route) => false,
                    );
                  }
                },
                icon: const Icon(Icons.logout, color: AppTheme.errorColor),
                label: const Text('Logout', style: TextStyle(color: AppTheme.errorColor)),
                style: OutlinedButton.styleFrom(side: const BorderSide(color: AppTheme.errorColor)),
              ),
            ),

            const SizedBox(height: 24),
            const Text('CreatorHub v1.0.0', style: TextStyle(fontSize: 12, color: AppTheme.textLight)),
            const Text('KKHS MEDIA Private Limited', style: TextStyle(fontSize: 11, color: AppTheme.textLight)),
          ],
        ),
      ),
    );
  }

  Widget _menuItem(IconData icon, String label, VoidCallback onTap) {
    return ListTile(
      leading: Icon(icon, color: AppTheme.textPrimary),
      title: Text(label, style: const TextStyle(fontWeight: FontWeight.w500)),
      trailing: const Icon(Icons.chevron_right, color: AppTheme.textSecondary),
      onTap: onTap,
      contentPadding: const EdgeInsets.symmetric(horizontal: 4),
    );
  }
}
