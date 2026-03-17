import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import LoginModal from './LoginModal';

export const SaveResultPrompt = ({ 
  toolName, 
  toolSlug, 
  resultData, 
  files = [], 
  inputData = {},
  onSaveSuccess 
}) => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSaveResult = async () => {
    setSaving(true);
    try {
      // This would be called after user logs in
      // The actual save would happen in the tool component
      onSaveSuccess?.();
    } catch (error) {
      console.error('Failed to save result:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-600 text-lg">💾</span>
            </div>
          </div>
          <div className="ml-3 flex-1">
            <h3 className="text-green-800 font-medium">
              Save your {toolName} result?
            </h3>
            <p className="text-green-700 text-sm mt-1">
              Login to save this result to your account and access it later from any device.
            </p>
            <div className="mt-3 flex space-x-2">
              <Button 
                size="sm" 
                onClick={() => setShowLoginModal(true)}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Login & Save'}
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={onSaveSuccess}
              >
                Skip
              </Button>
            </div>
          </div>
        </div>
      </div>

      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleSaveResult}
      />
    </>
  );
};