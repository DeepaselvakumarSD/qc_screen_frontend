import { CheckCircle, TrendingUp, FileCheck, Shield } from 'lucide-react';

export function Home() {
  const features = [
    {
      icon: CheckCircle,
      title: 'Automated Verification',
      description: 'Automatically verify extracted data against source documents with high accuracy.',
    },
    {
      icon: TrendingUp,
      title: 'Confidence Scoring',
      description: 'Each field is scored for confidence, helping you identify areas that need attention.',
    },
    {
      icon: FileCheck,
      title: 'Document Processing',
      description: 'Process PDF documents and compare extracted data with Excel reference data.',
    },
    {
      icon: Shield,
      title: 'Quality Assurance',
      description: 'Ensure data integrity and accuracy across all insurance claim forms.',
    },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to QC Review System
        </h1>
        <p className="text-xl text-gray-600">
          Quality Control for Crop Insurance Claims
        </p>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8 mb-8 border border-blue-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">What is Quality Control?</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Quality Control (QC) is a critical process in insurance claim processing that ensures the accuracy
          and integrity of data extracted from claim documents. Our QC Review System automates the verification
          of crop insurance claim forms by comparing PDF-extracted data with reference Excel data.
        </p>
        <p className="text-gray-700 leading-relaxed">
          The system identifies mismatches, calculates confidence scores, and enables reviewers to quickly
          correct discrepancies, ensuring that every claim is processed with the highest level of accuracy
          before final approval.
        </p>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Purpose & Benefits</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-blue-100 rounded-lg p-3">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-8 border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">How It Works</h2>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
              1
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Upload Excel File</h3>
              <p className="text-gray-600 text-sm">Upload your reference Excel file containing claim data to create a new QC job.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
              2
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Review Dashboard</h3>
              <p className="text-gray-600 text-sm">View all claims with confidence scores and identify fields that need attention.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
              3
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Document Verification</h3>
              <p className="text-gray-600 text-sm">Click to review individual claim forms, correct mismatches, and approve accurate data.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
              4
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Quality Assurance</h3>
              <p className="text-gray-600 text-sm">Ensure all claims meet quality standards before final processing and approval.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
