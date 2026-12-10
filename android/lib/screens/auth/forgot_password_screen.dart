import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../services/api_service.dart';
import '../../utils/constants.dart';

class ForgotPasswordScreen extends ConsumerStatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  ConsumerState<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends ConsumerState<ForgotPasswordScreen> {
  final _formKey     = GlobalKey<FormState>();
  final _emailCtrl   = TextEditingController();
  bool _loading      = false;
  bool _sent         = false;
  String _sentEmail  = '';

  @override
  void dispose() {
    _emailCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);

    try {
      // POST /api/v1/auth/forgot-password
      await ApiService().dio.post(
        '/auth/forgot-password',
        data: {'email': _emailCtrl.text.trim()},
      );
    } catch (_) {
      // Always show success to prevent email enumeration
    }

    setState(() {
      _sentEmail = _emailCtrl.text.trim();
      _sent      = true;
      _loading   = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      appBar: AppBar(
        title: const Text('Forgot Password'),
        backgroundColor: const Color(AppConstants.primaryColor),
        foregroundColor: Colors.white,
        elevation: 0,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: _sent ? _buildSentState() : _buildForm(),
        ),
      ),
    );
  }

  // ── Sent state ───────────────────────────────────────────────────────────

  Widget _buildSentState() {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        const SizedBox(height: 48),
        Container(
          width: 80, height: 80,
          decoration: BoxDecoration(
            color: const Color(AppConstants.primaryLightColor),
            shape: BoxShape.circle,
          ),
          child: const Icon(Icons.mark_email_read_outlined,
              size: 40, color: Color(AppConstants.primaryColor)),
        ),
        const SizedBox(height: 24),
        const Text('Check Your Email',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold,
                color: Color(AppConstants.textColor))),
        const SizedBox(height: 12),
        const Text('We sent a password reset link to:',
            style: TextStyle(color: Colors.grey), textAlign: TextAlign.center),
        const SizedBox(height: 6),
        Text(_sentEmail,
            style: const TextStyle(fontWeight: FontWeight.bold,
                color: Color(AppConstants.textColor), fontSize: 15),
            textAlign: TextAlign.center),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: Colors.blue.shade50,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Text(
            'The link expires in 1 hour.\n'
            'Check your spam folder if you don\'t see it.\n\n'
            'During development the reset URL is printed in the backend console.',
            style: TextStyle(color: Colors.blue.shade700, fontSize: 12),
            textAlign: TextAlign.center,
          ),
        ),
        const SizedBox(height: 32),
        SizedBox(
          width: double.infinity,
          height: 52,
          child: ElevatedButton(
            onPressed: () => Navigator.pop(context),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(AppConstants.primaryColor),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: const Text('Back to Login',
                style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600)),
          ),
        ),
        const SizedBox(height: 12),
        TextButton(
          onPressed: () => setState(() { _sent = false; _emailCtrl.clear(); }),
          child: const Text('Try a different email',
              style: TextStyle(color: Color(AppConstants.primaryColor))),
        ),
      ],
    );
  }

  // ── Form ─────────────────────────────────────────────────────────────────

  Widget _buildForm() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const SizedBox(height: 32),
        // Icon
        Center(
          child: Container(
            width: 72, height: 72,
            decoration: BoxDecoration(
              color: const Color(AppConstants.primaryLightColor),
              borderRadius: BorderRadius.circular(20),
            ),
            child: const Icon(Icons.lock_reset,
                size: 36, color: Color(AppConstants.primaryColor)),
          ),
        ),
        const SizedBox(height: 24),
        const Text('Forgot your password?',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold,
                color: Color(AppConstants.textColor)),
            textAlign: TextAlign.center),
        const SizedBox(height: 8),
        const Text(
          'Enter your registered email and we\'ll send you a secure reset link.',
          style: TextStyle(color: Colors.grey, fontSize: 14),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 36),

        Form(
          key: _formKey,
          child: Column(
            children: [
              TextFormField(
                controller: _emailCtrl,
                keyboardType: TextInputType.emailAddress,
                decoration: InputDecoration(
                  hintText: 'Email address',
                  prefixIcon: const Icon(Icons.email_outlined,
                      color: Color(AppConstants.primaryColor)),
                  filled: true,
                  fillColor: Colors.white,
                  border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
                  enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
                  focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(
                          color: Color(AppConstants.primaryColor), width: 2)),
                ),
                validator: (v) {
                  if (v == null || v.isEmpty) return 'Email is required';
                  if (!v.contains('@') || !v.contains('.')) return 'Enter a valid email';
                  return null;
                },
              ),
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton(
                  onPressed: _loading ? null : _submit,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(AppConstants.primaryColor),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  child: _loading
                      ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                      : const Text('Send Reset Link',
                          style: TextStyle(color: Colors.white, fontSize: 16,
                              fontWeight: FontWeight.w600)),
                ),
              ),
            ],
          ),
        ),

        const SizedBox(height: 20),
        Center(
          child: TextButton.icon(
            onPressed: () => Navigator.pop(context),
            icon: const Icon(Icons.arrow_back, size: 16,
                color: Color(AppConstants.primaryColor)),
            label: const Text('Back to Login',
                style: TextStyle(color: Color(AppConstants.primaryColor))),
          ),
        ),
      ],
    );
  }
}
