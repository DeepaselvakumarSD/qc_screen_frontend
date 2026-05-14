import React, { useState } from 'react';
import { JobCreation } from './components/JobCreation';
import { JobTable } from './components/JobTable';
import { ReviewDashboard, type ReviewItem } from './components/ReviewDashboard';
import { DocumentCheck } from './components/DocumentCheck';
import { AppLayout, type Screen } from './components/AppLayout';
import { Home } from './components/Home';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [currentJobId, setCurrentJobId] = useState<string>('JOB-1714567890123');
  const [documentReviewItem, setDocumentReviewItem] =
    useState<ReviewItem | null>(null);

  const handleJobCreated = (jobId: string) => {
    setCurrentJobId(jobId);
    setCurrentScreen('listing');
  };

  const handleReviewClick = (jobId: string) => {
    setCurrentJobId(jobId);
    setCurrentScreen('review');
  };

  const handleCheckClick = (reviewItem: ReviewItem) => {
    setDocumentReviewItem(reviewItem);
    setCurrentScreen('document');
  };

  const handleNavigate = (screen: Screen) => {
    setCurrentScreen(screen);
  };

  return (
    <AppLayout currentScreen={currentScreen} onNavigate={handleNavigate}>
      {currentScreen === 'home' && <Home />}

      {currentScreen === 'create' && (
        <div className="py-8">
          <JobCreation onJobCreated={handleJobCreated} />
        </div>
      )}

      {currentScreen === 'listing' && (
        <JobTable
          jobId={currentJobId}
          onReviewClick={handleReviewClick}
        />
      )}

      {currentScreen === 'review' && (
        <ReviewDashboard
          jobId={currentJobId}
          onCheckClick={handleCheckClick}
          onBack={() => setCurrentScreen('listing')}
        />
      )}

      {currentScreen === 'document' && documentReviewItem && (
        <DocumentCheck
          reviewItem={documentReviewItem}
          onBack={() => {
            setDocumentReviewItem(null);
            setCurrentScreen('review');
          }}
        />
      )}
    </AppLayout>
  );
}






