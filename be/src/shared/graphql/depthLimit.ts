import { GraphQLError, Kind, type ASTVisitor, type SelectionSetNode, type ValidationContext } from 'graphql';

export function depthLimit(maximum: number) {
  return (context: ValidationContext): ASTVisitor => {
    const measure = (selectionSet: SelectionSetNode, seen: Set<string>): number => {
      let deepest = 0;
      for (const selection of selectionSet.selections) {
        if (selection.kind === Kind.FIELD) {
          if (selection.name.value.startsWith('__')) continue;
          const below = selection.selectionSet ? measure(selection.selectionSet, seen) : 0;
          deepest = Math.max(deepest, below + 1);
        } else if (selection.kind === Kind.INLINE_FRAGMENT) {
          deepest = Math.max(deepest, measure(selection.selectionSet, seen));
        } else {
          const name = selection.name.value;
          const fragment = context.getFragment(name);
          if (!fragment || seen.has(name)) continue;
          deepest = Math.max(deepest, measure(fragment.selectionSet, new Set(seen).add(name)));
        }
      }
      return deepest;
    };

    return {
      OperationDefinition(node) {
        if (measure(node.selectionSet, new Set()) > maximum) {
          context.reportError(new GraphQLError(`Query is deeper than ${maximum} levels.`, { nodes: node }));
        }
      },
    };
  };
}
