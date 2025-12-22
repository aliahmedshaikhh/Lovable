import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Heart, Shield, Activity, Lock, ArrowRight } from 'lucide-react';

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-8 h-8 text-primary" />
            <span className="font-display font-bold text-xl hospi-gradient-text">Hospi</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/admin/dashboard">
              <Button variant="ghost" size="sm">
                <Shield className="w-4 h-4 mr-1" />
                Admin
              </Button>
            </Link>
            <Link to="/hospital/auth">
              <Button variant="ghost">Hospital Portal</Button>
            </Link>
            <Link to="/auth">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/auth">
              <Button className="hospi-gradient">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 animate-fade-in">
            Your Health Data,{' '}
            <span className="hospi-gradient-text">Secured & Accessible</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-slide-up">
            Take control of your medical records with blockchain-verified security
            and AI-powered health insights.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Link to="/auth">
              <Button size="lg" className="hospi-gradient text-lg px-8">
                Create Free Account
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-muted/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-display font-bold text-center mb-12">
            Why Choose Hospi?
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="hospi-card p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">
                Blockchain Security
              </h3>
              <p className="text-muted-foreground">
                Every access is logged immutably for complete transparency and audit trails.
              </p>
            </div>
            <div className="hospi-card p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                <Activity className="w-7 h-7 text-secondary" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">
                AI Health Insights
              </h3>
              <p className="text-muted-foreground">
                Get intelligent summaries and insights from your medical records.
              </p>
            </div>
            <div className="hospi-card p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Lock className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">
                You're In Control
              </h3>
              <p className="text-muted-foreground">
                Grant and revoke access to healthcare providers anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            <span className="font-display font-semibold">Hospi</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Hospi. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}