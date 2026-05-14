import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, X, Save } from 'lucide-react';
import type { Record } from './JobTable';
import { Document, Page, pdfjs } from 'react-pdf';
import html2canvas from 'html2canvas';
import samplePdf from '../assets/sampleScreen1.pdf';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

interface FieldAnnotation {
  id: string;
  label: string;
  pdfValue: string;
  dbValue: string;
  status: 'mismatch' | 'partial' | 'correct';
  position: { x: number; y: number; width: number; height: number };
  isCorrected: boolean;
}

interface DocumentCheckProps {
  record: Record;
  jobId: string;
  onBack: () => void;
}

export function CanvasDocumentCheck({ record, jobId, onBack }: DocumentCheckProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.5);
  const [fields, setFields] = useState<FieldAnnotation[]>([
    {
      id: 'area',
      label: 'Affected Area',
      pdfValue: '5.8%',
      dbValue: record.area,
      status: 'mismatch',
      position: { x: 0, y: 0, width: 150, height: 40 },
      isCorrected: false,
    },
    {
      id: 'loss',
      label: 'Affected Loss',
      pdfValue: '42%',
      dbValue: record.loss,
      status: 'partial',
      position: { x: 0, y: 0, width: 150, height: 40 },
      isCorrected: false,
    },
    {
      id: 'date',
      label: 'Date of Harvest',
      pdfValue: record.dateOfHarvest,
      dbValue: record.dateOfHarvest,
      status: 'correct',
      position: { x: 0, y: 0, width: 150, height: 40 },
      isCorrected: false,
    },
  ]);

  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editPosition, setEditPosition] = useState<{ x: number; y: number } | null>(null);
  const [pdfLoaded, setPdfLoaded] = useState(false);

  const getStatusColor = (status: 'mismatch' | 'partial' | 'correct') => {
    switch (status) {
      case 'mismatch':
        return 'rgb(239, 68, 68)'; // Red
      case 'partial':
        return 'rgb(234, 179, 8)'; // Yellow
      case 'correct':
        return 'rgb(34, 197, 94)'; // Green
    }
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !pdfLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw rectangles and text for each field
    fields.forEach((field) => {
      const { x, y, width, height } = field.position;

      // Draw rectangle
      ctx.strokeStyle = getStatusColor(field.status);
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);

      // Set text properties
      ctx.font = '14px Arial';
      ctx.fillStyle = '#000';

      // For red and yellow rectangles, show DB value at top
      if (field.status === 'mismatch' || field.status === 'partial') {
        // Draw DB value at top of rectangle
        ctx.fillStyle = getStatusColor(field.status);
        ctx.fillRect(x, y - 20, width, 20);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 12px Arial';
        ctx.fillText(field.dbValue, x + 5, y - 5);

        // Draw PDF value inside rectangle
        ctx.fillStyle = '#000';
        ctx.font = '14px Arial';
        ctx.fillText(field.pdfValue, x + 5, y + 25);
      } else {
        // For green rectangles, show corrected value inside
        ctx.fillStyle = '#000';
        ctx.font = '14px Arial';
        ctx.fillText(field.pdfValue, x + 5, y + 25);
      }
    });
  };

  useEffect(() => {
    if (pdfLoaded) {
      drawCanvas();
    }
  }, [pdfLoaded, fields]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPdfLoaded(true);
    
    // Set field positions based on PDF dimensions
    setTimeout(() => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        const pdfElement = container.querySelector('.react-pdf__Page');
        if (pdfElement) {
          const rect = pdfElement.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          
          // Update field positions based on actual PDF location
          setFields(prevFields => prevFields.map((field, index) => {
            const positions = [
              { x: rect.width * 0.52, y: rect.height * 0.26 }, // area
              { x: rect.width * 0.75, y: rect.height * 0.26 }, // loss
              { x: rect.width * 0.52, y: rect.height * 0.35 }, // date
            ];
            
            return {
              ...field,
              position: {
                ...field.position,
                x: positions[index].x,
                y: positions[index].y,
              }
            };
          }));
        }
      }
    }, 100);
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Check if click is on any field
    const clickedField = fields.find(field => {
      const { x: fx, y: fy, width, height } = field.position;
      return x >= fx && x <= fx + width && y >= fy && y <= fy + height;
    });

    if (clickedField && (clickedField.status === 'mismatch' || clickedField.status === 'partial')) {
      setEditingField(clickedField.id);
      setEditValue(clickedField.pdfValue);
      setEditPosition({ x: clickedField.position.x, y: clickedField.position.y + clickedField.position.height + 10 });
    }
  };

  const handleSave = () => {
    if (editingField) {
      setFields(fields.map(f =>
        f.id === editingField
          ? { ...f, pdfValue: editValue, status: 'correct', isCorrected: true }
          : f
      ));
      setEditingField(null);
      setEditValue('');
      setEditPosition(null);
    }
  };

  const handleCancel = () => {
    setEditingField(null);
    setEditValue('');
    setEditPosition(null);
  };

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: '#d4dce6' }}>
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between" style={{ backgroundColor: '#b8c5d6' }}>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Review Dashboard
        </button>
        <div className="text-base font-semibold text-gray-800">
          Canvas PDF Editor
        </div>
      </div>

      {/* PDF Viewer Container */}
      <div className="flex-1 overflow-auto p-8 flex items-center justify-center">
        <div ref={containerRef} className="relative w-full max-w-5xl">
          {/* PDF Document */}
          <div className="bg-white shadow-lg">
            <Document
              file={samplePdf}
              onLoadSuccess={onDocumentLoadSuccess}
              className="w-full"
            >
              <Page 
                pageNumber={pageNumber} 
                scale={scale}
                className="w-full"
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            </Document>
          </div>

          {/* Canvas Overlay */}
          <canvas
            ref={canvasRef}
            width={800}
            height={1000}
            onClick={handleCanvasClick}
            className="absolute top-0 left-0 w-full h-full cursor-pointer"
            style={{ pointerEvents: 'auto' }}
          />
        </div>
      </div>

      {/* Edit Popup */}
      {editingField && editPosition && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={handleCancel}
          />

          {/* Edit Popup */}
          <div
            className="fixed z-50 bg-white rounded-lg shadow-2xl p-6 w-96"
            style={{
              left: `${Math.max(20, Math.min(editPosition.x, window.innerWidth - 400))}px`,
              top: `${Math.max(20, Math.min(editPosition.y, window.innerHeight - 350))}px`,
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Edit {fields.find(f => f.id === editingField)?.label}
              </h3>
              <button
                onClick={handleCancel}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">PDF Value (Extracted):</label>
                <div className="bg-gray-100 border-2 border-gray-300 rounded-lg px-3 py-2.5 text-sm font-mono text-gray-900">
                  {fields.find(f => f.id === editingField)?.pdfValue}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Database Value:</label>
                <div className="bg-green-50 border-2 border-green-500 rounded-lg px-3 py-2.5 text-sm font-mono text-green-900 font-bold">
                  {fields.find(f => f.id === editingField)?.dbValue}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Enter Corrected Value:</label>
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full px-3 py-2.5 border-2 border-blue-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono"
                  placeholder="Type corrected value"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
