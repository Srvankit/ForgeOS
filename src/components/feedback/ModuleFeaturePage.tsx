import { PageHeader } from '../layout/PageHeader';
import { MODULE_PAGE_DESCRIPTION } from '../../constants/routes';
import { ModulePlaceholder, type ModuleKind } from './ModulePlaceholder';

export function ModuleFeaturePage({ kind, title }: { kind: ModuleKind; title: string }) {
  return (
    <>
      <PageHeader title={title} description={MODULE_PAGE_DESCRIPTION} />
      <ModulePlaceholder kind={kind} />
    </>
  );
}
