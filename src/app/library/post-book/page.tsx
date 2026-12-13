import type { Metadata } from 'next';
import ClientApp from '../../ClientApp';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function LibraryPostBookRoutePage() {
  return <ClientApp />;
}
