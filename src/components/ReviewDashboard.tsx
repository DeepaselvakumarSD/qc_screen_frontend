import { CheckCircle, ArrowLeft, Search, X } from 'lucide-react';
import React, { useState, useEffect } from 'react';

export interface ReviewItem {
  id: string;
  jobId: string;
  claimNumber: string;
  farmerName: string;
  fatherName: string;

  affectedArea: {
    value: string;
    position: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    confidence: number;
  };

  affectedLoss: {
    value: string;
    position: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    confidence: number;
  };

  dateOfHarvest: {
    value: string;
    position: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    confidence: number;
  };

  lowestConfidence: number;
  /** PDF URL for document check (returned by verification-job-items API or screen.json) */
  docurl?: string;
}

interface ReviewDashboardProps {
  jobId: string;
  onCheckClick: (item: ReviewItem) => void;
  onBack?: () => void;
}

export function ReviewDashboard({
  jobId,
  onCheckClick,
  onBack,
}: ReviewDashboardProps) {
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    const fetchReviewItems = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `http://localhost:8000/api/verification-job-items/${jobId}`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch review items');
        }

        const data = await response.json();

        setReviewItems(data);
        setFilteredItems(data);
      } catch (err) {
        console.error('Error fetching review items:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    if (jobId) {
      fetchReviewItems();
    }
  }, [jobId]);

  const handleSearch = () => {
    const search = searchInput.trim().toLowerCase();

    if (!search) {
      setFilteredItems(reviewItems);
      return;
    }

    const filtered = reviewItems.filter((item) => {
      return (
        item.claimNumber.toLowerCase().includes(search) ||
        item.farmerName.toLowerCase().includes(search) ||
        item.fatherName.toLowerCase().includes(search)
      );
    });

    setFilteredItems(filtered);
  };

  const handleCheckClick = (item: ReviewItem) => {
    onCheckClick(item);
  };

  const handleClear = () => {
    setSearchInput('');
    setFilteredItems(reviewItems);
  };

  const ConfidenceCell = ({
    confidence,
    value,
  }: {
    confidence: number;
    value: string;
  }) => {
    const isLowConfidence = confidence < 0.5;

    return (
      <span
        className={`inline-flex px-2.5 py-1 rounded-md text-sm font-medium ${
          isLowConfidence
            ? 'bg-red-100 text-red-800 border border-red-300'
            : 'bg-green-50 text-gray-900'
        }`}
      >
        {value}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">Loading review items...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-red-600">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Job Listing
        </button>
      )}

      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Review Dashboard</h1>

        <p className="text-gray-600">
          Review claims for Job ID:{' '}
          <span className="font-mono font-semibold">{jobId}</span>
        </p>

        <div className="flex gap-6 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-100 border border-red-300" />
            <span className="text-gray-700">
              Low Confidence (&lt; 0.50)
            </span>
          </div>
        </div>
      </div>

      {/* SEARCH SECTION */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />

            <input
              type="text"
              placeholder="Search by Claim Number, Farmer Name, Father Name..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
              className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {searchInput && (
              <button
                onClick={handleClear}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <button
            onClick={handleSearch}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Search
          </button>
        </div>

        <div className="mt-3 text-sm text-gray-500">
          Showing {filteredItems.length} record(s)
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Claim Number
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Farmer Name
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Father Name
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Affected Area
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Affected Loss
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Date of Harvest
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Lowest Confidence
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-gray-900">
                      {item.claimNumber}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-900">
                      {item.farmerName}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-900">
                      {item.fatherName}
                    </td>

                    <td className="px-6 py-4">
                      <ConfidenceCell
                        confidence={item.affectedArea.confidence}
                        value={item.affectedArea.value}
                      />
                    </td>

                    <td className="px-6 py-4">
                      <ConfidenceCell
                        confidence={item.affectedLoss.confidence}
                        value={item.affectedLoss.value}
                      />
                    </td>

                    <td className="px-6 py-4">
                      <ConfidenceCell
                        confidence={item.dateOfHarvest.confidence}
                        value={item.dateOfHarvest.value}
                      />
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`text-sm font-semibold ${
                          item.lowestConfidence < 0.5
                            ? 'text-red-600'
                            : 'text-green-600'
                        }`}
                      >
                        {item.lowestConfidence}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleCheckClick(item)}
                        className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Check
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-10 text-gray-500"
                  >
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}