import { PrivacyPage } from '@/components/privacy-page';
import { getDictionary } from '@/i18n/dictionaries';
import { pageMetadata } from '@/lib/seo';

const { title, description } = getDictionary('en').privacy;

export const metadata = pageMetadata('en', { path: '/privacy', title, description });

export default function Page() {
  return <PrivacyPage locale="en" />;
}
