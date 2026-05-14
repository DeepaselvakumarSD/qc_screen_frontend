import React, { useEffect, useMemo, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { ArrowLeft, Save, X } from 'lucide-react';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { ReviewItem } from './ReviewDashboard';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

interface Field {
  id: string;
  label: string;
  value: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence?: number;
}

const SCALE = 1.5;

function getConfidenceBoxStyle(confidence?: number): {
  border: string;
  background: string;
} {
  // If confidence is missing, fall back to red to make it visible.
  if (confidence === undefined || confidence === null) {
    return {
      border: '2px solid rgba(239,68,68,0.9)',
      background: 'rgba(239,68,68,0.08)',
    };
  }

  if (confidence < 0.5) {
    return {
      border: '2px solid rgba(239,68,68,0.9)', // red
      background: 'rgba(239,68,68,0.08)',
    };
  }

  if (confidence <= 0.9) {
    return {
      border: '2px solid rgba(234,179,8,0.95)', // yellow-500-ish
      background: 'rgba(234,179,8,0.12)',
    };
  }

  return {
    border: '2px solid rgba(34,197,94,0.9)', // green
    background: 'rgba(34,197,94,0.10)',
  };
}

function fieldsFromReviewItem(item: ReviewItem): Field[] {
  return [
    {
      id: 'affectedArea',
      label: 'Affected Area',
      value: item.affectedArea.value,
      x: item.affectedArea.position.x,
      y: item.affectedArea.position.y,
      width: item.affectedArea.position.width,
      height: item.affectedArea.position.height,
      confidence: item.affectedArea.confidence,
    },
    {
      id: 'affectedLoss',
      label: 'Affected Loss',
      value: item.affectedLoss.value,
      x: item.affectedLoss.position.x,
      y: item.affectedLoss.position.y,
      width: item.affectedLoss.position.width,
      height: item.affectedLoss.position.height,
      confidence: item.affectedLoss.confidence,
    },
    {
      id: 'dateOfHarvest',
      label: 'Date of Harvest',
      value: item.dateOfHarvest.value,
      x: item.dateOfHarvest.position.x,
      y: item.dateOfHarvest.position.y,
      width: item.dateOfHarvest.position.width,
      height: item.dateOfHarvest.position.height,
      confidence: item.dateOfHarvest.confidence,
    },
  ];
}

export interface DocumentCheckProps {
  reviewItem: ReviewItem;
  onBack?: () => void;
}

export function DocumentCheck({ reviewItem, onBack }: DocumentCheckProps) {
  const initialPdfUrl = useMemo(
    () => reviewItem.docurl?.trim() || '/sampleScreen1.pdf',
    [reviewItem.docurl]
  );

  const [pdfUrl, setPdfUrl] = useState(initialPdfUrl);
  const [useIframeFallback, setUseIframeFallback] = useState(false);
  const [fields, setFields] = useState<Field[]>(() =>
    fieldsFromReviewItem(reviewItem)
  );

  useEffect(() => {
    setPdfUrl(reviewItem.docurl?.trim() || '/sampleScreen1.pdf');
    setUseIframeFallback(false);
    setFields(fieldsFromReviewItem(reviewItem));
  }, [reviewItem]);

  const [editingField, setEditingField] = useState<Field | null>(null);
  const [editValue, setEditValue] = useState('');

  // OPEN EDIT
  const handleEdit = (field: Field) => {
    setEditingField(field);
    setEditValue(field.value);
  };

  // SAVE FIELD VALUE
  const handleSaveField = () => {
    if (!editingField) return;

    setFields(prev =>
      prev.map(field =>
        field.id === editingField.id
          ? { ...field, value: editValue }
          : field
      )
    );

    setEditingField(null);
  };

  // SAVE UPDATED PDF
  const handleSavePdf = async () => {
    try {
      const existingPdfBytes = await fetch(pdfUrl).then(res =>
        res.arrayBuffer()
      );

      const pdfDoc = await PDFDocument.load(existingPdfBytes);

      const page = pdfDoc.getPages()[0];

      const pageHeight = page.getHeight();

      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

      fields.forEach(field => {
        const pdfX = field.x / SCALE;

        const pdfY =
          pageHeight - field.y / SCALE - field.height / SCALE;

        // Cover old text
        page.drawRectangle({
          x: pdfX,
          y: pdfY,
          width: field.width / SCALE,
          height: field.height / SCALE,
          color: rgb(1, 1, 1),
        });

        // Draw updated value
        page.drawText(field.value, {
          x: pdfX + 5,
          y: pdfY + 10,
          size: 12,
          font,
          color: rgb(0, 0, 0),
        });
      });

      const pdfBytes = await pdfDoc.save();

      const blob = new Blob([pdfBytes], {
        type: 'application/pdf',
      });

      const updatedUrl = URL.createObjectURL(blob);

      setPdfUrl(updatedUrl);

      alert('PDF Updated Successfully');
    } catch (error) {
      console.error(error);
      alert('Failed to update PDF');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#e5e7eb',
        padding: '40px 0',
      }}
    >
      {/* TOP BAR */}
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          margin: '0 auto 16px',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#fff',
              color: '#374151',
              border: '1px solid #d1d5db',
              padding: '10px 16px',
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={18} />
            Back to review
          </button>
        )}
        <div style={{ flex: 1 }} />
        {/* <button
          onClick={handleSavePdf}
          disabled={useIframeFallback}
          title={
            useIframeFallback
              ? 'Save is only available when the PDF loads in the built-in viewer'
              : undefined
          }
          style={{
            background: useIframeFallback ? '#9ca3af' : '#16a34a',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '15px',
            fontWeight: 600,
            cursor: useIframeFallback ? 'not-allowed' : 'pointer',
          }}
        >
          <Save size={18} />
          Save PDF
        </button> */}
      </div>

      <div
        style={{
          maxWidth: 960,
          margin: '0 auto 12px',
          padding: '0 16px',
          fontSize: 14,
          color: '#4b5563',
        }}
      >
        <strong>Claim:</strong> {reviewItem.claimNumber} ·{' '}
        <strong>Farmer:</strong> {reviewItem.farmerName}
        {!reviewItem.docurl && (
          <span style={{ color: '#b45309', marginLeft: 8 }}>
            (No docurl in payload — using sample PDF)
          </span>
        )}
      </div>

      {useIframeFallback && (
        <div
          style={{
            maxWidth: 960,
            margin: '0 auto 16px',
            padding: '0 16px',
            fontSize: 13,
            color: '#92400e',
          }}
        >
          PDF could not load in the editor (often due to CORS). Showing embedded
          viewer below; overlays are hidden in this mode.
        </div>
      )}

      {/* PDF CONTAINER */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            background: 'white',
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
          }}
        >
          {useIframeFallback ? (
            <iframe
              title="Claim document"
              src={pdfUrl}
              style={{
                width: 'min(92vw, 918px)',
                height: 800,
                border: 'none',
                display: 'block',
              }}
            />
          ) : (
            <Document
              file={pdfUrl}
              loading={
                <div style={{ padding: 30 }}>Loading PDF...</div>
              }
              onLoadError={(error) => {
                console.error('PDF Error:', error);
                setUseIframeFallback(true);
              }}
            >
              <Page
                pageNumber={1}
                scale={SCALE}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            </Document>
          )}

          {/* OVERLAY FIELDS */}
          {!useIframeFallback &&
            fields.map((field) => {
              const boxStyle = getConfidenceBoxStyle(field.confidence);

              return (
                <div
                  key={field.id}
                  // onClick={() => handleEdit(field)}
                  style={{
                    position: 'absolute',
                    left: field.x,
                    top: field.y,
                    width: field.width,
                    height: field.height,
                    border: boxStyle.border,
                    background: boxStyle.background,
                    cursor: 'pointer',
                    transition: '0.2s',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Value badge in top-right */}
                  <div
                    style={{
                      position: 'absolute',
                      top: -14,
                      right: 0,
                      padding: '2px 6px',
                      fontWeight: 700,
                      fontSize: 12,
                      lineHeight: 1.2,
                      color: 'white',
                      background: '#16a34a',
                      borderRadius: 6,
                      zIndex: 2,
                      pointerEvents: 'none', // click still triggers edit on the rectangle
                    }}
                  >
                    {field.value}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* EDIT MODAL */}
      {editingField && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: 'white',
              width: '420px',
              borderRadius: '12px',
              padding: '24px',
              boxShadow:
                '0 10px 25px rgba(0,0,0,0.2)',
            }}
          >
            {/* HEADER */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <h2
                style={{
                  fontSize: '20px',
                  fontWeight: 700,
                }}
              >
                Edit {editingField.label}
              </h2>

              <X
                size={20}
                style={{ cursor: 'pointer' }}
                onClick={() => setEditingField(null)}
              />
            </div>

            {/* INPUT */}
            <input
              value={editValue}
              onChange={(e) =>
                setEditValue(e.target.value)
              }
              style={{
                width: '100%',
                padding: '26px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '16px',
                marginBottom: '20px',
                boxSizing: 'border-box',
              }}
            />

            {/* ACTIONS */}
            {/* <div
              style={{
                display: 'flex',
                gap: '12px',
              }}
            >
              <button
                onClick={() =>
                  setEditingField(null)
                }
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                onClick={handleSaveField}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#16a34a',
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Save
              </button> */}
            {/* </div> */}
          </div>
        </div>
      )}
    </div>
  );
}