// Widget tests for the login screen
// Run: flutter test test/widget/login_widget_test.dart

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:sharebite/screens/auth/login_screen.dart';

void main() {
  group('LoginScreen Widget Tests', () {
    Widget buildLoginScreen() {
      return const ProviderScope(
        child: MaterialApp(
          home: LoginScreen(),
        ),
      );
    }

    testWidgets('renders login form', (tester) async {
      await tester.pumpWidget(buildLoginScreen());
      await tester.pump();

      expect(find.text('Sign In'), findsAtLeastNWidgets(1));
    });

    testWidgets('shows email field', (tester) async {
      await tester.pumpWidget(buildLoginScreen());
      await tester.pump();

      expect(find.byType(TextFormField), findsAtLeastNWidgets(1));
    });

    testWidgets('shows ShareBite logo/title', (tester) async {
      await tester.pumpWidget(buildLoginScreen());
      await tester.pump();

      expect(find.text('ShareBite'), findsAtLeastNWidgets(1));
    });

    testWidgets('shows password toggle button', (tester) async {
      await tester.pumpWidget(buildLoginScreen());
      await tester.pump();

      expect(find.byIcon(Icons.visibility_off), findsOneWidget);
    });

    testWidgets('password toggle changes visibility', (tester) async {
      await tester.pumpWidget(buildLoginScreen());
      await tester.pump();

      await tester.tap(find.byIcon(Icons.visibility_off));
      await tester.pump();

      expect(find.byIcon(Icons.visibility), findsOneWidget);
    });

    testWidgets('submit button exists', (tester) async {
      await tester.pumpWidget(buildLoginScreen());
      await tester.pump();

      expect(find.byType(ElevatedButton), findsOneWidget);
    });

    testWidgets('shows register link', (tester) async {
      await tester.pumpWidget(buildLoginScreen());
      await tester.pump();

      expect(find.text('Register'), findsAtLeastNWidgets(1));
    });
  });
}
