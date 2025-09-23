import { render, screen } from '@testing-library/react';
import { AppShell } from '../app-shell';
import { useAuth } from '@/hooks/use-auth';

jest.mock('@/hooks/use-auth', () => ({
  useAuth: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => ''),
  useRouter: jest.fn(() => ({ push: jest.fn() })),
}));

describe('AppShell', () => {
  it('should render state_admin navigation for state_admin role', () => {
    (useAuth as jest.Mock).mockReturnValue({ role: 'state_admin', user: { uid: '123', name: 'Admin' } });

    render(<AppShell><div></div></AppShell>);

    expect(screen.getByText('State Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Manage Officers')).toBeInTheDocument();
    expect(screen.getByText('State Analytics')).toBeInTheDocument();
  });

  it('should render district_officer navigation for district_officer role', () => {
    (useAuth as jest.Mock).mockReturnValue({ role: 'district_officer', user: { uid: '123', name: 'Officer' } });

    render(<AppShell><div></div></AppShell>);

    expect(screen.getByText('District Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Manage Issues')).toBeInTheDocument();
    expect(screen.getByText('Manage Workers')).toBeInTheDocument();
  });

  it('should render default navigation for other roles', () => {
    (useAuth as jest.Mock).mockReturnValue({ role: 'some_other_role', user: { uid: '123', name: 'User' } });

    render(<AppShell><div></div></AppShell>);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Issues')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
  });
});
