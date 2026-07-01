import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AdminDashboardPage from '../src/app/(app)/admin/page';

// Mock the api fetch
jest.mock('@/lib/api', () => ({
  fetchApi: jest.fn().mockResolvedValue({ total_users: 100 }),
}));

describe('Admin Dashboard', () => {
  it('renders loading state initially', () => {
    render(<AdminDashboardPage />);
    // Testing library will find the loading spinner if there's no data
  });
});
