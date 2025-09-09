import { redirect } from 'next/navigation';

export default function RootPage() {
  // All logic is now handled by the middleware.
  // This page can redirect to a default starting point.
  redirect('/login');
}
