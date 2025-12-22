import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Building2, Heart, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

export default function HospitalAuth() {
  const [isLogin, setIsLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    email: '',
    password: '',
    hospitalName: '',
    registrationNumber: '',
    address: '',
    city: '',
    country: '',
    phone: '',
    description: '',
  });

  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    try {
      emailSchema.parse(form.email);
    } catch (e) {
      if (e instanceof z.ZodError) {
        newErrors.email = e.errors[0].message;
      }
    }

    try {
      passwordSchema.parse(form.password);
    } catch (e) {
      if (e instanceof z.ZodError) {
        newErrors.password = e.errors[0].message;
      }
    }

    if (!isLogin) {
      if (!form.hospitalName.trim()) {
        newErrors.hospitalName = 'Hospital name is required';
      }
      if (!form.city.trim()) {
        newErrors.city = 'City is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      if (isLogin) {
        // Login flow
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });

        if (authError) throw authError;

        // Check if user is a hospital
        const { data: hospitalProfile } = await supabase
          .from('hospital_profiles')
          .select('approval_status')
          .eq('user_id', authData.user.id)
          .maybeSingle();

        if (!hospitalProfile) {
          await supabase.auth.signOut();
          throw new Error('No hospital account found. Please register first.');
        }

        if (hospitalProfile.approval_status === 'pending') {
          toast.info('Your registration is pending approval');
          navigate('/hospital/pending');
        } else if (hospitalProfile.approval_status === 'rejected') {
          toast.error('Your registration has been rejected');
          navigate('/hospital/rejected');
        } else {
          toast.success('Welcome back!');
          navigate('/hospital/dashboard');
        }
      } else {
        // Registration flow
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            emailRedirectTo: `${window.location.origin}/hospital/dashboard`,
            data: {
              is_hospital: true,
            },
          },
        });

        if (authError) throw authError;

        if (!authData.user) throw new Error('Registration failed');

        // Create hospital profile
        const { error: profileError } = await supabase.from('hospital_profiles').insert({
          user_id: authData.user.id,
          hospital_name: form.hospitalName,
          registration_number: form.registrationNumber || null,
          address: form.address || null,
          city: form.city,
          country: form.country || null,
          phone: form.phone || null,
          email: form.email,
          description: form.description || null,
        });

        if (profileError) throw profileError;

        toast.success('Registration submitted! Awaiting admin approval.');
        navigate('/hospital/pending');
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      if (error.message.includes('User already registered')) {
        toast.error('An account with this email already exists');
      } else {
        toast.error(error.message || 'Authentication failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-primary to-secondary items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoLTR2LTJoNHYtNGgydjRoNHYyaC00djR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
        <div className="relative z-10 text-center text-white">
          <div className="flex items-center justify-center gap-3 mb-8">
            <Building2 className="w-16 h-16" />
            <h1 className="text-5xl font-display font-bold">Hospi</h1>
          </div>
          <p className="text-xl text-white/90 max-w-md mx-auto leading-relaxed mb-4">
            Healthcare Provider Portal
          </p>
          <p className="text-white/70 max-w-md mx-auto">
            Access patient records securely with consent-based data sharing and
            blockchain-verified audit trails.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-lg">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <Building2 className="w-10 h-10 text-primary" />
            <h1 className="text-3xl font-display font-bold hospi-gradient-text">Hospi</h1>
          </div>

          <Card className="hospi-card border-0 shadow-xl">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl font-display font-bold text-center">
                {isLogin ? 'Hospital Login' : 'Register Your Hospital'}
              </CardTitle>
              <CardDescription className="text-center">
                {isLogin
                  ? 'Sign in to access patient data requests'
                  : 'Join Hospi to request patient records securely'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalName">Hospital Name *</Label>
                      <Input
                        id="hospitalName"
                        placeholder="City General Hospital"
                        value={form.hospitalName}
                        onChange={(e) =>
                          setForm({ ...form, hospitalName: e.target.value })
                        }
                        disabled={isLoading}
                      />
                      {errors.hospitalName && (
                        <p className="text-sm text-destructive">{errors.hospitalName}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="registrationNumber">Registration No.</Label>
                        <Input
                          id="registrationNumber"
                          placeholder="REG-12345"
                          value={form.registrationNumber}
                          onChange={(e) =>
                            setForm({ ...form, registrationNumber: e.target.value })
                          }
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+1 555-0100"
                          value={form.phone}
                          onChange={(e) =>
                            setForm({ ...form, phone: e.target.value })
                          }
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        placeholder="123 Medical Center Drive"
                        value={form.address}
                        onChange={(e) =>
                          setForm({ ...form, address: e.target.value })
                        }
                        disabled={isLoading}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          placeholder="New York"
                          value={form.city}
                          onChange={(e) =>
                            setForm({ ...form, city: e.target.value })
                          }
                          disabled={isLoading}
                        />
                        {errors.city && (
                          <p className="text-sm text-destructive">{errors.city}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <Input
                          id="country"
                          placeholder="USA"
                          value={form.country}
                          onChange={(e) =>
                            setForm({ ...form, country: e.target.value })
                          }
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Brief description of your hospital..."
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        disabled={isLoading}
                        rows={2}
                      />
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@hospital.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    disabled={isLoading}
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      disabled={isLoading}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-destructive">{errors.password}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full hospi-gradient text-white font-semibold py-6"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {isLogin ? 'Signing in...' : 'Registering...'}
                    </>
                  ) : isLogin ? (
                    'Sign In'
                  ) : (
                    'Submit Registration'
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setErrors({});
                  }}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {isLogin ? "Don't have an account? " : 'Already registered? '}
                  <span className="font-semibold text-primary">
                    {isLogin ? 'Register' : 'Sign in'}
                  </span>
                </button>
              </div>

              <div className="mt-4 text-center">
                <Link
                  to="/auth"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-1"
                >
                  <Heart className="w-4 h-4" />
                  Patient login
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}