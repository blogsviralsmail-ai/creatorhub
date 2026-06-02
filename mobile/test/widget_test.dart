import 'package:flutter_test/flutter_test.dart';
import 'package:creatorhub/main.dart';

void main() {
  testWidgets('App renders splash screen', (WidgetTester tester) async {
    await tester.pumpWidget(const CreatorHubApp());
    expect(find.text('CreatorHub'), findsOneWidget);
  });
}
