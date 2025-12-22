import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Heart, Shield, Activity, Lock, ArrowRight, ChevronRight, Plus, Minus } from 'lucide-react';
import { useState, useEffect } from 'react';

function LiveClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="font-mono text-xs tracking-wider">
      {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  );
}

interface ServiceItemProps {
  title: string;
  subtitle: string;
  description: string;
}

function ServiceItem({ title, subtitle, description }: ServiceItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-t border-muted-foreground/20 py-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left group"
      >
        <div className="flex items-center gap-4">
          <span className="text-2xl md:text-3xl font-display font-bold">{title}</span>
          <span className="text-2xl md:text-3xl font-display text-muted-foreground">{subtitle}</span>
        </div>
        <div className="w-10 h-10 rounded-full border border-muted-foreground/30 flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-all">
          {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </div>
      </button>
      {isOpen && (
        <p className="mt-4 text-muted-foreground max-w-2xl animate-fade-in">
          {description}
        </p>
      )}
    </div>
  );
}

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-7 h-7 text-primary fill-primary" />
            <span className="font-display font-bold text-xl">Hospi</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/hospital/auth" className="text-sm hover:text-primary transition-colors">
              Hospital Portal
            </Link>
            <Link to="/admin/dashboard" className="text-sm hover:text-primary transition-colors">
              Admin
            </Link>
            <Link to="/auth" className="text-sm hover:text-primary transition-colors">
              Sign In
            </Link>
            <Link to="/auth">
              <Button className="hospi-gradient rounded-full px-6">
                Get Started
              </Button>
            </Link>
          </nav>
          <Link to="/auth" className="md:hidden">
            <Button className="hospi-gradient rounded-full px-5" size="sm">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-28 pb-8 px-6 min-h-[85vh] flex flex-col justify-center">
        <div className="container mx-auto">
          <h1 className="hospi-mega-heading font-display font-bold mb-8 animate-fade-in">
            Hospi
          </h1>
          
          <div className="grid md:grid-cols-2 gap-8 items-end">
            <div className="animate-slide-up">
              <p className="text-xl md:text-2xl lg:text-3xl font-display leading-tight max-w-xl">
                Your health data, secured & accessible. We empower patients with blockchain-verified control.
              </p>
              <div className="flex items-center gap-2 mt-6 text-muted-foreground">
                <div className="hospi-lime-dot" />
                <span className="text-xs uppercase tracking-widest">Global Healthcare</span>
                <span className="mx-2">—</span>
                <LiveClock />
              </div>
            </div>
            
            <div className="flex flex-col items-start md:items-end gap-4 animate-slide-up-delayed">
              <Link to="/auth">
                <Button size="lg" className="hospi-gradient rounded-full px-8 py-6 text-lg hospi-glow">
                  Contact us
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Get started within <span className="font-semibold text-foreground">5 minutes</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services - Dark Section */}
      <section className="hospi-dark-section py-20 px-6">
        <div className="container mx-auto">
          <div className="hospi-section-label mb-12 text-muted-foreground">
            <ChevronRight className="w-4 h-4" />
            <span>services</span>
          </div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-16 max-w-4xl leading-tight">
            We love creating outstanding digital health solutions that expand your wellbeing and drive better outcomes
          </h2>
          
          <div className="space-y-0">
            <ServiceItem
              title="Blockchain"
              subtitle="Security"
              description="Every access is logged immutably on a decentralized ledger, ensuring complete transparency and tamper-proof audit trails for all your medical records."
            />
            <ServiceItem
              title="AI Health"
              subtitle="Insights"
              description="Get intelligent summaries and actionable insights from your medical records using advanced machine learning algorithms that understand your health journey."
            />
            <ServiceItem
              title="Access"
              subtitle="Control"
              description="Grant and revoke access to healthcare providers anytime with granular permissions. You decide who sees what and for how long."
            />
            <ServiceItem
              title="Data"
              subtitle="Portability"
              description="Easily transfer your complete medical history between healthcare providers. Your data follows you, not your doctor."
            />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="hospi-section-label mb-12">
            <ChevronRight className="w-4 h-4" />
            <span>why hospi</span>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="hospi-card p-8 group">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                <Shield className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-xl mb-3">
                Enterprise Security
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Bank-grade encryption with blockchain verification ensures your sensitive medical data stays protected.
              </p>
            </div>
            
            <div className="hospi-card p-8 group">
              <div className="w-14 h-14 rounded-2xl bg-lime/10 flex items-center justify-center mb-6 group-hover:bg-lime group-hover:text-secondary-foreground transition-all">
                <Activity className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-xl mb-3">
                Smart Analytics
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                AI-powered health insights that help you understand trends and take proactive steps for better health.
              </p>
            </div>
            
            <div className="hospi-card p-8 group">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                <Lock className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-xl mb-3">
                Full Control
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Manage access permissions with ease. Grant temporary or permanent access to any healthcare provider.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="hospi-card p-12 md:p-16 text-center hospi-glow">
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">
              Ready to take control?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of patients who trust Hospi with their health data.
            </p>
            <Link to="/auth">
              <Button size="lg" className="hospi-gradient rounded-full px-10 py-6 text-lg">
                Create Free Account
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="hospi-dark-section py-12 px-6">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary fill-primary" />
            <span className="font-display font-bold text-lg">Hospi</span>
          </div>
          <div className="flex items-center gap-8 text-sm text-muted-foreground">
            <Link to="/auth" className="hover:text-background transition-colors">Patient Portal</Link>
            <Link to="/hospital/auth" className="hover:text-background transition-colors">Hospital Portal</Link>
            <Link to="/admin/dashboard" className="hover:text-background transition-colors">Admin</Link>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Hospi. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
