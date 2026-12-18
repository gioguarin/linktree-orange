import LinkHub from '@/components/LinkHub';
import ComingSoon from '@/components/ComingSoon';

export default function Home() {
  if (process.env.NEXT_PUBLIC_SITE_MODE === 'coming-soon') {
    return <ComingSoon />;
  }
  return <LinkHub />;
}
