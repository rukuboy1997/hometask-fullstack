import client from './client';
import ENDPOINTS from './endpoints';

export const fetchChain = () => client.get(ENDPOINTS.CHAIN);

export const fetchChainValidity = () => client.get(ENDPOINTS.CHAIN_VALID);

export const fetchStats = () => client.get(ENDPOINTS.STATS);

export const fetchPendingTransactions = () =>
  client.get(ENDPOINTS.TRANSACTIONS_PENDING);

export const fetchAllTransactions = () =>
  client.get(ENDPOINTS.TRANSACTIONS_ALL);

export const addTransaction = (fromAddress, toAddress, amount) =>
  client.post(ENDPOINTS.TRANSACTIONS, { fromAddress, toAddress, amount });

export const mineBlock = (miningRewardAddress = 'miner1') =>
  client.post(ENDPOINTS.MINE, { miningRewardAddress });

export const fetchBalance = (address) =>
  client.get(ENDPOINTS.balance(address));

export const searchTransactions = (filters) => {

  // Backend expects timestamps, convert HTML date inputs

  const params = { ...filters };

  // Convert startDate to timestamp if provided
  if (filters.startDate) {
    params.startDate = new Date(filters.startDate).getTime();
  }

  // Convert endDate to timestamp if provided
  if (filters.endDate) {
    params.endDate = new Date(filters.endDate).getTime();
  }

  return client.get(ENDPOINTS.SEARCH, { params });
};

export const fetchDashboard = () =>
  Promise.all([fetchChain(), fetchStats()]).then(([chainData, statsData]) => ({
    chainData,
    statsData,
  }));
