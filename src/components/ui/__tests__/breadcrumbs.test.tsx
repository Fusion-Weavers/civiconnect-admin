import { render, screen } from '@testing-library/react';
import { Breadcrumbs } from '../breadcrumbs';
import { usePathname } from 'next/navigation';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}));

describe('Breadcrumbs', () => {
  it('should render breadcrumbs based on the pathname', () => {
    (usePathname as jest.Mock).mockReturnValue('/state/officers/details');

    render(<Breadcrumbs />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('State')).toBeInTheDocument();
    expect(screen.getByText('Officers')).toBeInTheDocument();
    expect(screen.getByText('Details')).toBeInTheDocument();
  });

  it('should not render anything for the root path', () => {
    (usePathname as jest.Mock).mockReturnValue('/');

    const { container } = render(<Breadcrumbs />);

    expect(container).toBeEmptyDOMElement();
  });
});
