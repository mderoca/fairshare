import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { comparisonsApi } from '../services/api';
import VisualizationCard from '../components/VisualizationCard';

export default function ComparePage() {
  const { slug } = useParams();

  const { data: comparison, isLoading, error } = useQuery({
    queryKey: ['comparison', slug],
    queryFn: () => comparisonsApi.get(slug).then(res => res.data),
    enabled: !!slug
  });

  if (isLoading) {
    return (
      <main className="pt-12 px-4 max-w-4xl mx-auto">
        <div className="text-center">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="pt-12 px-4 max-w-4xl mx-auto">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            Comparison Not Found
          </h1>
          <p className="text-gray-600">
            This comparison may have been removed or the link is invalid.
          </p>
          <a
            href="/"
            className="inline-block mt-6 px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800"
          >
            Create New Comparison
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-8 px-4 max-w-4xl mx-auto">
      <VisualizationCard comparison={comparison} />

      <div className="mt-8 text-center">
        <a
          href="/"
          className="inline-block px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800"
        >
          Create Your Own Comparison
        </a>
      </div>

      <div className="mt-4 text-center text-sm text-gray-500">
        Views: {comparison?.view_count || 0}
      </div>
    </main>
  );
}
