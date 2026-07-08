import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { billionairesApi, occupationsApi, comparisonsApi } from '../services/api';

export default function ComparisonBuilder() {
  const navigate = useNavigate();
  const [selectedBillionaire, setSelectedBillionaire] = useState(null);
  const [selectedOccupation, setSelectedOccupation] = useState(null);
  const [taxRate, setTaxRate] = useState(0.4);
  const [error, setError] = useState(null);

  const { data: billionaires, isLoading: loadingBillionaires } = useQuery({
    queryKey: ['billionaires'],
    queryFn: () => billionairesApi.list({ limit: 50 }).then(res => res.data)
  });

  const { data: occupations, isLoading: loadingOccupations } = useQuery({
    queryKey: ['occupations', 'BC'],
    queryFn: () => occupationsApi.list({ jurisdiction: 'BC', limit: 50 }).then(res => res.data)
  });

  const createComparison = useMutation({
    mutationFn: comparisonsApi.create,
    onSuccess: (response) => {
      const slug = response.data.share_slug;
      navigate(`/compare/${slug}`);
    },
    onError: (err) => {
      setError(err.response?.data?.error || 'Failed to create comparison');
    }
  });

  const handleCompare = () => {
    if (!selectedBillionaire || !selectedOccupation) {
      setError('Please select both a billionaire and an occupation');
      return;
    }

    setError(null);
    createComparison.mutate({
      title: `${selectedBillionaire.name} vs ${selectedOccupation.title}`,
      config: {
        type: 'wealth_vs_salaries',
        billionaire_id: selectedBillionaire.id,
        occupation_id: selectedOccupation.id,
        tax_rate: taxRate
      }
    });
  };

  const formatBillions = (amount) => `$${(amount / 1e9).toFixed(1)}B`;
  const formatSalary = (cents) => `$${(cents / 100).toLocaleString()}`;

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-6 text-center">Build Your Comparison</h2>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {/* Billionaire Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select a Billionaire
        </label>
        <select
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
          value={selectedBillionaire?.id || ''}
          onChange={(e) => {
            const b = billionaires?.data?.find(x => x.id === e.target.value);
            setSelectedBillionaire(b);
          }}
          disabled={loadingBillionaires}
        >
          <option value="">
            {loadingBillionaires ? 'Loading...' : 'Choose a billionaire...'}
          </option>
          {billionaires?.data?.map(b => (
            <option key={b.id} value={b.id}>
              {b.name} - {formatBillions(b.net_worth_usd)} ({b.company})
            </option>
          ))}
        </select>
      </div>

      {/* Occupation Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Compare to Occupation (BC)
        </label>
        <select
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
          value={selectedOccupation?.id || ''}
          onChange={(e) => {
            const o = occupations?.data?.find(x => x.id === e.target.value);
            setSelectedOccupation(o);
          }}
          disabled={loadingOccupations}
        >
          <option value="">
            {loadingOccupations ? 'Loading...' : 'Choose an occupation...'}
          </option>
          {occupations?.data?.map(o => (
            <option key={o.id} value={o.id}>
              {o.title} - {formatSalary(o.avg_salary_annual)}/year
            </option>
          ))}
        </select>
      </div>

      {/* Tax Rate Slider */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Hypothetical Wealth Tax Rate: <span className="font-bold">{(taxRate * 100).toFixed(0)}%</span>
        </label>
        <input
          type="range"
          min="0.05"
          max="1"
          step="0.05"
          value={taxRate}
          onChange={(e) => setTaxRate(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>5%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Preview */}
      {selectedBillionaire && selectedOccupation && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            Comparing <strong>{selectedBillionaire.name}</strong>'s{' '}
            {formatBillions(selectedBillionaire.net_worth_usd)} to a{' '}
            <strong>{selectedOccupation.title}</strong> earning{' '}
            {formatSalary(selectedOccupation.avg_salary_annual)}/year
          </p>
        </div>
      )}

      <button
        onClick={handleCompare}
        disabled={!selectedBillionaire || !selectedOccupation || createComparison.isPending}
        className="w-full bg-black text-white py-4 rounded-lg font-semibold hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
      >
        {createComparison.isPending ? 'Creating...' : 'Generate Comparison'}
      </button>
    </div>
  );
}
