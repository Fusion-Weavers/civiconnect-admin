'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import CivicLogo from '../../../public/Civic-Logo.png';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return; // Prevent double submit
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      document.cookie = `firebase-auth-token=true; path=/; max-age=3600; SameSite=Lax`;
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 200);
    } catch (error) {
      console.error('Login failed:', error);
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Please check your email and password and try again.',
      });
      setLoading(false); // Only reset loading on error
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f6fafb] relative overflow-hidden">
      {/* Decorative background circles */}
      <div className="absolute left-[-10vw] top-[-10vw] w-[40vw] h-[40vw] bg-[#b2e0db]/30 rounded-full z-0" />
      <div className="absolute right-[-15vw] bottom-[-10vw] w-[50vw] h-[50vw] bg-[#b2e0db]/40 rounded-full z-0" />

      {/* Main Login Card */}
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="flex w-full max-w-4xl min-h-[500px] bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Left: Login Form */}
          <div className="flex-1 flex flex-col justify-center px-12 py-16 min-w-[400px] relative">
            {loading && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/80 rounded-2xl">
                <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                <span className="text-primary font-semibold">Logging in...</span>
              </div>
            )}
            <div className={loading ? 'pointer-events-none opacity-60' : ''}>
              <div className="mb-8 flex gap-8 border-b border-gray-200 pb-2">
                <span className="text-primary font-semibold border-b-2 border-primary pb-2">Login</span>
                <Link href="/register" className="text-gray-400 font-semibold pb-2 border-b-2 border-transparent hover:text-primary hover:border-primary transition-all duration-150">Sign up</Link>
              </div>
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="admin@civitas.gov" 
                      required 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      className="pl-10 py-4 text-base rounded-xl border border-gray-300 focus:ring-0 bg-gray-50 hover:bg-white transition-colors"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="••••••••" 
                      required 
                      value={password} 
                      onChange={(e) => setPassword(e.target.value)} 
                      className="pl-10 py-4 text-base rounded-xl border border-gray-300 focus:ring-0 bg-gray-50 hover:bg-white transition-colors"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-start pt-2">
                  <Link href="#" className="text-sm text-primary hover:underline font-medium">Forgot your password?</Link>
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl py-4 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-200 mt-6" 
                  disabled={loading}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Login
                </Button>
              </form>
            </div>
          </div>
          
          {/* Right: Clean Minimalist Illustration */}
          <div className="hidden md:flex flex-1 items-center justify-center bg-gradient-to-br from-primary/80 to-primary relative">
            <div className="flex flex-col items-center justify-center h-full w-full space-y-8">
              <img src={CivicLogo.src} alt="CiviConnect Logo" className="h-40 w-40 object-contain mb-6 drop-shadow-xl rounded-full border-4 border-white bg-white/80" />
              <div className="text-center">
                <h3 className="text-white text-xl font-semibold mb-2">Welcome Back!</h3>
                <p className="text-white/80 text-sm max-w-xs">Sign in to access your admin dashboard and manage your civic platform.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
