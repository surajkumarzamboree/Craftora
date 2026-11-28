'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/authContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card } from '@/components/ui/Card';
import { toast } from 'sonner';
import { Store, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    // Step 1: Account
    name: '',
    email: '',
    password: '',
    phone: '',
    // Step 2: Shop Details
    shopName: '',
    shopDescription: '',
    // Step 3: Location
    businessAddress: '',
    city: '',
    state: '',
    postalCode: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep = (currentStep: number): boolean => {
    setError(null);
    if (currentStep === 1) {
      if (!formData.name.trim() || !formData.email.trim() || !formData.password || !formData.phone.trim()) {
        setError('Please complete all personal and contact details.');
        return false;
      }
      if (formData.password.length < 8) {
        setError('Password must contain at least 8 characters.');
        return false;
      }
    } else if (currentStep === 2) {
      if (!formData.shopName.trim()) {
        setError('Shop name is required.');
        return false;
      }
    } else if (currentStep === 3) {
      if (!formData.businessAddress.trim() || !formData.city.trim() || !formData.state.trim() || !formData.postalCode.trim()) {
        setError('Please provide full workshop address details.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => s + 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    setIsLoading(true);
    setError(null);

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.password,
        phone: formData.phone,
        shopName: formData.shopName,
        shopDescription: formData.shopDescription || 'Handcrafted authentic products by independent artisan.',
        businessAddress: formData.businessAddress,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
      });

      toast.success('Registration submitted! Welcome to Craftora.');
      router.push('/verification');
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || 'Registration failed. Please check your data.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-warm-ivory flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <div className="mx-auto h-12 w-12 rounded-xl bg-brand-primary flex items-center justify-center text-white shadow-md">
          <Store className="h-6 w-6 text-brand-surface" />
        </div>
        <h2 className="mt-4 text-3xl font-serif font-bold tracking-tight text-brand-text-primary">
          Artisan Partner Registration
        </h2>
        <p className="mt-2 text-sm text-brand-text-secondary">
          Join Craftora to showcase and sell your handmade crafts to conscious buyers.
        </p>

        {/* Multi-step progress indicator */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                  step === s
                    ? 'bg-brand-primary text-white ring-2 ring-brand-primary ring-offset-2'
                    : step > s
                    ? 'bg-state-success text-white'
                    : 'bg-brand-surface-muted text-brand-text-muted border border-brand-border'
                }`}
              >
                {step > s ? <CheckCircle2 className="h-4 w-4" /> : s}
              </div>
              {s < 3 && <div className={`w-12 h-0.5 ${step > s ? 'bg-state-success' : 'bg-brand-border'}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <Card className="p-8 shadow-sm border-brand-border">
          {error && (
            <div className="mb-5 rounded border border-state-error/30 bg-state-error-soft p-3 text-xs text-state-error">
              {error}
            </div>
          )}

          <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-brand-text-primary pb-2 border-b border-brand-border">
                  Step 1: Artisan Account Credentials
                </h3>
                <Input
                  label="Full Name / Master Artisan"
                  required
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g. Ananya Sen"
                />
                <Input
                  label="Email Address"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="ananya@claycrafts.in"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Mobile Phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                  <Input
                    label="Password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    placeholder="Min 8 characters"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-brand-text-primary pb-2 border-b border-brand-border">
                  Step 2: Shop & Brand Identity
                </h3>
                <Input
                  label="Shop / Brand Name"
                  required
                  value={formData.shopName}
                  onChange={(e) => handleChange('shopName', e.target.value)}
                  placeholder="e.g. Terracotta Soul Crafts"
                  helperText="Your shop name will generate your public store URL: /shops/terracotta-soul-crafts"
                />
                <Textarea
                  label="Shop Story & Craft Description"
                  rows={4}
                  value={formData.shopDescription}
                  onChange={(e) => handleChange('shopDescription', e.target.value)}
                  placeholder="Share the story behind your handmade creations, materials, and artisan heritage..."
                  helperText="Helps our moderation team verify your authentic handmade process."
                />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-brand-text-primary pb-2 border-b border-brand-border">
                  Step 3: Workshop Address & Shipping Origin
                </h3>
                <Input
                  label="Workshop / Business Address"
                  required
                  value={formData.businessAddress}
                  onChange={(e) => handleChange('businessAddress', e.target.value)}
                  placeholder="Street, Landmark, Studio number"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label="City"
                    required
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    placeholder="e.g. Jaipur"
                  />
                  <Input
                    label="State"
                    required
                    value={formData.state}
                    onChange={(e) => handleChange('state', e.target.value)}
                    placeholder="e.g. Rajasthan"
                  />
                  <Input
                    label="Postal Code (PIN)"
                    required
                    value={formData.postalCode}
                    onChange={(e) => handleChange('postalCode', e.target.value)}
                    placeholder="e.g. 302001"
                  />
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between pt-4 border-t border-brand-border">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => s - 1)}
                  disabled={isLoading}
                >
                  <ArrowLeft className="h-4 w-4 mr-1" /> Back
                </Button>
              ) : (
                <Link href="/login" className="text-xs text-brand-text-secondary hover:underline">
                  Already registered? Sign in
                </Link>
              )}

              {step < 3 ? (
                <Button type="button" variant="primary" onClick={handleNext}>
                  Continue <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button type="submit" variant="primary" isLoading={isLoading}>
                  Submit Application
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
