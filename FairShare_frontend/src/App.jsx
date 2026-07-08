import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import ComparePage from './pages/ComparePage';
import ExplorePage from './pages/ExplorePage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen font-inter bg-[#fafaf8]">
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/compare/:slug" element={<ComparePage />} />
            <Route path="/explore" element={<ExplorePage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
