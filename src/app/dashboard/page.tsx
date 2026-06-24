import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import DashboardClient from '@/app/dashboard/DashboardClient';

export default async function DashboardPage() {
  const session = await getSession();

  // If no session exists, redirect back to landing page
  if (!session) {
    redirect('/');
  }

  return <DashboardClient user={session.user} />;
}
