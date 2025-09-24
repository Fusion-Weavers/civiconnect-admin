'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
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
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Get user role from Firestore before redirecting
      const usersQuery = query(
        collection(db, "users"),
        where("uid", "==", firebaseUser.uid)
      );
      const usersSnapshot = await getDocs(usersQuery);
      
      let userRole = null;
      if (!usersSnapshot.empty) {
        const userData = usersSnapshot.docs[0].data();
        userRole = userData.role;
      }
      
      // Set cookies
      document.cookie = `firebase-auth-token=true; path=/; max-age=3600; SameSite=Lax`;
      document.cookie = `user-role=${userRole}; path=/; max-age=3600; SameSite=Lax`;
      
      // Immediate redirect based on role - no timeout to prevent lag
      if (userRole === 'state_admin') {
        window.location.replace('/state/dashboard');
      } else if (userRole === 'district_officer') {
        window.location.replace('/district/dashboard');
      } else {
        window.location.replace('/dashboard');
      }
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
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="flex w-full max-w-5xl min-h-[600px] bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Left: Login Form */}
          <div className="flex-1 flex flex-col justify-center px-12 py-16 min-w-[400px] relative">
            {loading && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/80 rounded-2xl">
                <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                <span className="text-primary font-semibold">Logging in...</span>
              </div>
            )}
            <div className={`space-y-6 ${loading ? 'pointer-events-none opacity-60' : ''}`}>
              <div className="mb-10 flex gap-1 bg-gray-100 p-1 rounded-xl">
                <span className="flex-1 text-center py-3 px-6 text-sm font-semibold text-white bg-primary rounded-lg shadow-sm">
                  Login
                </span>
              </div>
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-800">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="Enter your email address" 
                    required 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    className="h-12 px-4 text-base border-2 border-gray-200 rounded-xl bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-0 focus:shadow-lg transition-all duration-300 hover:border-gray-300"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="password" className="text-sm font-semibold text-gray-800">Password</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="Enter your password" 
                    required 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    className="h-12 px-4 text-base border-2 border-gray-200 rounded-xl bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-0 focus:shadow-lg transition-all duration-300 hover:border-gray-300"
                  />
                </div>
                <div className="flex items-center justify-start pt-2">
                  <Link href="#" className="text-sm text-primary hover:text-primary/80 font-semibold transition-colors duration-200">
                    Forgot your password?
                  </Link>
                </div>
                <Button 
                  type="submit"
                  className="mx-auto block w-3/4 h-12 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-white rounded-xl text-base font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 mt-8"
                  disabled={loading}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
              </form>
              <div className="mt-8 text-center">
                {/* Sign up link removed */}
              </div>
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
