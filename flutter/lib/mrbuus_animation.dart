import 'package:flutter/widgets.dart';

import 'tokens.dart';

export 'tokens.dart';

/// Дэлгэгдэх: нээгдэх 260, хаагдах 180. Хаалттай агуулга дэлгэц уншигч, фокуст орохгүй.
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
  Widget build(BuildContext context) => ExcludeFocus(
    excluding: !widget.open,
    child: ExcludeSemantics(
      excluding: !widget.open,
      child: SizeTransition(
        sizeFactor: _size,
        alignment: Alignment.topCenter,
        child: FadeTransition(opacity: _c, child: widget.child),
      ),
    ),
  );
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
