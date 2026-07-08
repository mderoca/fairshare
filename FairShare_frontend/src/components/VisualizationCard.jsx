import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function VisualizationCard({ comparison }) {
  const svgRef = useRef();
  const resultCache = comparison?.result_cache;

  // Parse result_cache if it's a string
  const result = typeof resultCache === 'string' ? JSON.parse(resultCache) : resultCache;

  const calculations = result?.calculations;
  const billionaire = result?.billionaire;
  const occupation = result?.occupation;
  const narrative = result?.narrative;

  useEffect(() => {
    if (!calculations || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 600;
    const height = 300;
    const margin = { top: 40, right: 40, bottom: 60, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Data for the bar chart
    const data = [
      { label: '1 Year Salary', value: 1, color: '#3B82F6' },
      { label: '10 Years', value: 10, color: '#3B82F6' },
      { label: '100 Years', value: 100, color: '#3B82F6' },
      { label: 'Billionaire Wealth', value: calculations.years_of_single_salary, color: '#EF4444' }
    ];

    // Use log scale for extreme values
    const xScale = d3.scaleLog()
      .domain([0.5, Math.max(calculations.years_of_single_salary, 1000)])
      .range([0, innerWidth]);

    const yScale = d3.scaleBand()
      .domain(data.map(d => d.label))
      .range([0, innerHeight])
      .padding(0.3);

    // Draw bars
    g.selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', 0)
      .attr('y', d => yScale(d.label))
      .attr('width', d => xScale(Math.max(d.value, 1)))
      .attr('height', yScale.bandwidth())
      .attr('fill', d => d.color)
      .attr('rx', 4);

    // Add value labels
    g.selectAll('.value-label')
      .data(data)
      .join('text')
      .attr('class', 'value-label')
      .attr('x', d => xScale(Math.max(d.value, 1)) + 8)
      .attr('y', d => yScale(d.label) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('font-size', '12px')
      .attr('fill', '#374151')
      .text(d => d.value >= 1000 ? `${(d.value / 1000).toFixed(0)}K years` : `${d.value.toLocaleString()} years`);

    // Y axis labels
    g.selectAll('.y-label')
      .data(data)
      .join('text')
      .attr('class', 'y-label')
      .attr('x', -8)
      .attr('y', d => yScale(d.label) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', 'end')
      .attr('font-size', '12px')
      .attr('fill', '#374151')
      .text(d => d.label);

  }, [calculations]);

  if (!comparison || !result) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <p className="text-gray-500">Loading comparison...</p>
      </div>
    );
  }

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-2 text-center">{comparison.title}</h2>

      {/* Narrative */}
      <p className="text-lg text-gray-700 mb-8 text-center leading-relaxed">
        {narrative}
      </p>

      {/* Visualization */}
      <div className="mb-8 flex justify-center">
        <svg ref={svgRef} className="w-full max-w-xl" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-red-50 p-4 rounded-lg text-center">
          <div className="text-3xl font-bold text-red-600">
            {formatNumber(calculations?.years_of_single_salary || 0)}
          </div>
          <div className="text-sm text-gray-600">Years of Salary</div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-3xl font-bold text-blue-600">
            {formatNumber(calculations?.workers_paid_for_one_year || 0)}
          </div>
          <div className="text-sm text-gray-600">Workers for 1 Year</div>
        </div>

        {calculations?.years_all_workers_paid > 0 && (
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-green-600">
              {formatNumber(calculations.years_all_workers_paid)}
            </div>
            <div className="text-sm text-gray-600">Years All {occupation?.jurisdiction} Workers Paid</div>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="grid md:grid-cols-2 gap-6 text-sm">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Billionaire</h4>
          <p><span className="text-gray-500">Name:</span> {billionaire?.name}</p>
          <p><span className="text-gray-500">Net Worth:</span> ${(billionaire?.net_worth_usd / 1e9).toFixed(1)}B</p>
          <p><span className="text-gray-500">Company:</span> {billionaire?.company}</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Occupation</h4>
          <p><span className="text-gray-500">Title:</span> {occupation?.title}</p>
          <p><span className="text-gray-500">Avg Salary:</span> ${occupation?.avg_salary_annual?.toLocaleString()}/year</p>
          <p><span className="text-gray-500">Workers in {occupation?.jurisdiction}:</span> {occupation?.employment_count?.toLocaleString()}</p>
        </div>
      </div>

      {/* Share Buttons */}
      <div className="mt-8 flex justify-center gap-4">
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied to clipboard!');
          }}
          className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Copy Share Link
        </button>
        <button
          onClick={() => {
            const text = `${narrative} See more at ${window.location.href}`;
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
          }}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Share on X
        </button>
      </div>
    </div>
  );
}
