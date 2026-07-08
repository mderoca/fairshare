import { useQuery } from '@tanstack/react-query';
import { billionairesApi, occupationsApi } from '../services/api';

export default function ExplorePage() {
  const { data: billionaires, isLoading: loadingBillionaires } = useQuery({
    queryKey: ['billionaires'],
    queryFn: () => billionairesApi.list({ limit: 20 }).then(res => res.data)
  });

  const { data: occupations, isLoading: loadingOccupations } = useQuery({
    queryKey: ['occupations'],
    queryFn: () => occupationsApi.list({ jurisdiction: 'BC', limit: 20 }).then(res => res.data)
  });

  const formatCurrency = (cents) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0
    }).format(cents / 100);
  };

  const formatBillions = (amount) => {
    return `$${(amount / 1e9).toFixed(1)}B`;
  };

  return (
    <main className="pt-8 px-4 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Explore the Data</h1>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Billionaires Section */}
        <section>
          <h2 className="text-xl font-semibold mb-4">World's Billionaires</h2>
          {loadingBillionaires ? (
            <div className="animate-pulse space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded"></div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Rank</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">Net Worth</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {billionaires?.data?.map((b) => (
                    <tr key={b.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-500">#{b.rank}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{b.name}</div>
                        <div className="text-sm text-gray-500">{b.company}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-green-600">
                        {formatBillions(b.net_worth_usd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Occupations Section */}
        <section>
          <h2 className="text-xl font-semibold mb-4">BC Occupations</h2>
          {loadingOccupations ? (
            <div className="animate-pulse space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded"></div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Occupation</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">Avg Salary</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">Workers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {occupations?.data?.map((o) => (
                    <tr key={o.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{o.title}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-blue-600">
                        {formatCurrency(o.avg_salary_annual)}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-500">
                        {o.employment_count?.toLocaleString() || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
