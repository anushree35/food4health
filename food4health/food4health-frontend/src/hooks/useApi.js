/**
 * Custom React Hooks for API Data Fetching
 * 
 * These hooks encapsulate common data fetching patterns:
 * - Loading states
 * - Error handling
 * - Data caching
 * - Refetch capabilities
 * 
 * Using custom hooks keeps components clean and focused on rendering,
 * while centralizing data fetching logic for consistency.
 */

import { useState, useEffect, useCallback } from 'react';
import { inventoryApi, analyticsApi, donorsApi, ApiError } from '../services/api';

/**
 * Generic hook for fetching data from an API
 * 
 * @param {Function} fetchFn - Async function that fetches data
 * @param {Array} deps - Dependencies that trigger refetch
 * @returns {Object} { data, loading, error, refetch }
 */
export function useApiData(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      const message = err instanceof ApiError 
        ? err.message 
        : 'An unexpected error occurred';
      setError(message);
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);
  
  useEffect(() => {
    fetchData();
  }, deps);
  
  return { data, loading, error, refetch: fetchData };
}

/**
 * Hook for managing inventory data
 * 
 * Provides inventory list and CRUD operations with automatic
 * state updates after mutations.
 */
export function useInventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await inventoryApi.getAll();
      setInventory(data);
    } catch (err) {
      setError(err.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);
  
  const addItem = async (item) => {
    const newItem = await inventoryApi.create(item);
    setInventory(prev => [...prev, newItem]);
    return newItem;
  };
  
  const updateItem = async (id, updates) => {
    const updated = await inventoryApi.update(id, updates);
    setInventory(prev => prev.map(item => 
      item.item_id === id ? updated : item
    ));
    return updated;
  };
  
  const deleteItem = async (id) => {
    await inventoryApi.delete(id);
    setInventory(prev => prev.filter(item => item.item_id !== id));
  };
  
  return {
    inventory,
    loading,
    error,
    refetch: fetchInventory,
    addItem,
    updateItem,
    deleteItem,
  };
}

/**
 * Hook for analytics dashboard data
 * 
 * Fetches all analytics data in parallel for efficient loading.
 */
export function useAnalytics() {
  const [data, setData] = useState({
    summary: null,
    topItems: [],
    timeline: [],
    categories: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all analytics data in parallel
      const [summary, topItems, timeline, categories] = await Promise.all([
        analyticsApi.getSummary(),
        analyticsApi.getTopItems(),
        analyticsApi.getPatientsTimeline(),
        analyticsApi.getInventoryByCategory(),
      ]);
      
      setData({ summary, topItems, timeline, categories });
    } catch (err) {
      setError(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);
  
  return { ...data, loading, error, refetch: fetchAnalytics };
}

/**
 * Hook for donor management
 */
export function useDonors() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const fetchDonors = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await donorsApi.getAll();
      setDonors(data);
    } catch (err) {
      setError(err.message || 'Failed to load donors');
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchDonors();
  }, [fetchDonors]);
  
  const addDonor = async (donor) => {
    const newDonor = await donorsApi.create(donor);
    setDonors(prev => [...prev, newDonor]);
    return newDonor;
  };
  
  return {
    donors,
    loading,
    error,
    refetch: fetchDonors,
    addDonor,
  };
}
