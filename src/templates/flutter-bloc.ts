import { snakeToPascal } from "../utils/feature-name.js";

export function flutterBlocFiles(slug: string): Record<string, string> {
  const pascal = snakeToPascal(slug);
  const prefix = `${slug}_`;

  const event = `sealed class ${pascal}Event {}

final class ${pascal}Started extends ${pascal}Event {}
`;

  const state = `sealed class ${pascal}State {}

final class ${pascal}Initial extends ${pascal}State {}
`;

  const bloc = `import 'package:flutter_bloc/flutter_bloc.dart';

import '${prefix}event.dart';
import '${prefix}state.dart';

class ${pascal}Bloc extends Bloc<${pascal}Event, ${pascal}State> {
  ${pascal}Bloc() : super(${pascal}Initial()) {
    on<${pascal}Started>((event, emit) {});
  }
}
`;

  return {
    [`${prefix}event.dart`]: event,
    [`${prefix}state.dart`]: state,
    [`${prefix}bloc.dart`]: bloc,
  };
}
