import ComparisonBuilder from '../components/ComparisonBuilder';

export default function HomePage() {
  return (
    <main className="pt-8 px-4 max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Feel the Scale of Inequality
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          "Elon Musk made $10B last year" means nothing.
          <br />
          <span className="font-semibold text-gray-800">
            "That's every teacher in BC paid for 400 years"
          </span>{' '}
          hits differently.
        </p>
      </div>

      <ComparisonBuilder />

      <section className="mt-16 mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          How It Works
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              1
            </div>
            <h3 className="font-semibold text-lg mb-2">Pick a Billionaire</h3>
            <p className="text-gray-600">
              Choose from the world's wealthiest people with real-time net worth data.
            </p>
          </div>
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              2
            </div>
            <h3 className="font-semibold text-lg mb-2">Compare to Reality</h3>
            <p className="text-gray-600">
              See how their wealth stacks up against real salaries or government budgets.
            </p>
          </div>
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              3
            </div>
            <h3 className="font-semibold text-lg mb-2">Share the Impact</h3>
            <p className="text-gray-600">
              Get a shareable link to spread awareness about wealth inequality.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
