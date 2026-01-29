import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const HomeScreen: React.FC = () => {
  const { userAdmittedConsumption, setUserAdmittedConsumption, startNewSession } = useApp();
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const handleStartCheck = async () => {
    if (userAdmittedConsumption) {
      if (!confirm('Since you\'ve had alcohol, we strongly recommend not driving. Continue anyway?')) {
        return;
      }
    }
    
    setIsStarting(true);
    // Add a small delay for better UX
    setTimeout(() => {
      startNewSession();
      setIsStarting(false);
    }, 500);
  };

  return (
    <div className="screen active">
      {/* Safety Banner - Always Visible */}
      <div className="safety-banner">
        ⚠️ This is NOT a breathalyzer or medical device. Results are not a guarantee. If you drank any alcohol or feel unsure, do not drive.
      </div>

      <div className="p-20">
        {/* Header */}
        <div className="text-center mb-30">
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#2c3e50', marginBottom: '8px' }}>
            No-Drive Check
          </h1>
          <p style={{ fontSize: '16px', color: '#7f8c8d' }}>
            Quick impairment screening
          </p>
        </div>

        {/* Main Content */}
        <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <button
            className={`btn btn-primary btn-large mb-20 ${isStarting ? 'btn:disabled' : ''}`}
            onClick={handleStartCheck}
            disabled={isStarting}
            style={{ marginBottom: '30px' }}
          >
            {isStarting ? 'Starting...' : 'Start Quick Check (3-5 tests)'}
          </button>

          {/* Safety Toggle */}
          <div className="card" style={{ width: '100%', maxWidth: '350px' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <span style={{ fontSize: '16px', color: '#2c3e50', marginRight: '15px' }}>
                I drank alcohol / I'm unsure
              </span>
              <input
                type="checkbox"
                checked={userAdmittedConsumption}
                onChange={(e) => setUserAdmittedConsumption(e.target.checked)}
                style={{ 
                  width: '20px', 
                  height: '20px', 
                  cursor: 'pointer',
                  accentColor: userAdmittedConsumption ? '#e74c3c' : '#3498db'
                }}
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-20">
          <button
            className="btn"
            onClick={() => setShowDisclaimer(true)}
            style={{ 
              background: 'transparent', 
              color: '#3498db', 
              textDecoration: 'underline',
              border: 'none',
              padding: '8px 16px'
            }}
          >
            Why this isn't a BAC test
          </button>
        </div>
      </div>

      {/* Disclaimer Modal */}
      {showDisclaimer && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="card" style={{ maxWidth: '500px', maxHeight: '80vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#2c3e50', marginBottom: '20px' }}>
              Important Safety Information
            </h2>
            
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#34495e', marginBottom: '10px' }}>
                What This App Does
              </h3>
              <ul style={{ color: '#555', lineHeight: '1.6', marginLeft: '20px' }}>
                <li>Provides quick cognitive tests to help you assess your current state</li>
                <li>Takes 60-90 seconds to complete 3-5 randomized mini-games</li>
                <li>Always recommends "don't drive" when impairment is possible</li>
              </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#34495e', marginBottom: '10px' }}>
                What This App Does NOT Do
              </h3>
              <ul style={{ color: '#555', lineHeight: '1.6', marginLeft: '20px' }}>
                <li>It is NOT a breathalyzer or BAC measurement device</li>
                <li>It CANNOT determine if you are "safe to drive"</li>
                <li>It does NOT provide legal protection or medical diagnosis</li>
              </ul>
            </div>

            <div style={{
              backgroundColor: '#f8d7da',
              border: '1px solid #f5c6cb',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#721c24', marginBottom: '10px' }}>
                ⚠️ Critical Warning
              </h3>
              <p style={{ color: '#721c24', lineHeight: '1.6', margin: 0 }}>
                If you have consumed ANY alcohol, do not drive. This app cannot detect impairment with 100% accuracy. Always err on the side of caution.
              </p>
            </div>

            <button
              className="btn btn-primary"
              onClick={() => setShowDisclaimer(false)}
              style={{ width: '100%' }}
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeScreen;