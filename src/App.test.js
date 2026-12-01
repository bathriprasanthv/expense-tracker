import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the app shell with navigation', () => {
  render(<App />);
  const brandLogos = screen.getAllByAltText(/digital asset tracker/i);
  expect(brandLogos.length).toBeGreaterThan(0);
  expect(screen.getAllByRole('link', { name: /dashboard/i }).length).toBeGreaterThan(0);
  expect(screen.getAllByRole('link', { name: /investments/i }).length).toBeGreaterThan(0);
  expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
});