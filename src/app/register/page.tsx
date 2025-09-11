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
          <div className="flex-1 flex flex-col justify-center px-12 py-16 min-w-[400px]">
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
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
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
          {/* Right: Illustration and Welcome */}
          <div className="hidden md:flex flex-1 items-center justify-center bg-gradient-to-br from-primary/80 to-primary relative">
            <div className="flex flex-col items-center justify-center h-full w-full space-y-8">
              <svg
                width="140"
                height="100"
                viewBox="0 0 140 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="animate-pulse"
              >
                <rect x="25" y="25" width="65" height="40" rx="6" fill="#ffffff" stroke="#4f46e5" strokeWidth="3" />
                <rect x="30" y="30" width="55" height="30" rx="3" fill="#3b82f6" />
                <rect x="35" y="35" width="45" height="3" rx="1.5" fill="#60a5fa" />
                <rect x="35" y="42" width="30" height="2" rx="1" fill="#93c5fd" />
                <rect x="35" y="47" width="35" height="2" rx="1" fill="#93c5fd" />
                <rect x="35" y="52" width="25" height="2" rx="1" fill="#93c5fd" />
                <rect x="54" y="65" width="8" height="8" rx="1" fill="#6b7280" />
                <rect x="45" y="73" width="26" height="4" rx="2" fill="#9ca3af" />
                <circle cx="15" cy="55" r="8" fill="#ffffff" stroke="#6b7280" strokeWidth="2" />
                <circle cx="15" cy="53" r="5" fill="#8b5cf6" />
                <path d="M23 53 C26 53, 26 57, 23 57" fill="none" stroke="#6b7280" strokeWidth="2" />
                <rect x="105" y="60" width="14" height="20" rx="2" fill="#ffffff" stroke="#6b7280" strokeWidth="2" />
                <rect x="107" y="63" width="10" height="15" rx="1" fill="#fef3c7" />
                <path d="M112 63 C114 55, 120 55, 122 63" fill="#22c55e" />
                <path d="M112 63 C110 55, 104 55, 102 63" fill="#22c55e" />
                <path d="M112 58 C114 50, 120 50, 122 58" fill="#16a34a" />
              </svg>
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
