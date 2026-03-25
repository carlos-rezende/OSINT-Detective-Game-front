import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HomePage } from './HomePage';

vi.mock('../components/GlobalMissionsCard', () => ({
  GlobalMissionsCard: () => <div data-testid="global-missions" />
}));

describe('HomePage', () => {
  it('renderiza titulo OSINT LAB', () => {
    render(<HomePage />);
    expect(screen.getByText(/OSINT LAB/i)).toBeInTheDocument();
  });

  it('renderiza cards de modos', () => {
    render(<HomePage />);
    expect(screen.getByText(/OSINT Detective/i)).toBeInTheDocument();
    expect(screen.getByText(/Phishing Simulator/i)).toBeInTheDocument();
    expect(screen.getByText(/Modo História/i)).toBeInTheDocument();
  });
});
