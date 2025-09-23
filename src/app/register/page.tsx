'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import CivicLogo from '../../../public/Civic-Logo.png';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Add user to 'users' collection in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        uid: user.uid, // Add uid field for consistent lookup
        name: name,
        email: email,
        role: 'super_admin', // Default role for new admin registrations
        avatarUrl: `https://picsum.photos/seed/${user.uid}/100/100`,
      });

      // Set a cookie to indicate login for the middleware
      document.cookie = `firebase-auth-token=true; path=/; max-age=3600`;

      router.push('/dashboard');
    } catch (error: any) {
      console.error('Registration failed:', error);
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: error.message || 'An unexpected error occurred.',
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
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="flex w-full max-w-5xl min-h-[600px] bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Left: Register Form */}
          <div className="flex-1 flex flex-col justify-center px-12 py-16 min-w-[400px] relative">
            {loading && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/80 rounded-2xl">
                <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                <span className="text-primary font-semibold">Registering...</span>
              </div>
            )}
            <div className={`space-y-6 ${loading ? 'pointer-events-none opacity-60' : ''}`}>
              <div className="mb-10 flex gap-1 bg-gray-100 p-1 rounded-xl">
                <Link
                  href="/login"
                  className="flex-1 text-center py-3 px-6 text-sm font-semibold text-gray-500 hover:text-gray-700 rounded-lg transition-all duration-200"
                >
                  Login
                </Link>
                <span className="flex-1 text-center py-3 px-6 text-sm font-semibold text-white bg-primary rounded-lg shadow-sm">
                  Sign up
                </span>
              </div>
              <form onSubmit={handleRegister} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="name" className="text-sm font-semibold text-gray-800">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12 px-4 text-base border-2 border-gray-200 rounded-xl bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-0 focus:shadow-lg transition-all duration-300 hover:border-gray-300"
                  />
                </div>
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
                    placeholder="Create a secure password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 px-4 text-base border-2 border-gray-200 rounded-xl bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-0 focus:shadow-lg transition-all duration-300 hover:border-gray-300"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-white rounded-xl text-base font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 mt-8"
                  disabled={loading}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
              <div className="mt-8 text-center">
                <span className="text-sm text-gray-500">Already have an account? </span>
                <Link href="/login" className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors duration-200">
                  Sign in here
                </Link>
              </div>
            </div>
          </div>
          {/* Right: Illustration and Welcome */}
          <div className="hidden md:flex flex-1 items-center justify-center bg-gradient-to-br from-primary/80 to-primary relative">
            <div className="flex flex-col items-center justify-center h-full w-full space-y-8">
              <img src={CivicLogo.src} alt="CiviConnect Logo" className="h-40 w-40 object-contain mb-6 drop-shadow-xl rounded-full border-4 border-white bg-white/80" />
              <div className="text-center">
                <h3 className="text-white text-xl font-semibold mb-2">Welcome!</h3>
                <p className="text-white/80 text-sm max-w-xs">
                  Create your admin account to access the dashboard and manage your civic platform.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
