import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/auth_provider.dart';
import '../../utils/constants.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  final VoidCallback? onRegisterSuccess;
  final VoidCallback? onLoginTap;

  const RegisterScreen({super.key, this.onRegisterSuccess, this.onLoginTap});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  String _role = 'recipient';
  bool _obscure = true;
  bool _loading = false;

  static const _roles = [
    {'value': 'donor', 'label': 'Food Donor', 'icon': '🍛'},
    {'value': 'recipient', 'label': 'Recipient', 'icon': '🤝'},
    {'value': 'ngo', 'label': 'NGO', 'icon': '🏢'},
    {'value': 'volunteer', 'label': 'Volunteer', 'icon': '🚚'},
  ];

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passwordCtrl.dispose();
    _cityCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    final success = await ref.read(authProvider.notifier).register(
      email: _emailCtrl.text.trim(),
      password: _passwordCtrl.text,
      role: _role,
      fullName: _nameCtrl.text.trim(),
      city: _cityCtrl.text.trim().isNotEmpty ? _cityCtrl.text.trim() : null,
    );
    setState(() => _loading = false);
    if (success && mounted) {
      widget.onRegisterSuccess?.call();
    } else if (!success && mounted) {
      final err = ref.read(authProvider).error;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(err ?? 'Registration failed'), backgroundColor: Colors.red),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(AppConstants.bgColor),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: 24),
              const Text('Create Account', style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: Color(AppConstants.textColor))),
              const Text('Join the food sharing community', style: TextStyle(color: Colors.grey)),
              const SizedBox(height: 24),

              // Role Selection
              const Text('I am a...', style: TextStyle(fontWeight: FontWeight.w600)),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: _roles.map((r) => GestureDetector(
                  onTap: () => setState(() => _role = r['value']!),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                    decoration: BoxDecoration(
                      color: _role == r['value'] ? const Color(AppConstants.primaryLightColor) : Colors.white,
                      border: Border.all(
                        color: _role == r['value'] ? const Color(AppConstants.primaryColor) : const Color(0xFFE0E0E0),
                        width: _role == r['value'] ? 2 : 1,
                      ),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      '${r['icon']} ${r['label']}',
                      style: TextStyle(
                        fontWeight: FontWeight.w500,
                        color: _role == r['value'] ? const Color(AppConstants.primaryColor) : Colors.grey[700],
                      ),
                    ),
                  ),
                )).toList(),
              ),
              const SizedBox(height: 20),

              Form(
                key: _formKey,
                child: Column(
                  children: [
                    _field(_nameCtrl, 'Full Name', Icons.person_outline,
                        validator: (v) => v == null || v.length < 2 ? 'Enter your name' : null),
                    const SizedBox(height: 12),
                    _field(_emailCtrl, 'Email address', Icons.email_outlined,
                        type: TextInputType.emailAddress,
                        validator: (v) => v == null || !v.contains('@') ? 'Invalid email' : null),
                    const SizedBox(height: 12),
                    _field(_cityCtrl, 'City (optional)', Icons.location_city_outlined),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _passwordCtrl,
                      obscureText: _obscure,
                      decoration: _decor('Password', Icons.lock_outline).copyWith(
                        suffixIcon: IconButton(
                          icon: Icon(_obscure ? Icons.visibility_off : Icons.visibility),
                          onPressed: () => setState(() => _obscure = !_obscure),
                        ),
                      ),
                      validator: (v) {
                        if (v == null || v.length < 8) return 'Min 8 characters';
                        if (!RegExp(r'[A-Z]').hasMatch(v)) return 'Add an uppercase letter';
                        if (!RegExp(r'[0-9]').hasMatch(v)) return 'Add a number';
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
                            : const Text('Create Account', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600)),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text('Already have an account? ', style: TextStyle(color: Colors.grey)),
                  TextButton(
                    onPressed: widget.onLoginTap,
                    child: const Text('Sign In', style: TextStyle(color: Color(AppConstants.primaryColor), fontWeight: FontWeight.w600)),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  TextFormField _field(TextEditingController ctrl, String hint, IconData icon, {
    TextInputType type = TextInputType.text,
    String? Function(String?)? validator,
  }) => TextFormField(
    controller: ctrl,
    keyboardType: type,
    decoration: _decor(hint, icon),
    validator: validator,
  );

  InputDecoration _decor(String hint, IconData icon) => InputDecoration(
    hintText: hint,
    prefixIcon: Icon(icon, color: const Color(AppConstants.primaryColor)),
    filled: true,
    fillColor: Colors.white,
    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE0E0E0))),
    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(AppConstants.primaryColor), width: 2)),
    errorBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Colors.red)),
  );
}
