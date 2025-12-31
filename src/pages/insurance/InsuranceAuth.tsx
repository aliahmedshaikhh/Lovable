import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Building2, Loader2, Shield, Lock, Users } from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

export default function InsuranceAuth() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  // Login form
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  // Signup form - Organization + User
  const [signupForm, setSignupForm] = useState({
    // Organization
    organizationName: '',
    registrationNumber: '',
    country: '',
    jurisdiction: '',
    orgEmail: '',
    orgPhone: '',
    // User
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'claims_officer' as 'claims_officer' | 'medical_reviewer' | 'finance' | 'admin',
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginForm.email,
        password: loginForm.password,
      });

      if (error) throw error;

      // Check if user is an insurance user
      const { data: insuranceUser } = await supabase
        .from('insurance_users')
        .select('*, insurance_organizations(*)')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (!insuranceUser) {
        await supabase.auth.signOut();
        throw new Error('This account is not registered as an insurance user.');
      }

      if (insuranceUser.verification_status === 'pending') {
        navigate('/insurance/pending');
      } else if (insuranceUser.verification_status === 'suspended') {
        await supabase.auth.signOut();
        throw new Error('Your account has been suspended. Please contact support.');
      } else {
        navigate('/insurance/dashboard');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (signupForm.password !== signupForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (signupForm.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);

    try {
      // 1. Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: signupForm.email,
        password: signupForm.password,
        options: {
          data: {
            full_name: signupForm.fullName,
          },
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user');

      // 2. Create organization
      const { data: orgData, error: orgError } = await supabase
        .from('insurance_organizations')
        .insert({
          organization_name: signupForm.organizationName,
          registration_number: signupForm.registrationNumber,
          country: signupForm.country,
          jurisdiction: signupForm.jurisdiction || null,
          email: signupForm.orgEmail,
          phone: signupForm.orgPhone || null,
        })
        .select()
        .single();

      if (orgError) throw orgError;

      // 3. Create insurance user profile
      const { error: userError } = await supabase.from('insurance_users').insert({
        user_id: authData.user.id,
        organization_id: orgData.id,
        full_name: signupForm.fullName,
        email: signupForm.email,
        insurance_role: signupForm.role,
      });

      if (userError) throw userError;

      toast.success('Account created! Awaiting verification.');
      navigate('/insurance/pending');
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.message || 'Failed to create account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DesktopOnlyGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex">
        {/* Left side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12">
          <div className="max-w-lg text-white">
            <div className="flex items-center gap-3 mb-8">
              <Building2 className="w-12 h-12 text-primary" />
              <span className="font-display font-bold text-3xl">Insurance Portal</span>
            </div>
            <h1 className="text-4xl font-display font-bold mb-6">
              Enterprise Claims Management
            </h1>
            <p className="text-lg text-slate-300 mb-8">
              Securely access patient-consented medical data, manage claims efficiently,
              and maintain full regulatory compliance.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-primary" />
                <span>HIPAA & GDPR compliant</span>
              </div>
              <div className="flex items-center gap-3">
                <Lock className="w-6 h-6 text-primary" />
                <span>Patient consent enforced</span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6 text-primary" />
                <span>Multi-user organization support</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Auth forms */}
        <div className="flex-1 flex items-center justify-center p-6">
          <Card className="w-full max-w-lg">
            <CardHeader className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4 lg:hidden">
                <Building2 className="w-8 h-8 text-primary" />
                <span className="font-display font-bold text-xl">Insurance Portal</span>
              </div>
              <CardTitle className="text-2xl font-display">
                {isSignUp ? 'Register Organization' : 'Welcome Back'}
              </CardTitle>
              <CardDescription>
                {isSignUp
                  ? 'Create your insurance organization account'
                  : 'Sign in to access the claims portal'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={isSignUp ? 'signup' : 'login'} onValueChange={(v) => setIsSignUp(v === 'signup')}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login">Sign In</TabsTrigger>
                  <TabsTrigger value="signup">Register</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="you@insurance.com"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Password</Label>
                      <Input
                        id="login-password"
                        type="password"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Signing in...
                        </>
                      ) : (
                        'Sign In'
                      )}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={handleSignup} className="space-y-4">
                    {/* Organization Details */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                        Organization Details
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 col-span-2">
                          <Label>Organization Name *</Label>
                          <Input
                            placeholder="SafeGuard Insurance Co."
                            value={signupForm.organizationName}
                            onChange={(e) => setSignupForm({ ...signupForm, organizationName: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Registration Number *</Label>
                          <Input
                            placeholder="REG-12345"
                            value={signupForm.registrationNumber}
                            onChange={(e) => setSignupForm({ ...signupForm, registrationNumber: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Country *</Label>
                          <Input
                            placeholder="United States"
                            value={signupForm.country}
                            onChange={(e) => setSignupForm({ ...signupForm, country: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Organization Email *</Label>
                          <Input
                            type="email"
                            placeholder="claims@insurance.com"
                            value={signupForm.orgEmail}
                            onChange={(e) => setSignupForm({ ...signupForm, orgEmail: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input
                            placeholder="+1 555-0100"
                            value={signupForm.orgPhone}
                            onChange={(e) => setSignupForm({ ...signupForm, orgPhone: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    {/* User Details */}
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                        Your Account
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 col-span-2">
                          <Label>Full Name *</Label>
                          <Input
                            placeholder="John Smith"
                            value={signupForm.fullName}
                            onChange={(e) => setSignupForm({ ...signupForm, fullName: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Email *</Label>
                          <Input
                            type="email"
                            placeholder="john@insurance.com"
                            value={signupForm.email}
                            onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Role *</Label>
                          <Select
                            value={signupForm.role}
                            onValueChange={(v: any) => setSignupForm({ ...signupForm, role: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="claims_officer">Claims Officer</SelectItem>
                              <SelectItem value="medical_reviewer">Medical Reviewer</SelectItem>
                              <SelectItem value="finance">Finance</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Password *</Label>
                          <Input
                            type="password"
                            placeholder="••••••••"
                            value={signupForm.password}
                            onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Confirm Password *</Label>
                          <Input
                            type="password"
                            placeholder="••••••••"
                            value={signupForm.confirmPassword}
                            onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creating account...
                        </>
                      ) : (
                        'Register Organization'
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </DesktopOnlyGuard>
  );
}