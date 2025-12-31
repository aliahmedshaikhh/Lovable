import { ReactNode } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Monitor, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface DesktopOnlyGuardProps {
  children: ReactNode;
  featureName?: string;
}

export default function DesktopOnlyGuard({ children, featureName = 'This feature' }: DesktopOnlyGuardProps) {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Monitor className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold mb-3">Desktop Only</h1>
          <p className="text-muted-foreground mb-6">
            {featureName} is only available on desktop devices. Please access this page from a computer for the best experience.
          </p>
          <Button onClick={() => navigate('/')} variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
