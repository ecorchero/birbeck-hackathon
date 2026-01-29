import React from 'react';

interface DisclaimerScreenProps {
  isVisible: boolean;
  onClose: () => void;
}

const DisclaimerScreen: React.FC<DisclaimerScreenProps> = ({ isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content disclaimer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Important Disclaimer</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        
        <div className="modal-body">
          <div className="disclaimer-section">
            <h3>⚠️ Medical Disclaimer</h3>
            <p>
              This application is <strong>NOT</strong> a medical device, breathalyzer, or diagnostic tool. 
              It does not measure blood alcohol content (BAC) or provide medical advice.
            </p>
          </div>

          <div className="disclaimer-section">
            <h3>🚗 Safety First</h3>
            <p>
              <strong>If you have consumed any alcohol, do not drive.</strong> 
              This app cannot determine your actual fitness to drive. The safest choice is always to use alternative transportation.
            </p>
          </div>

          <div className="disclaimer-section">
            <h3>📊 Test Limitations</h3>
            <p>
              These cognitive tests are for informational purposes only. Performance can be affected by fatigue, 
              stress, distraction, or other factors unrelated to alcohol consumption.
            </p>
          </div>

          <div className="disclaimer-section">
            <h3>⚖️ Legal Notice</h3>
            <p>
              This application is not intended to be used as evidence in legal proceedings. 
              Laws regarding impaired driving vary by jurisdiction. Always follow local laws and regulations.
            </p>
          </div>

          <div className="disclaimer-section">
            <h3>🔒 Privacy</h3>
            <p>
              This app does not collect, store, or transmit personal data to external servers. 
              All information is stored locally on your device and can be deleted at any time.
            </p>
          </div>

          <div className="important-notice">
            <p>
              <strong>By using this application, you acknowledge and agree that:</strong>
            </p>
            <ul>
              <li>This is not a substitute for professional medical or legal advice</li>
              <li>You are solely responsible for your decision to drive or not drive</li>
              <li>The creators are not liable for any consequences of your decisions</li>
              <li>If you drank alcohol, you should not drive regardless of test results</li>
            </ul>
          </div>
        </div>

        <div className="modal-footer">
          <button 
            onClick={onClose} 
            className="button primary"
            style={{ width: '100%' }}
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerScreen;