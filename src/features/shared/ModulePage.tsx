import { ModuleFeaturePage } from '../../components/feedback/ModuleFeaturePage';
import type { ModuleKind } from '../../components/feedback/ModulePlaceholder';
import { PAGE_META } from '../../constants/routes';
import { ProtectedRoute } from '../../app/guards/ProtectedRoute';

interface ModulePageProps {
  kind: ModuleKind;
  route: keyof typeof PAGE_META;
}

export function ModulePage({ kind, route }: ModulePageProps) {
  return (
    <ProtectedRoute>
      <ModuleFeaturePage
        kind={kind}
        title={PAGE_META[route].title}
      />
    </ProtectedRoute>
  );
}