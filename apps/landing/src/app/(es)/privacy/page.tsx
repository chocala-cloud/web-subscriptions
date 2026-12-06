import { PrivacyPage } from '@/components/privacy-page';
import { getDictionary } from '@/i18n/dictionaries';
import { pageMetadata } from '@/lib/seo';

const { title, description } = getDictionary('es').privacy;

export const metadata = pageMetadata('es', { path: '/privacy', title, description });

export default function Page() {
  return <PrivacyPage locale="es" />;
}
