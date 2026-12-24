import { notFound } from 'next/navigation';
import ClientApp from '../ClientApp';

interface CatchAllPageProps {
  params: Promise<{ slug: string[] }>;
}

export default async function CatchAllPage({ params }: CatchAllPageProps) {
  const { slug } = await params;
  const firstSegment = (slug[0] ?? '').toLowerCase();

  // Do not serve the SPA HTML shell for missing /.well-known/* discovery endpoints
  // (e.g., /.well-known/ard.json or /.well-known/ai-catalog.json).
  if (firstSegment === '.well-known' || firstSegment === '%2ewell-known') {
    notFound();
  }

  return <ClientApp />;
}
