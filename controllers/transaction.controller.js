const { blockchain, Transaction } = require('../models');
const { sendSuccess, sendCreated, sendError } = require('../utils/response');
const { isValidAddress, isValidAmount, sanitizeAddress, sanitizeAmount } = require('../utils/validator');
const persistence = require('../services/persistence.service');

const addTransaction = (req, res, next) => {
  try {
    const { fromAddress, toAddress, amount } = req.body;

    if (!isValidAddress(fromAddress) || !isValidAddress(toAddress)) {
      return sendError(res, 'Invalid wallet address format', 400);
    }

    if (!isValidAmount(amount)) {
      return sendError(res, 'Amount must be a positive number', 400);
    }

    const transaction = new Transaction(
      sanitizeAddress(fromAddress),
      sanitizeAddress(toAddress),
      sanitizeAmount(amount)
    );

    blockchain.addTransaction(transaction);
    persistence.save(blockchain);

    sendCreated(res, {
      message: 'Transaction added to pending pool',
      transaction,
    });
  } catch (err) {
    next(err);
  }
};

const getPendingTransactions = (req, res) => {
  sendSuccess(res, {
    pendingTransactions: blockchain.pendingTransactions,
    count: blockchain.pendingTransactions.length,
  });
};

const getAllTransactions = (req, res) => {
  const transactions = blockchain.getAllTransactions();
  sendSuccess(res, { transactions, count: transactions.length });
};

const searchTransactions = (req, res) => {
  try {
    const {
      fromAddress,
      toAddress,
      minAmount,
      maxAmount,
      startDate,
      endDate
    } = req.query;

    if (minAmount && (isNaN(minAmount) || Number(minAmount) < 0)) {
      return sendError(res, 'minAmount must be a positive number', 400);
    }

    if (maxAmount && (isNaN(maxAmount) || Number(maxAmount) < 0)) {
      return sendError(res, 'maxAmount must be a positive number', 400);
    }

    if (startDate && isNaN(startDate)) {
      return sendError(res, 'startDate must be a valid timestamp', 400);
    }

    if (endDate && isNaN(endDate)) {
      return sendError(res, 'endDate must be a valid timestamp', 400);
    }

    let transactions = blockchain.getAllTransactions();

    const results = transactions.filter(tx => {

      if (fromAddress &&
        !(tx.fromAddress || '').toLowerCase().includes(fromAddress.toLowerCase()))
        return false;

      if (toAddress &&
        !(tx.toAddress || '').toLowerCase().includes(toAddress.toLowerCase()))
        return false;

      if (minAmount && tx.amount < Number(minAmount))
        return false;

      if (maxAmount && tx.amount > Number(maxAmount))
        return false;

      if (startDate && tx.timestamp < Number(startDate))
        return false;

      if (endDate && tx.timestamp > Number(endDate))
        return false;

      return true;
    });

    return sendSuccess(res, {
      results,
      count: results.length
    });

  } catch (err) {
    return sendError(res, err.message);
  }
};

module.exports = { addTransaction, getPendingTransactions, getAllTransactions, searchTransactions };
