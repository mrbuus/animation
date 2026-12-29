import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mrbuus_animation/mrbuus_animation.dart';

void main() {
  Widget app(Widget child, {bool reduced = false}) => MediaQuery(
    data: MediaQueryData(disableAnimations: reduced),
    child: Directionality(
      textDirection: TextDirection.ltr,
      child: Align(child: child),
    ),
  );
  Widget expand(bool open, {bool reduced = false}) => app(
    MotionExpand(open: open, child: const SizedBox(width: 100, height: 100)),
    reduced: reduced,
  );
  double height(WidgetTester t) => t.getSize(find.byType(MotionExpand)).height;

  testWidgets('дэлгэгдэх завсрын өндөртэй, 260 ms-д дуусна', (t) async {
    await t.pumpWidget(expand(false));
    expect(height(t), 0);
    await t.pumpWidget(expand(true));
    await t.pump(const Duration(milliseconds: 60));
    expect(height(t), inExclusiveRange(0, 100));
    await t.pump(const Duration(milliseconds: 201));
    expect(height(t), 100);
    await t.pumpWidget(expand(false));
    await t.pumpAndSettle();
    expect(height(t), 0);
  });

  testWidgets('эцгийн өгсөн өргөн хэвээр, хаалттай үед агуулга үүсэхгүй', (t) async {
    Widget tight(bool open) => app(
      SizedBox(
        width: 300,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            MotionExpand(
              open: open,
              child: const SizedBox(key: ValueKey('x'), height: 50),
            ),
          ],
        ),
      ),
    );
    await t.pumpWidget(tight(false));
    expect(find.byKey(const ValueKey('x')), findsNothing);
    await t.pumpWidget(tight(true));
    await t.pump(const Duration(milliseconds: 60));
    expect(t.getSize(find.byKey(const ValueKey('x'))), const Size(300, 50));
    await t.pumpAndSettle();
    expect(t.getSize(find.byKey(const ValueKey('x'))), const Size(300, 50));
    await t.pumpWidget(tight(false));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('x')), findsNothing);
  });

  testWidgets('хөдөлгөөн багасгахад шууд', (t) async {
    await t.pumpWidget(expand(false, reduced: true));
    await t.pumpWidget(expand(true, reduced: true));
    await t.pump();
    expect(height(t), 100);
  });

  testWidgets('дахин ачаалахад хуучин агуулга үлдэнэ', (t) async {
    Widget reload(bool loading, String text) => app(
      MotionReload(
        loading: loading,
        child: Text(text, key: ValueKey(text)),
      ),
    );
    await t.pumpWidget(reload(false, 'А'));
    await t.pumpWidget(reload(true, 'А'));
    await t.pumpAndSettle();
    expect(find.text('А'), findsOneWidget);
    await t.pumpWidget(reload(false, 'Б'));
    await t.pumpAndSettle();
    expect(find.text('А'), findsNothing);
    expect(find.text('Б'), findsOneWidget);
  });
}
