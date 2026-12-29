// tokens.json-оос гарсан. Гараар засахгүй: npm run build
import 'package:flutter/widgets.dart';

abstract final class Motion {
  static const micro = Duration(milliseconds: 120);
  static const base = Duration(milliseconds: 180);
  static const enter = Duration(milliseconds: 260);
  static const ease = Cubic(0.2, 0, 0, 1);

  /// Хөдөлгөөн багасгах тохиргоотой үед 0.
  static Duration of(BuildContext context, Duration d) =>
      (MediaQuery.maybeDisableAnimationsOf(context) ?? false) ? Duration.zero : d;
}
