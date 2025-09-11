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
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="flex w-full max-w-4xl min-h-[500px] bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Left: Register Form */}
          <div className="flex-1 flex flex-col justify-center px-12 py-16 min-w-[400px] relative">
            {loading && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/80 rounded-2xl">
                <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                <span className="text-primary font-semibold">Registering...</span>
              </div>
            )}
            <div className={loading ? 'pointer-events-none opacity-60' : ''}>
              <div className="mb-8 flex gap-8 border-b border-gray-200 pb-2">
                <Link href="/login" className="font-semibold border-b-2 pb-2 border-transparent text-gray-400 transition-all duration-150">
                  Login
                </Link>
                <span className="text-primary font-semibold border-b-2 border-primary pb-2">Sign up</span>
              </div>
              <form onSubmit={handleRegister} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" type="text" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="admin@civitas.gov" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl py-4 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-200 mt-6"
                  disabled={loading}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Register
                </Button>
              </form>
              <div className="mt-4 text-center text-sm">
                Already have an account?{' '}
                <Link href="/login" className="underline">
                  Login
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
