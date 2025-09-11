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

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Please check your email and password and try again.',
      });
    } finally {
      setLoading(false);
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
          <div className="flex-1 flex flex-col justify-center px-12 py-16 min-w-[400px]">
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
          
          {/* Right: Clean Minimalist Illustration */}
          <div className="hidden md:flex flex-1 items-center justify-center bg-gradient-to-br from-primary/80 to-primary relative">
            <div className="flex flex-col items-center justify-center h-full w-full space-y-8">
              {/* Simple Modern Illustration */}
              <svg width="140" height="100" viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Monitor/Screen */}
                <rect x="25" y="25" width="65" height="40" rx="6" fill="#ffffff" stroke="#4f46e5" strokeWidth="3" />
                <rect x="30" y="30" width="55" height="30" rx="3" fill="#3b82f6" />
                
                {/* Monitor Lines */}
                <rect x="35" y="35" width="45" height="3" rx="1.5" fill="#60a5fa" />
                <rect x="35" y="42" width="30" height="2" rx="1" fill="#93c5fd" />
                <rect x="35" y="47" width="35" height="2" rx="1" fill="#93c5fd" />
                <rect x="35" y="52" width="25" height="2" rx="1" fill="#93c5fd" />
                
                {/* Monitor Stand */}
                <rect x="54" y="65" width="8" height="8" rx="1" fill="#6b7280" />
                <rect x="45" y="73" width="26" height="4" rx="2" fill="#9ca3af" />
                
                {/* Coffee Cup */}
                <circle cx="15" cy="55" r="8" fill="#ffffff" stroke="#6b7280" strokeWidth="2" />
                <circle cx="15" cy="53" r="5" fill="#8b5cf6" />
                <path d="M23 53 C26 53, 26 57, 23 57" fill="none" stroke="#6b7280" strokeWidth="2" />
                
                {/* Plant */}
                <rect x="105" y="60" width="14" height="20" rx="2" fill="#ffffff" stroke="#6b7280" strokeWidth="2" />
                <rect x="107" y="63" width="10" height="15" rx="1" fill="#fef3c7" />
                <path d="M112 63 C114 55, 120 55, 122 63" fill="#22c55e" />
                <path d="M112 63 C110 55, 104 55, 102 63" fill="#22c55e" />
                <path d="M112 58 C114 50, 120 50, 122 58" fill="#16a34a" />
              </svg>
              
              {/* Welcome Message */}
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
