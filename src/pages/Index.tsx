import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Heart, Shield, Activity, Lock, ArrowUpRight, Star, CheckCircle, Users, FileText } from 'lucide-react';

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-foreground flex items-center justify-center">
              <Heart className="w-4 h-4 text-background fill-background" />
            </div>
            <span className="font-semibold text-lg">Hospi</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <Link to="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </Link>
            <Link to="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              How it works
            </Link>
            <Link to="/hospital/auth" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Hospitals
            </Link>
            <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Login
            </Link>
            <Link to="/auth">
              <Button className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-6">
                Get a free demo
              </Button>
            </Link>
          </nav>
          <Link to="/auth" className="md:hidden">
            <Button className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-5" size="sm">
              Get started
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto text-center max-w-4xl">
          {/* Trust Badge */}
          <div className="flex items-center justify-center gap-2 mb-8 animate-fade-in">
            <span className="text-sm font-medium">#1 Patient-Centered Health Platform</span>
            <div className="flex items-center gap-1 text-primary">
              <Star className="w-4 h-4 fill-primary" />
              <span className="text-sm font-semibold">4.9</span>
            </div>
            <span className="text-sm text-muted-foreground">across 2,400+ reviews</span>
          </div>

          {/* Main Headline */}
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl leading-[1.1] mb-8 animate-slide-up">
            Your health records are scattered.{' '}
            <span className="italic">Use Hospi to unify them.</span>
          </h1>

          {/* Search Input */}
          <div className="hospi-pill-input max-w-xl mx-auto animate-slide-up-delayed">
            <input
              type="email"
              placeholder="Enter your email to get started"
              className="flex-1 bg-transparent border-0 outline-none text-foreground placeholder:text-muted-foreground px-2"
            />
            <Button className="hospi-gradient rounded-full px-6 gap-2 hospi-glow">
              Get my Health Report
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Hero Visual */}
          <div className="relative mt-16 animate-slide-up-delayed-2">
            {/* Phone Mockup */}
            <div className="relative mx-auto w-[280px] md:w-[320px]">
              <div className="bg-foreground rounded-[3rem] p-3 shadow-2xl">
                <div className="bg-card rounded-[2.5rem] overflow-hidden">
                  {/* Status Bar */}
                  <div className="bg-foreground text-background px-6 py-3 flex items-center justify-between text-xs">
                    <span>9:41</span>
                    <div className="w-20 h-6 bg-background/20 rounded-full" />
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-2 bg-background rounded-sm" />
                    </div>
                  </div>
                  
                  {/* App Content */}
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                        <Heart className="w-5 h-5 text-primary" />
                      </div>
                      <span className="font-semibold">Your Health Score</span>
                    </div>
                    
                    {/* Score Circle */}
                    <div className="flex justify-center py-6">
                      <div className="relative w-36 h-36">
                        <svg className="w-full h-full -rotate-90">
                          <circle
                            cx="72"
                            cy="72"
                            r="64"
                            fill="none"
                            stroke="hsl(var(--muted))"
                            strokeWidth="12"
                          />
                          <circle
                            cx="72"
                            cy="72"
                            r="64"
                            fill="none"
                            stroke="hsl(var(--primary))"
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeDasharray={`${85 * 4.02} ${100 * 4.02}`}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-4xl font-bold">85</span>
                          <span className="text-xs text-muted-foreground">/ 100</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Health status</p>
                      <p className="text-success font-semibold">Excellent</p>
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Records synced</span>
                        <span className="font-medium">24/24</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: '100%' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badges */}
            <div className="hospi-badge absolute left-4 md:left-20 top-1/4 animate-float">
              <div className="hospi-coral-dot" />
              <span className="text-sm">Blockchain verified</span>
            </div>
            
            <div className="hospi-badge absolute right-4 md:right-16 top-1/3 animate-float" style={{ animationDelay: '1s' }}>
              <div className="hospi-coral-dot" />
              <span className="text-sm">AI-powered insights</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 px-6 border-t border-b">
        <div className="container mx-auto">
          <p className="text-center text-sm text-muted-foreground mb-8">Trusted by leading healthcare providers</p>
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-60">
            {['Mayo Clinic', 'Cleveland Clinic', 'Johns Hopkins', 'Mass General', 'UCLA Health'].map((name) => (
              <span key={name} className="text-lg font-display">{name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="container mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="hospi-section-label justify-center mb-4">
              <span className="hospi-coral-dot" />
              Why Hospi
            </p>
            <h2 className="font-display text-4xl md:text-5xl mb-6">
              Everything you need to manage your health data
            </h2>
            <p className="text-muted-foreground text-lg">
              Take control of your medical records with enterprise-grade security and AI-powered insights.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="hospi-card p-8">
              <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center mb-6">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display text-2xl mb-3">Blockchain Security</h3>
              <p className="text-muted-foreground leading-relaxed">
                Every access is logged immutably for complete transparency. Your data is protected with military-grade encryption.
              </p>
              <div className="flex items-center gap-2 mt-6 text-sm">
                <CheckCircle className="w-4 h-4 text-success" />
                <span>HIPAA Compliant</span>
              </div>
            </div>

            <div className="hospi-card p-8">
              <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center mb-6">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display text-2xl mb-3">AI Health Insights</h3>
              <p className="text-muted-foreground leading-relaxed">
                Get intelligent summaries and actionable insights from your medical records using advanced AI.
              </p>
              <div className="flex items-center gap-2 mt-6 text-sm">
                <CheckCircle className="w-4 h-4 text-success" />
                <span>Real-time Analysis</span>
              </div>
            </div>

            <div className="hospi-card p-8">
              <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center mb-6">
                <Lock className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display text-2xl mb-3">You're in Control</h3>
              <p className="text-muted-foreground leading-relaxed">
                Grant and revoke access to healthcare providers anytime. You decide who sees what and for how long.
              </p>
              <div className="flex items-center gap-2 mt-6 text-sm">
                <CheckCircle className="w-4 h-4 text-success" />
                <span>Granular Permissions</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 px-6 bg-muted/50">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-3 gap-12 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Users className="w-6 h-6 text-primary" />
                <span className="text-5xl font-display">50K+</span>
              </div>
              <p className="text-muted-foreground">Active patients</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <FileText className="w-6 h-6 text-primary" />
                <span className="text-5xl font-display">2M+</span>
              </div>
              <p className="text-muted-foreground">Records secured</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Shield className="w-6 h-6 text-primary" />
                <span className="text-5xl font-display">99.9%</span>
              </div>
              <p className="text-muted-foreground">Uptime guarantee</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="container mx-auto max-w-3xl text-center">
          <h2 className="font-display text-4xl md:text-5xl mb-6">
            Ready to take control of your health data?
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Join thousands of patients who trust Hospi with their medical records.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/auth">
              <Button size="lg" className="hospi-gradient rounded-full px-8 hospi-glow">
                Create Free Account
                <ArrowUpRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/hospital/auth">
              <Button size="lg" variant="outline" className="rounded-full px-8">
                Hospital Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-foreground flex items-center justify-center">
              <Heart className="w-4 h-4 text-background fill-background" />
            </div>
            <span className="font-semibold">Hospi</span>
          </div>
          <div className="flex items-center gap-8 text-sm text-muted-foreground">
            <Link to="/auth" className="hover:text-foreground transition-colors">Patient Portal</Link>
            <Link to="/hospital/auth" className="hover:text-foreground transition-colors">Hospital Portal</Link>
            <Link to="/admin/dashboard" className="hover:text-foreground transition-colors">Admin</Link>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Hospi. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
