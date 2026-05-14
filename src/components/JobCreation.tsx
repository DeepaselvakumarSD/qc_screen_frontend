import { useState } from 'react';
import { Upload, CheckCircle, Copy, X } from 'lucide-react';
import { toast, Toaster } from 'sonner';

interface JobCreationProps {
  onJobCreated: (jobId: string) => void;
}

export function JobCreation({ onJobCreated }: JobCreationProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploaded, setIsUploaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showJobIdPopup, setShowJobIdPopup] = useState(false);
  const [generatedJobId, setGeneratedJobId] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setIsUploaded(false);
    }
  };

  const handleUpload = () => {
    if (!file) return;
    setIsUploaded(true);
    toast.success('File uploaded successfully!', {
      position: 'top-right',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !isUploaded) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const jobId = `JOB-${Date.now()}`;
      setGeneratedJobId(jobId);
      setIsSubmitting(false);
      setShowJobIdPopup(true);
    }, 1000);
  };

  const handleCopyJobId = async () => {
    await navigator.clipboard.writeText(generatedJobId);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleClosePopup = () => {
    setShowJobIdPopup(false);
    onJobCreated(generatedJobId);
  };

  return (
    <>
      <Toaster />
      <div className="max-w-2xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold mb-2">Create QC Job</h1>
          <p className="text-gray-600 mb-8">Upload an Excel file to create a new quality control job</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors">
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <label htmlFor="file-upload" className="cursor-pointer">
                <span className="text-blue-600 hover:text-blue-700 font-medium">
                  Click to upload
                </span>
                <span className="text-gray-600"> or drag and drop</span>
                <input
                  id="file-upload"
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <p className="text-sm text-gray-500 mt-2">Excel files only (.xlsx, .xls)</p>
              {file && (
                <div className="mt-4 p-3 bg-blue-50 rounded-md inline-block">
                  <p className="text-sm text-blue-900 font-medium">{file.name}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleUpload}
              disabled={!file || isUploaded}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Upload File
            </button>

            <button
              type="submit"
              disabled={!isUploaded || isSubmitting}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? 'Generating Job ID...' : 'Submit Job'}
            </button>
          </form>
        </div>
      </div>

      {showJobIdPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Job Created Successfully</h2>
                  <p className="text-sm text-gray-600">Your job ID has been generated</p>
                </div>
              </div>
              <button
                onClick={handleClosePopup}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Job ID</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={generatedJobId}
                  readOnly
                  className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg font-mono text-sm"
                />
                <button
                  onClick={handleCopyJobId}
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  {isCopied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <button
              onClick={handleClosePopup}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              View Job Listing
            </button>
          </div>
        </div>
      )}
    </>
  );
}
