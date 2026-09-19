import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import SeverityBadge from '../components/SeverityBadge';

describe('SeverityBadge Component', () => {
  it('renders critical severity badge correctly', () => {
    render(<SeverityBadge severity="critical" />);
    expect(screen.getByText(/critical/i)).toBeInTheDocument();
  });

  it('renders high severity badge correctly', () => {
    render(<SeverityBadge severity="high" />);
    expect(screen.getByText(/high/i)).toBeInTheDocument();
  });

  it('renders medium severity badge correctly', () => {
    render(<SeverityBadge severity="medium" />);
    expect(screen.getByText(/medium/i)).toBeInTheDocument();
  });
});
