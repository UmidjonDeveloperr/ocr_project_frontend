import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';

export interface IdCardInfo {
  surname: string;
  name: string;
  patronymic: string;
  date_of_birth: string;
  gender: string;
  date_of_issue: string;
  date_of_expiry: string;
  card_number: string;
  id?: number;
  created_at?: string;
}

export const useIdCard = () => {
  const { accessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extractCardInfo = async (file: File): Promise<IdCardInfo> => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/idcard_extractor/idcard-info', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to extract card information');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to extract card information';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const saveCardInfo = async (cardInfo: IdCardInfo): Promise<IdCardInfo & { id: number; created_at: string }> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/idcard_extractor/save-idcard-info', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cardInfo),
      });

      if (!response.ok) {
        throw new Error('Failed to save card information');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save card information';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getAllCardInfos = async (): Promise<(IdCardInfo & { id: number; created_at: string })[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/idcard_extractor/all-idcard-infos', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch card information');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch card information';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteCardInfo = async (idcardInfoId: number): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/idcard_extractor/delete-idcard-info?idcard_info_id=${idcardInfoId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete card information');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete card information';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    extractCardInfo,
    saveCardInfo,
    getAllCardInfos,
    deleteCardInfo,
    loading,
    error,
  };
};
