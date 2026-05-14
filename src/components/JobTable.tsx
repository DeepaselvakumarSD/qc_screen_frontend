import { Eye } from 'lucide-react';
import React, { useState, useEffect } from 'react';

interface Record {
  id: string;
  claimNumber: string;
  farmerName: string;
  fatherName: string;
  loss: string;
  dateOfHarvest: string;
  area: string;
  pdfLink: string;
  matchStatus: 'All Match' | 'Some Mismatch';
  lowestConfidence: number;
}

interface Job {
  jobId: string;
  status: 'Processing' | 'Completed' | 'Pending Review';
  createdAt: string;
}

type ApiResponse = Job[];

interface JobTableProps {
  jobId: string;
  onReviewClick: (jobId: string) => void;
}

export type { Record };

export function JobTable({ jobId, onReviewClick }: JobTableProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        console.log('Fetching jobs from http://localhost:8000/api/verification-jobs...');
        const response = await fetch( 'http://localhost:8000/api/verification-jobs');
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers.get('content-type'));
        
        const responseText = await response.text();
        console.log('Raw response:', responseText.substring(0, 200));
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        if (!response.headers.get('content-type')?.includes('application/json')) {
          throw new Error('Response is not JSON');
        }
        
        const data: ApiResponse = JSON.parse(responseText);
        setJobs(data);

      } catch (err) {
        console.error('Error fetching jobs:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const getStatusColor = (status: Job['status']) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Processing':
        return 'bg-blue-100 text-blue-800';
      case 'Pending Review':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleReviewClick = (job: Job) => {
    onReviewClick(job.jobId);
  };

  const allJobs = jobId && !jobs.find(j => j.jobId === jobId)
    ? [{ jobId, status: 'Completed' as const, createdAt: new Date().toLocaleString() }, ...jobs]
    : jobs;

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">Loading jobs...</div>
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
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Job Listing</h1>
        <p className="text-gray-600">View and manage all QC jobs</p>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Job ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Created At</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {allJobs.map((job) => (
                <tr key={job.jobId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-mono text-gray-900">{job.jobId}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full font-medium ${getStatusColor(job.status)}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{job.createdAt}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleReviewClick(job)}
                      className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
