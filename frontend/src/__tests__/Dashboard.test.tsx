import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import { AuthProvider } from '../hooks/useAuth';

describe('Dashboard Page', () => {
  it('renders dashboard banner and metrics after loading', async () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <Dashboard />
        </AuthProvider>
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Welcome to CodeReview AI/i)).toBeInTheDocument();
      expect(screen.getByText(/Total Reviews/i)).toBeInTheDocument();
      expect(screen.getByText(/Critical Issues/i)).toBeInTheDocument();
    });
  });
});
