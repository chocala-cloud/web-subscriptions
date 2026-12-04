import { HomePage } from '@/components/home-page';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('en', { path: '/' });

export default function Page() {
  return <HomePage locale="en" />;
}
