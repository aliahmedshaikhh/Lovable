import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Building2, Save, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface HospitalProfile {
  hospital_name: string;
  registration_number: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  description: string;
}

// Default dummy data for the hospital profile
const defaultProfile: HospitalProfile = {
  hospital_name: 'Test General Hospital',
  registration_number: 'TEST-HOSP-001',
  address: '123 Medical Center Drive',
  city: 'New York',
  country: 'United States',
  phone: '+1-555-0200',
  email: 'contact@testgeneral.hospital',
  website: 'https://www.testgeneralhospital.com',
  description: 'A leading healthcare facility providing comprehensive medical services including cardiology, neurology, orthopedics, and emergency care. Our state-of-the-art facilities and dedicated staff ensure the highest quality patient care.',
};

export default function HospitalSettings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<HospitalProfile>(defaultProfile);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('hospital_profiles')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile({
          hospital_name: data.hospital_name || defaultProfile.hospital_name,
          registration_number: data.registration_number || defaultProfile.registration_number,
          address: data.address || defaultProfile.address,
          city: data.city || defaultProfile.city,
          country: data.country || defaultProfile.country,
          phone: data.phone || defaultProfile.phone,
          email: data.email || defaultProfile.email,
          website: data.website || defaultProfile.website,
          description: data.description || defaultProfile.description,
        });
      }
      // If no data, keep the default profile
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Keep default profile on error
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const { error } = await supabase
        .from('hospital_profiles')
        .update({
          hospital_name: profile.hospital_name,
          registration_number: profile.registration_number || null,
          address: profile.address || null,
          city: profile.city || null,
          country: profile.country || null,
          phone: profile.phone || null,
          website: profile.website || null,
          description: profile.description || null,
        })
        .eq('user_id', user!.id);

      if (error) throw error;

      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast.error(error.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <HospitalLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-[500px]" />
        </div>
      </HospitalLayout>
    );
  }

  return (
    <HospitalLayout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your hospital profile information
          </p>
        </div>

        {/* Profile Card */}
        <Card className="hospi-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle>Hospital Profile</CardTitle>
                <CardDescription>Update your hospital information</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hospitalName">Hospital Name</Label>
              <Input
                id="hospitalName"
                value={profile.hospital_name}
                onChange={(e) =>
                  setProfile({ ...profile, hospital_name: e.target.value })
                }
                placeholder="City General Hospital"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="registrationNumber">Registration Number</Label>
                <Input
                  id="registrationNumber"
                  value={profile.registration_number}
                  onChange={(e) =>
                    setProfile({ ...profile, registration_number: e.target.value })
                  }
                  placeholder="REG-12345"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="+1 555-0100"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                placeholder="123 Medical Center Drive"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  placeholder="New York"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={profile.country}
                  onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                  placeholder="USA"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                placeholder="https://www.hospital.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={profile.description}
                onChange={(e) =>
                  setProfile({ ...profile, description: e.target.value })
                }
                placeholder="Brief description of your hospital..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Save button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} className="hospi-gradient" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </HospitalLayout>
  );
}