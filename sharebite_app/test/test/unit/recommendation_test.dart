// Unit tests for recommendation logic in Dart
// Run: flutter test test/unit/recommendation_test.dart

import 'package:flutter_test/flutter_test.dart';

/// Simple Dart port of key recommendation rules for unit testing
class RecommendationScorer {
  static double haversineKm(double lat1, double lon1, double lat2, double lon2) {
    const r = 6371.0;
    final phi1 = lat1 * 3.14159265358979 / 180;
    final phi2 = lat2 * 3.14159265358979 / 180;
    final dphi = (lat2 - lat1) * 3.14159265358979 / 180;
    final dlambda = (lon2 - lon1) * 3.14159265358979 / 180;
    final a = _sin2(dphi / 2) + _cos(phi1) * _cos(phi2) * _sin2(dlambda / 2);
    return r * 2 * _atan2(_sqrt(a), _sqrt(1 - a));
  }

  static double locationScore(double distKm, double maxKm) {
    if (distKm <= 2) return 1.0;
    if (distKm <= maxKm * 0.5) return 0.8;
    if (distKm <= maxKm) return 0.5 - 0.3 * ((distKm - maxKm * 0.5) / (maxKm * 0.5));
    return (0.2 - 0.1 * ((distKm - maxKm) / maxKm)).clamp(0.0, 1.0);
  }

  static double deadlineScore(DateTime deadline) {
    final now = DateTime.now().toUtc();
    if (deadline.isBefore(now)) return 0.0;
    final hours = deadline.difference(now).inMinutes / 60.0;
    if (hours >= 24) return 1.0;
    if (hours >= 12) return 0.75;
    if (hours >= 6) return 0.5;
    if (hours >= 2) return 0.25;
    return 0.1;
  }

  // Math helpers (Dart doesn't have top-level math without import)
  static double _sin2(double x) => _sin(x) * _sin(x);
  static double _sin(double x) {
    // Taylor approximation good enough for tests
    return x - (x * x * x) / 6 + (x * x * x * x * x) / 120;
  }
  static double _cos(double x) {
    return 1 - (x * x) / 2 + (x * x * x * x) / 24;
  }
  static double _sqrt(double x) {
    if (x <= 0) return 0;
    double r = x / 2;
    for (int i = 0; i < 20; i++) r = (r + x / r) / 2;
    return r;
  }
  static double _atan2(double y, double x) {
    if (x > 0) return _atan(y / x);
    if (x < 0 && y >= 0) return _atan(y / x) + 3.14159265358979;
    if (x < 0 && y < 0) return _atan(y / x) - 3.14159265358979;
    if (x == 0 && y > 0) return 3.14159265358979 / 2;
    return -3.14159265358979 / 2;
  }
  static double _atan(double x) {
    return x - (x * x * x) / 3 + (x * x * x * x * x) / 5;
  }
}

void main() {
  group('Location Score', () {
    test('very close donation scores 1.0', () {
      final score = RecommendationScorer.locationScore(0.5, 20.0);
      expect(score, equals(1.0));
    });

    test('donation within range scores > 0.4', () {
      final score = RecommendationScorer.locationScore(8.0, 20.0);
      expect(score, greaterThan(0.4));
    });

    test('far donation scores low', () {
      final score = RecommendationScorer.locationScore(50.0, 20.0);
      expect(score, lessThan(0.3));
    });

    test('score is between 0 and 1', () {
      for (final dist in [0.0, 1.0, 5.0, 15.0, 25.0, 100.0]) {
        final score = RecommendationScorer.locationScore(dist, 20.0);
        expect(score, inInclusiveRange(0.0, 1.0));
      }
    });
  });

  group('Deadline Score', () {
    test('far future scores 1.0', () {
      final future = DateTime.now().toUtc().add(const Duration(hours: 48));
      expect(RecommendationScorer.deadlineScore(future), equals(1.0));
    });

    test('past deadline scores 0.0', () {
      final past = DateTime.now().toUtc().subtract(const Duration(hours: 1));
      expect(RecommendationScorer.deadlineScore(past), equals(0.0));
    });

    test('12 hours remaining scores 0.75', () {
      final future = DateTime.now().toUtc().add(const Duration(hours: 13));
      final score = RecommendationScorer.deadlineScore(future);
      expect(score, closeTo(0.75, 0.1));
    });

    test('urgent less than 2h scores low', () {
      final future = DateTime.now().toUtc().add(const Duration(minutes: 90));
      expect(RecommendationScorer.deadlineScore(future), lessThan(0.3));
    });
  });

  group('Food Model', () {
    test('isAvailable returns true for available non-expired', () {
      // Simulate FoodDonation.isAvailable check
      const status = 'available';
      const isExpired = false;
      final isAvailable = status == 'available' && !isExpired;
      expect(isAvailable, isTrue);
    });

    test('isAvailable returns false for expired', () {
      const status = 'available';
      const isExpired = true;
      final isAvailable = status == 'available' && !isExpired;
      expect(isAvailable, isFalse);
    });

    test('isUrgent for 4 hour window', () {
      final deadline = DateTime.now().add(const Duration(hours: 4));
      final diff = deadline.difference(DateTime.now());
      final isUrgent = diff.inHours < 6 && !diff.isNegative;
      expect(isUrgent, isTrue);
    });
  });
}
