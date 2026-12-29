import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import 'tokens.dart';

export 'tokens.dart';

/// Дэлгэгдэх: нээгдэх 260, хаагдах 180. Хаалттай үед [child] огт үүсэхгүй (`if (open) child`-тай адил).
class MotionExpand extends StatefulWidget {
  const MotionExpand({super.key, required this.open, required this.child});

  final bool open;
  final Widget child;

  @override
  State<MotionExpand> createState() => _MotionExpandState();
}

class _MotionExpandState extends State<MotionExpand> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, value: widget.open ? 1 : 0);
  late final _size = CurvedAnimation(parent: _c, curve: Motion.ease, reverseCurve: Motion.ease.flipped);

  @override
  void didUpdateWidget(MotionExpand old) {
    super.didUpdateWidget(old);
    if (old.open == widget.open) return;
    _c.duration = Motion.of(context, Motion.enter);
    _c.reverseDuration = Motion.of(context, Motion.base);
    widget.open ? _c.forward() : _c.reverse();
  }

  @override
  void dispose() {
    _size.dispose();
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: _c,
    child: widget.child,
    builder: (context, child) => _c.isDismissed
        ? const SizedBox.shrink()
        : IgnorePointer(
            ignoring: !widget.open,
            child: ExcludeFocus(
              excluding: !widget.open,
              child: ExcludeSemantics(
                excluding: !widget.open,
                child: _Reveal(
                  factor: _size.value,
                  child: FadeTransition(opacity: _c, child: child),
                ),
              ),
            ),
          ),
  );
}

/// Хүүхдийн өндрийн [factor] хэсгийг эзэлнэ. `Align`, `SizeTransition`-оос ялгаа: эцгийн өгсөн өргөнийг
/// сулруулахгүй, бүрэн нээлттэй үед таслахгүй (сүүдэр, фокусын хүрээ хэвээр).
class _Reveal extends SingleChildRenderObjectWidget {
  const _Reveal({required this.factor, super.child});

  final double factor;

  @override
  RenderObject createRenderObject(BuildContext context) => _RenderReveal(factor);

  @override
  void updateRenderObject(BuildContext context, _RenderReveal renderObject) => renderObject.factor = factor;
}

class _RenderReveal extends RenderProxyBox {
  _RenderReveal(this._factor);

  double _factor;
  set factor(double value) {
    if (value == _factor) return;
    _factor = value;
    markNeedsLayout();
  }

  Size _sized(BoxConstraints constraints, Size child) =>
      constraints.constrain(Size(child.width, child.height * _factor));

  @override
  Size computeDryLayout(BoxConstraints constraints) =>
      _sized(constraints, child!.getDryLayout(constraints.copyWith(minHeight: 0)));

  @override
  void performLayout() {
    child!.layout(constraints.copyWith(minHeight: 0), parentUsesSize: true);
    size = _sized(constraints, child!.size);
  }

  @override
  void paint(PaintingContext context, Offset offset) {
    if (_factor >= 1) {
      layer = null;
      super.paint(context, offset);
    } else {
      layer = context.pushClipRect(
        needsCompositing,
        offset,
        Offset.zero & size,
        super.paint,
        oldLayer: layer as ClipRectLayer?,
      );
    }
  }
}

/// `AnimatedList`-ийн мөр нэмэгдэх, хасагдах. Хугацааг `insertItem`, `removeItem`-д `Motion.of`-оор өгнө.
class MotionListItem extends StatelessWidget {
  const MotionListItem({super.key, required this.animation, required this.child});

  final Animation<double> animation;
  final Widget child;

  @override
  Widget build(BuildContext context) => SizeTransition(
    sizeFactor: animation.drive(CurveTween(curve: Motion.ease)),
    child: FadeTransition(opacity: animation, child: child),
  );
}

/// Дахин ачаалахад хуучин агуулга бүдэг үлдэж, шинэ нь бүдгэрч солигдоно.
/// [child] өөрчлөгдөхөд солигдохын тулд өөр `key`-тэй байна.
class MotionReload extends StatelessWidget {
  const MotionReload({super.key, required this.loading, required this.child});

  final bool loading;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final duration = Motion.of(context, Motion.base);
    return AnimatedOpacity(
      opacity: loading ? 0.45 : 1,
      duration: duration,
      child: AnimatedSwitcher(duration: duration, child: child),
    );
  }
}
