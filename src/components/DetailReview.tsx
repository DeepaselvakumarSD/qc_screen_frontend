import { useState } from 'react';
import { X, Check, ArrowLeft } from 'lucide-react';
import { Record } from './JobTable';

interface FieldData {
  id: string;
  label: string;
  pdfValue: string;
  excelValue: string;
  confidence: number;
  isCorrected: boolean;
}

interface DetailReviewProps {
  record: Record;
  jobId: string;
  onBack: () => void;
}

export function DetailReview({ record, jobId, onBack }: DetailReviewProps) {
  const [fields, setFields] = useState<FieldData[]>([
    {
      id: 'area',
      label: 'Affected Area',
      pdfValue: '5.8 acres',
      excelValue: record.area,
      confidence: 42,
      isCorrected: false,
    },
    {
      id: 'loss',
      label: 'Affected Loss',
      pdfValue: record.loss,
      excelValue: record.loss,
      confidence: 45,
      isCorrected: false,
    },
    {
      id: 'date',
      label: 'Date of Harvest',
      pdfValue: record.dateOfHarvest,
      excelValue: record.dateOfHarvest,
      confidence: 92,
      isCorrected: false,
    },
  ]);

  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleFieldClick = (field: FieldData) => {
    if (field.confidence < 50 && !field.isCorrected) {
      setEditingField(field.id);
      setEditValue(field.pdfValue);
    }
  };

  const handleSaveEdit = () => {
    if (editingField) {
      setFields(fields.map(f =>
        f.id === editingField
          ? { ...f, pdfValue: editValue, isCorrected: true, confidence: 100 }
          : f
      ));
      setEditingField(null);
      setEditValue('');
    }
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setEditValue('');
  };

  const getFieldStyle = (field: FieldData) => {
    if (field.isCorrected) {
      return {
        border: '3px solid #22c55e',
        backgroundColor: '#f0fdf4',
      };
    }

    if (field.confidence < 50) {
      return {
        border: '3px solid #fca5a5',
        backgroundColor: '#fee2e2',
      };
    }

    return {
      border: '2px solid #d1d5db',
      backgroundColor: '#f9fafb',
    };
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex-1 p-8 overflow-auto">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Review Dashboard
        </button>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 relative">
            <div className="mb-6 pb-4 border-b-2 border-gray-800">
              <h2 className="text-2xl font-bold text-gray-900">CROP INSURANCE CLAIM FORM</h2>
              <p className="text-sm text-gray-600 mt-1">Agricultural Insurance Corporation of India - PDF Review</p>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="relative">
                  <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">Claim Number</label>
                  <div className="border-2 border-gray-300 rounded-lg p-3 bg-gray-50">
                    <p className="text-base font-medium text-gray-900">{record.claimNumber}</p>
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">Farmer Name</label>
                  <div className="border-2 border-gray-300 rounded-lg p-3 bg-gray-50">
                    <p className="text-base font-medium text-gray-900">{record.farmerName}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {fields.slice(0, 2).map((field) => (
                  <div
                    key={field.id}
                    className={`relative transition-all ${
                      field.confidence < 50 && !field.isCorrected ? 'cursor-pointer' : ''
                    }`}
                    onClick={() => handleFieldClick(field)}
                  >
                    <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">
                      {field.label}
                      {field.confidence < 50 && !field.isCorrected && (
                        <span className="ml-2 text-xs font-normal text-gray-500">(Click to edit)</span>
                      )}
                    </label>
                    <div
                      className="rounded-lg p-3 relative transition-all"
                      style={getFieldStyle(field)}
                    >
                      <p className="text-base font-medium text-gray-900">{field.pdfValue}</p>
                      {!field.isCorrected && field.confidence < 100 && (
                        <div
                          className={`absolute -top-3 -right-3 px-3 py-1 rounded-full text-xs font-bold shadow-lg ${
                            field.confidence < 50
                              ? 'bg-red-500 text-white'
                              : 'bg-blue-500 text-white'
                          }`}
                        >
                          {field.confidence}%
                        </div>
                      )}
                      {field.isCorrected && (
                        <div className="absolute -top-3 -right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          OK
                        </div>
                      )}
                    </div>
                    {field.confidence < 50 && !field.isCorrected && (
                      <p className="text-xs text-gray-500 mt-1">
                        Expected: <span className="font-semibold text-gray-700">{field.excelValue}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div
                  className={`relative transition-all ${
                    fields[2].confidence < 50 && !fields[2].isCorrected ? 'cursor-pointer' : ''
                  }`}
                  onClick={() => handleFieldClick(fields[2])}
                >
                  <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">
                    {fields[2].label}
                    {fields[2].confidence < 50 && !fields[2].isCorrected && (
                      <span className="ml-2 text-xs font-normal text-gray-500">(Click to edit)</span>
                    )}
                  </label>
                  <div
                    className="rounded-lg p-3 relative transition-all"
                    style={getFieldStyle(fields[2])}
                  >
                    <p className="text-base font-medium text-gray-900">{fields[2].pdfValue}</p>
                    {!fields[2].isCorrected && fields[2].confidence < 100 && (
                      <div
                        className={`absolute -top-3 -right-3 px-3 py-1 rounded-full text-xs font-bold shadow-lg ${
                          fields[2].confidence < 50
                            ? 'bg-red-500 text-white'
                            : 'bg-blue-500 text-white'
                        }`}
                      >
                        {fields[2].confidence}%
                      </div>
                    )}
                    {fields[2].isCorrected && (
                      <div className="absolute -top-3 -right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        OK
                      </div>
                    )}
                  </div>
                  {fields[2].confidence < 50 && !fields[2].isCorrected && (
                    <p className="text-xs text-gray-500 mt-1">
                      Expected: <span className="font-semibold text-gray-700">{fields[2].excelValue}</span>
                    </p>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">Father Name</label>
                  <div className="border-2 border-gray-300 rounded-lg p-3 bg-gray-50">
                    <p className="text-base font-medium text-gray-900">{record.fatherName}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-300">
                <div className="text-sm text-gray-600">
                  <p>Document ID: <span className="font-mono font-semibold">{record.claimNumber}</span></p>
                  <p className="text-xs text-gray-500 mt-1">Processed: {new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {editingField && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Correct PDF Value</h3>
              <button
                onClick={handleCancelEdit}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {fields.find(f => f.id === editingField)?.label}
              </label>

              <div className="mb-4">
                <p className="text-xs text-gray-600 mb-1">Extracted Value (PDF):</p>
                <div className="bg-red-50 border-2 border-red-300 rounded-lg px-3 py-2">
                  <p className="font-mono text-sm text-red-900">
                    {fields.find(f => f.id === editingField)?.pdfValue}
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-gray-600 mb-1">Expected Value (Excel):</p>
                <div className="bg-blue-50 border-2 border-blue-300 rounded-lg px-3 py-2">
                  <p className="font-mono text-sm text-blue-900">
                    {fields.find(f => f.id === editingField)?.excelValue}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-600 mb-1">Corrected Value:</p>
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 font-mono text-sm"
                  placeholder="Enter the correct value"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCancelEdit}
                className="flex-1 bg-gray-200 text-gray-700 py-2.5 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex-1 bg-green-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                Save & Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
