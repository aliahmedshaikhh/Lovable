import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Stethoscope, Heart, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

const DESIGNATIONS = [
  'General Practitioner',
  'Cardiologist',
  'Dermatologist',
  'Neurologist',
  'Orthopedic Surgeon',
  'Pediatrician',
  'Psychiatrist',
  'Radiologist',
  'Oncologist',
  'Nurse Practitioner',
  'Physician Assistant',
  'Other',
];

export default function PhysicianAuth() {
  const [isLogin, setIsLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    designation: '',
    licenseNumber: '',
    jurisdiction: '',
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
      if (!form.fullName.trim()) {
        newErrors.fullName = 'Full name is required';
      }
      if (!form.designation) {
        newErrors.designation = 'Medical designation is required';
      }
      if (!form.licenseNumber.trim()) {
        newErrors.licenseNumber = 'License number is required';
      }
      if (!form.jurisdiction.trim()) {
        newErrors.jurisdiction = 'Jurisdiction is required';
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

        // Check if user is a physician
        const { data: physicianProfile } = await supabase
          .from('physician_profiles')
          .select('verification_status')
          .eq('user_id', authData.user.id)
          .maybeSingle();

        if (!physicianProfile) {
          await supabase.auth.signOut();
          throw new Error('No physician account found. Please register first.');
        }

        if (physicianProfile.verification_status === 'pending') {
          toast.info('Your registration is pending approval');
          navigate('/physician/pending');
        } else if (physicianProfile.verification_status === 'suspended') {
          toast.error('Your account has been suspended');
          await supabase.auth.signOut();
        } else {
          toast.success('Welcome back!');
          navigate('/physician/dashboard');
        }
      } else {
        // Registration flow
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            emailRedirectTo: `${window.location.origin}/physician/dashboard`,
            data: {
              is_physician: true,
              full_name: form.fullName,
            },
          },
        });

        if (authError) throw authError;

        if (!authData.user) throw new Error('Registration failed');

        // Create physician profile
        const { error: profileError } = await supabase.from('physician_profiles').insert({
          user_id: authData.user.id,
          full_name: form.fullName,
          email: form.email,
          phone: form.phone || null,
          designation: form.designation,
          license_number: form.licenseNumber,
          jurisdiction: form.jurisdiction,
        });

        if (profileError) throw profileError;

        toast.success('Registration submitted! Awaiting admin approval.');
        navigate('/physician/pending');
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
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoLTR2LTJoNHYtNGgydjRoNHYyaC00djR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
        <div className="relative z-10 text-center text-white">
          <div className="flex items-center justify-center gap-3 mb-8">
            <Stethoscope className="w-16 h-16" />
            <h1 className="text-5xl font-display font-bold">Hospi</h1>
          </div>
          <p className="text-xl text-white/90 max-w-md mx-auto leading-relaxed mb-4">
            Physician Portal
          </p>
          <p className="text-white/70 max-w-md mx-auto">
            Review patient-shared medical records, view AI summaries, and leave 
            professional comments securely.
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
            <Stethoscope className="w-10 h-10 text-emerald-600" />
            <h1 className="text-3xl font-display font-bold text-emerald-600">Hospi</h1>
          </div>

          <Card className="hospi-card border-0 shadow-xl">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl font-display font-bold text-center">
                {isLogin ? 'Physician Login' : 'Physician Registration'}
              </CardTitle>
              <CardDescription className="text-center">
                {isLogin
                  ? 'Sign in to view shared patient records'
                  : 'Register to access patient-shared medical records'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        placeholder="Dr. Jane Smith"
                        value={form.fullName}
                        onChange={(e) =>
                          setForm({ ...form, fullName: e.target.value })
                        }
                        disabled={isLoading}
                      />
                      {errors.fullName && (
                        <p className="text-sm text-destructive">{errors.fullName}</p>
                      )}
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

                    <div className="space-y-2">
                      <Label htmlFor="designation">Medical Designation *</Label>
                      <Select
                        value={form.designation}
                        onValueChange={(value) => setForm({ ...form, designation: value })}
                        disabled={isLoading}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select designation" />
                        </SelectTrigger>
                        <SelectContent>
                          {DESIGNATIONS.map((d) => (
                            <SelectItem key={d} value={d}>
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.designation && (
                        <p className="text-sm text-destructive">{errors.designation}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="licenseNumber">License Number *</Label>
                        <Input
                          id="licenseNumber"
                          placeholder="MD-12345"
                          value={form.licenseNumber}
                          onChange={(e) =>
                            setForm({ ...form, licenseNumber: e.target.value })
                          }
                          disabled={isLoading}
                        />
                        {errors.licenseNumber && (
                          <p className="text-sm text-destructive">{errors.licenseNumber}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="jurisdiction">Jurisdiction *</Label>
                        <Input
                          id="jurisdiction"
                          placeholder="California, USA"
                          value={form.jurisdiction}
                          onChange={(e) =>
                            setForm({ ...form, jurisdiction: e.target.value })
                          }
                          disabled={isLoading}
                        />
                        {errors.jurisdiction && (
                          <p className="text-sm text-destructive">{errors.jurisdiction}</p>
                        )}
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="doctor@clinic.com"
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
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-6"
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
                  className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors"
                >
                  {isLogin ? "Don't have an account? " : 'Already registered? '}
                  <span className="font-semibold text-emerald-600">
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
