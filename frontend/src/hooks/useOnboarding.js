import { useState, useCallback } from 'react';
import { onboardingAPI } from '../services/api';

export const useOnboarding = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [digitalSelfId, setDigitalSelfId] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  const startOnboarding = useCallback(async (userId, language = 'ar') => {
    setLoading(true);
    setError(null);
    try {
      const data = await onboardingAPI.start(userId, language);
      
      setDigitalSelfId(data.digital_self_id);
      setSessionId(data.session_id);
      setProgress(data.progress);
      setIsComplete(data.is_complete);
      
      return data;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const submitAnswer = useCallback(async (questionId, answer) => {
    if (!digitalSelfId) {
      throw new Error('No active onboarding session');
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await onboardingAPI.submit(digitalSelfId, questionId, answer, sessionId);
      
      setProgress(data.progress);
      setIsComplete(data.is_complete);
      
      return data;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [digitalSelfId, sessionId]);

  const getProgress = useCallback(async () => {
    if (!digitalSelfId) {
      throw new Error('No active onboarding session');
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await onboardingAPI.progress(digitalSelfId);
      
      setProgress(data.answered);
      setIsComplete(data.is_complete);
      
      return data;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [digitalSelfId]);

  return {
    loading,
    error,
    progress,
    isComplete,
    digitalSelfId,
    sessionId,
    startOnboarding,
    submitAnswer,
    getProgress,
  };
};