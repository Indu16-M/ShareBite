import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../services/api_service.dart';
import '../../utils/constants.dart';

class ResetPasswordScreen extends ConsumerStatefulWidget {
  final String token;
  const ResetPasswordScreen({super.key, required this.token});

  @override
  ConsumerState<ResetPasswordScreen> createState() =>
      _ResetPasswordScreenState();
}

class _ResetPasswordScreenState extends ConsumerState<ResetPasswordScreen> {
  final _formKey     = GlobalKey<FormState>();
  final _pwdCtrl     = TextEditingController();
  final _confirmCtrl = TextEditingController();
  bool _obscure1 = true;
  bool _obscure2 = true;
  bool _loading  = false;
  bool _done     = false;

  @override
  void dispose() {
    _pwdCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      await ApiService().dio.post('/auth/reset-password', data: {
        'reset_token': widget.token,
        'new_password': _pwdCtrl.text,
      });
      setState(() { _done = true; _loading = false; });
    } catch (e) {
      setState(() => _loading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
          content: Text('Failed to reset. Please try again.'),
          backgroundColor: Colors.red,
        ));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        title: const Text('Set New Password'),
        backgroundColor: const Color(AppConstants.primaryColor),
        foregroundColor: Colors.white,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: _done ? _buildSuccess() : _buildForm(),
        ),
      ),
    );
  }

  Widget _buildSuccess() {
    return Column(
      children: [
        const SizedBox(height: 60),
        Container(
          width: 100, height: 100,
          decoration: BoxDecoration(
            color: const Color(AppConstants.primaryLightColor),
            shape: BoxShape.circle,
          ),
          child: const Icon(Icons.check_circle_outline,
              size: 56, color: Color(AppConstants.primaryColor)),
        ),
        const SizedBox(height: 28),
        const Text('Password Reset! 🎉',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold,
                color: Color(AppConstants.textColor))),
        const SizedBox(height: 12),
        const Text(
          'Your password has been updated successfully.\nYou can now log in.',
          style: TextStyle(color: Colors.grey, fontSize: 14),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 48),
        SizedBox(
          width: double.infinity,
          height: 54,
          child: ElevatedButton(
            onPressed: () =>
                Navigator.of(context).popUntil((r) => r.isFirst),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(AppConstants.primaryColor),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14)),
            ),
            child: const Text('Go to Login',
                style: TextStyle(color: Colors.white,
                    fontSize: 17, fontWeight: FontWeight.w600)),
          ),
        ),
      ],
    );
  }

  Widget _buildForm() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const SizedBox(height: 20),
        Center(
          child: Container(
            width: 90, height: 90,
            decoration: BoxDecoration(
              color: const Color(AppConstants.primaryLightColor),
              borderRadius: BorderRadius.circular(24),
            ),
            child: const Icon(Icons.lock_reset,
                size: 44, color: Color(AppConstants.primaryColor)),
          ),
        ),
        const SizedBox(height: 24),
        const Text('Set New Password',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold,
                color: Color(AppConstants.textColor)),
            textAlign: TextAlign.center),
        const SizedBox(height: 8),
        const Text('Choose a strong password for your account.',
            style: TextStyle(color: Colors.grey, fontSize: 14),
            textAlign: TextAlign.center),
        const SizedBox(height: 36),
        Form(
          key: _formKey,
          child: Column(
            children: [
              // New password
              TextFormField(
                controller: _pwdCtrl,
                obscureText: _obscure1,
                decoration: _decor('New Password', Icons.lock_outline).copyWith(
                  suffixIcon: IconButton(
                    icon: Icon(_obscure1
                        ? Icons.visibility_off : Icons.visibility,
                        color: Colors.grey),
                    onPressed: () => setState(() => _obscure1 = !_obscure1),
                  ),
                ),
                validator: (v) {
                  if (v == null || v.length < 8) return 'At least 8 characters';
                  if (!RegExp(r'[A-Z]').hasMatch(v)) return 'Add an uppercase letter';
                  if (!RegExp(r'[0-9]').hasMatch(v)) return 'Add a number';
                  return null;
                },
              ),
              const SizedBox(height: 16),
              // Confirm
              TextFormField(
                controller: _confirmCtrl,
                obscureText: _obscure2,
                decoration: _decor('Confirm Password', Icons.lock_outline).copyWith(
                  suffixIcon: IconButton(
                    icon: Icon(_obscure2
                        ? Icons.visibility_off : Icons.visibility,
                        color: Colors.grey),
                    onPressed: () => setState(() => _obscure2 = !_obscure2),
                  ),
                ),
                validator: (v) =>
                    v != _pwdCtrl.text ? 'Passwords do not match' : null,
              ),
              const SizedBox(height: 10),
              // Rules hint
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(AppConstants.primaryLightColor),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Password requirements:',
                        style: TextStyle(fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: Color(AppConstants.primaryDarkColor))),
                    SizedBox(height: 4),
                    Text('• At least 8 characters',
                        style: TextStyle(fontSize: 12, color: Colors.grey)),
                    Text('• One uppercase letter (A-Z)',
                        style: TextStyle(fontSize: 12, color: Colors.grey)),
                    Text('• One number (0-9)',
                        style: TextStyle(fontSize: 12, color: Colors.grey)),
                  ],
                ),
              ),
              const SizedBox(height: 28),
              SizedBox(
                width: double.infinity,
                height: 54,
                child: ElevatedButton(
                  onPressed: _loading ? null : _submit,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(AppConstants.primaryColor),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14)),
                  ),
                  child: _loading
                      ? const CircularProgressIndicator(
                          color: Colors.white, strokeWidth: 2)
                      : const Text('Reset Password',
                          style: TextStyle(color: Colors.white,
                              fontSize: 17, fontWeight: FontWeight.w600)),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  InputDecoration _decor(String hint, IconData icon) => InputDecoration(
    hintText: hint,
    prefixIcon: Icon(icon, color: const Color(AppConstants.primaryColor)),
    filled: true, fillColor: Colors.white,
    border: OutlineInputBorder(borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(
            color: Color(AppConstants.primaryColor), width: 2)),
    errorBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: Colors.red)),
  );
}
