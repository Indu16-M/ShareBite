// Widget test for FoodCardWidget
// Run: flutter test test/widget/food_card_test.dart

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sharebite/widgets/food_card_widget.dart';
import 'package:sharebite/models/food_model.dart';

FoodDonation _makeDonation({
  int id = 1,
  String title = 'Test Rice',
  String status = 'available',
  int quantity = 10,
  bool isVegetarian = true,
  String? imageUrl,
}) {
  return FoodDonation(
    id: id,
    donorId: 1,
    categoryId: 1,
    title: title,
    quantity: quantity,
    quantityUnit: 'servings',
    isVegetarian: isVegetarian,
    status: status,
    preparedAt: DateTime.now().toIso8601String(),
    collectionDeadline: DateTime.now().add(const Duration(hours: 24)).toIso8601String(),
    pickupAddress: '123 Test Street, Delhi',
    isExpired: false,
    createdAt: DateTime.now().toIso8601String(),
    foodImageUrl: imageUrl,
  );
}

void main() {
  group('FoodCardWidget', () {
    testWidgets('renders donation title', (tester) async {
      final donation = _makeDonation(title: 'Biryani Special');
      await tester.pumpWidget(MaterialApp(
        home: Scaffold(body: FoodCardWidget(donation: donation)),
      ));
      await tester.pump();
      expect(find.text('Biryani Special'), findsOneWidget);
    });

    testWidgets('shows vegetarian badge', (tester) async {
      final donation = _makeDonation(isVegetarian: true);
      await tester.pumpWidget(MaterialApp(
        home: Scaffold(body: FoodCardWidget(donation: donation)),
      ));
      await tester.pump();
      expect(find.textContaining('Veg'), findsAtLeastNWidgets(1));
    });

    testWidgets('shows pickup address', (tester) async {
      final donation = _makeDonation();
      await tester.pumpWidget(MaterialApp(
        home: Scaffold(body: FoodCardWidget(donation: donation)),
      ));
      await tester.pump();
      expect(find.textContaining('123 Test Street'), findsOneWidget);
    });

    testWidgets('shows request button for available donation', (tester) async {
      final donation = _makeDonation(status: 'available');
      await tester.pumpWidget(MaterialApp(
        home: Scaffold(body: FoodCardWidget(donation: donation, onRequest: () {})),
      ));
      await tester.pump();
      expect(find.text('Request Food'), findsOneWidget);
    });

    testWidgets('does not show request button when no callback', (tester) async {
      final donation = _makeDonation(status: 'available');
      await tester.pumpWidget(MaterialApp(
        home: Scaffold(body: FoodCardWidget(donation: donation)),
      ));
      await tester.pump();
      expect(find.text('Request Food'), findsNothing);
    });

    testWidgets('onRequest callback fires on tap', (tester) async {
      bool tapped = false;
      final donation = _makeDonation(status: 'available');
      await tester.pumpWidget(MaterialApp(
        home: Scaffold(
          body: FoodCardWidget(donation: donation, onRequest: () => tapped = true),
        ),
      ));
      await tester.pump();
      await tester.tap(find.text('Request Food'));
      await tester.pump();
      expect(tapped, isTrue);
    });
  });
}
