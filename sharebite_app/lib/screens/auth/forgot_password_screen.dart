import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../services/api_service.dart';
import '../../utils/constants.dart';
import 'reset_password_screen.dart';

class ForgotPasswordScreen extends ConsumerStatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  ConsumerState<ForgotPasswordScreen> createState() =>
      _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState
    extends ConsumerState<ForgotPasswordScreen> {
  // Step 1 — email
  final _emailKey  = GlobalKey<FormState>();
  final _emailCtrl = TextEditingController();

  // Step 2 — OTP
  final List<TextEditingController> _otpCtrl =
      List.generate(6, (_) => TextEditingController());
  final List<FocusNode> _otpFocus =
      List.generate(6, (_) => FocusNode());

  int    _step      = 1; // 1 = email, 2 = OTP
  bool   _loading   = false;
  String _email     = '';
  String _error     = '';

  @override
  void dispose() {
    _emailCtrl.dispose();
    for (final c in _otpCtrl) c.dispose();
    for (final f in _otpFocus) f.dispose();
    super.dispose();
  }

  String get _otpValue =>
      _otpCtrl.map((c) => c.text).join();

  // ── Send OTP ──────────────────────────────────────────────────────────────

  Future<void> _sendOTP() async {
    if (!_emailKey.currentState!.validate()) return;
    setState(() { _loading = true; _error = ''; });
    try {
      await ApiService().dio.post('/auth/forgot-password',
          data: {'email': _emailCtrl.text.trim()});
      setState(() {
        _email = _emailCtrl.text.trim();
        _step  = 2;
        _loading = false;
      });
    } catch (_) {
      // Always go to step 2 (security: don't reveal if email exists)
      setState(() {
        _email = _emailCtrl.text.trim();
        _step  = 2;
        _loading = false;
      });
    }
  }

  // ── Verify OTP ────────────────────────────────────────────────────────────

  Future<void> _verifyOTP() async {
    final otp = _otpValue;
    if (otp.length < 6) {
      setState(() => _error = 'Please enter the complete 6-digit OTP');
      return;
    }
    setState(() { _loading = true; _error = ''; });
    try {
      final res = await ApiService().dio.post('/auth/verify-otp',
          data: {'email': _email, 'otp': otp});
      final resetToken = res.data['reset_token'] as String;
      setState(() => _loading = false);
      if (mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
              builder: (_) => ResetPasswordScreen(token: resetToken)),
        );
      }
    } catch (e) {
      setState(() {
        _loading = false;
        _error   = 'Invalid or expired OTP. Please try again.';
        // Clear OTP fields
        for (final c in _otpCtrl) c.clear();
        _otpFocus[0].requestFocus();
      });
    }
  }

  // ── Resend OTP ────────────────────────────────────────────────────────────

  Future<void> _resendOTP() async {
    setState(() { _loading = true; _error = ''; });
    try {
      await ApiService().dio.post('/auth/forgot-password',
          data: {'email': _email});
    } catch (_) {}
    setState(() => _loading = false);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
        content: Text('New OTP sent to your email!'),
        backgroundColor: Color(AppConstants.primaryColor),
      ));
      for (final c in _otpCtrl) c.clear();
      _otpFocus[0].requestFocus();
    }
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
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () {
            if (_step == 2) {
              setState(() { _step = 1; _error = ''; });
            } else {
              Navigator.pop(context);
            }
          },
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: _step == 1 ? _buildEmailStep() : _buildOTPStep(),
        ),
      ),
    );
  }

  // ── Step 1: Email ─────────────────────────────────────────────────────────

  Widget _buildEmailStep() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const SizedBox(height: 32),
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
        const SizedBox(height: 28),
        const Text('Forgot Password?',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold,
                color: Color(AppConstants.textColor)),
            textAlign: TextAlign.center),
        const SizedBox(height: 8),
        const Text('Enter your email and we\'ll send you a 6-digit OTP.',
            style: TextStyle(color: Colors.grey, fontSize: 14),
            textAlign: TextAlign.center),
        const SizedBox(height: 40),
        Form(
          key: _emailKey,
          child: TextFormField(
            controller: _emailCtrl,
            keyboardType: TextInputType.emailAddress,
            decoration: InputDecoration(
              hintText: 'Email address',
              prefixIcon: const Icon(Icons.email_outlined,
                  color: Color(AppConstants.primaryColor)),
              filled: true, fillColor: Colors.white,
              border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14),
                  borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
              enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14),
                  borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
              focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14),
                  borderSide: const BorderSide(
                      color: Color(AppConstants.primaryColor), width: 2)),
            ),
            validator: (v) => (v == null || !v.contains('@'))
                ? 'Enter a valid email' : null,
          ),
        ),
        const SizedBox(height: 28),
        SizedBox(
          height: 54,
          child: ElevatedButton(
            onPressed: _loading ? null : _sendOTP,
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(AppConstants.primaryColor),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14)),
            ),
            child: _loading
                ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                : const Text('Send OTP',
                    style: TextStyle(color: Colors.white,
                        fontSize: 17, fontWeight: FontWeight.w600)),
          ),
        ),
      ],
    );
  }

  // ── Step 2: OTP input ─────────────────────────────────────────────────────

  Widget _buildOTPStep() {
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
            child: const Icon(Icons.mark_email_read_outlined,
                size: 44, color: Color(AppConstants.primaryColor)),
          ),
        ),
        const SizedBox(height: 24),
        const Text('Enter OTP',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold,
                color: Color(AppConstants.textColor)),
            textAlign: TextAlign.center),
        const SizedBox(height: 8),
        RichText(
          textAlign: TextAlign.center,
          text: TextSpan(
            style: const TextStyle(color: Colors.grey, fontSize: 14),
            children: [
              const TextSpan(text: 'We sent a 6-digit OTP to\n'),
              TextSpan(
                text: _email,
                style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    color: Color(AppConstants.textColor)),
              ),
            ],
          ),
        ),
        const SizedBox(height: 36),

        // 6 OTP boxes
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: List.generate(6, (i) => _otpBox(i)),
        ),

        // Error
        if (_error.isNotEmpty) ...[
          const SizedBox(height: 12),
          Text(_error,
              style: const TextStyle(color: Colors.red, fontSize: 13),
              textAlign: TextAlign.center),
        ],

        const SizedBox(height: 32),

        // Verify button
        SizedBox(
          height: 54,
          child: ElevatedButton(
            onPressed: _loading ? null : _verifyOTP,
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(AppConstants.primaryColor),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14)),
            ),
            child: _loading
                ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                : const Text('Verify OTP',
                    style: TextStyle(color: Colors.white,
                        fontSize: 17, fontWeight: FontWeight.w600)),
          ),
        ),

        const SizedBox(height: 20),

        // Resend
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text("Didn't receive OTP? ",
                style: TextStyle(color: Colors.grey)),
            GestureDetector(
              onTap: _loading ? null : _resendOTP,
              child: const Text('Resend',
                  style: TextStyle(
                      color: Color(AppConstants.primaryColor),
                      fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ],
    );
  }

  Widget _otpBox(int index) {
    return SizedBox(
      width: 46,
      height: 56,
      child: TextFormField(
        controller: _otpCtrl[index],
        focusNode: _otpFocus[index],
        keyboardType: TextInputType.number,
        textAlign: TextAlign.center,
        maxLength: 1,
        inputFormatters: [FilteringTextInputFormatter.digitsOnly],
        style: const TextStyle(
            fontSize: 22, fontWeight: FontWeight.bold,
            color: Color(AppConstants.textColor)),
        decoration: InputDecoration(
          counterText: '',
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
        onChanged: (v) {
          if (v.length == 1 && index < 5) {
            _otpFocus[index + 1].requestFocus();
          }
          if (v.isEmpty && index > 0) {
            _otpFocus[index - 1].requestFocus();
          }
          // Auto-verify when all 6 digits entered
          if (_otpValue.length == 6) {
            FocusScope.of(context).unfocus();
          }
        },
      ),
    );
  }
}
