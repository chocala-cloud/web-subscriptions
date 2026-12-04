import { HomePage } from '@/components/home-page';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('es', { path: '/' });

export default function Page() {
  return <HomePage locale="es" />;
}
