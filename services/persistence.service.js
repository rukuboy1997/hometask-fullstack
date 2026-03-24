const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');
const { Blockchain, Block, Transaction } = require('../models/blockchain');

const FILE_PATH = path.join(process.cwd(), 'blockchain.json');

/**
 * Blockchain persistence file format
 *
 * {
 *   "chain": Array<Block>,
 *   "pendingTransactions": Array<Transaction>
 * }
 */

function save(blockchain) {
  try {
    const data = {
      chain: blockchain.chain.map(b => ({
        timestamp: b.timestamp,
        previousHash: b.previousHash,
        hash: b.hash,
        nonce: b.nonce,
        transactions: b.transactions.map(t => ({
          fromAddress: t.fromAddress,
          toAddress: t.toAddress,
          amount: t.amount,
          timestamp: t.timestamp,
          signature: t.signature || '',
        })),
      })),
      pendingTransactions: blockchain.pendingTransactions.map(t => ({
        fromAddress: t.fromAddress,
        toAddress: t.toAddress,
        amount: t.amount,
        timestamp: t.timestamp,
        signature: t.signature || '',
      })),
      difficulty: blockchain.difficulty,
      miningReward: blockchain.miningReward,
    };

    fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));
    logger.info('Blockchain state saved to disk');
  } catch (err) {
    logger.error('Failed to save blockchain state', err);
  }
}

/**
 * Deserialize a saved blockchain JSON into proper Blockchain instance
 */
function deserializeBlockchain(saved) {
  const bc = new Blockchain(saved.difficulty || 2, saved.miningReward || 100);

  bc.chain = (saved.chain || []).map(b => {
    const txs = (b.transactions || []).map(t => {
      const tx = new Transaction(t.fromAddress, t.toAddress, t.amount);
      tx.timestamp = t.timestamp;
      tx.signature = t.signature || '';
      return tx;
    });

    const block = new Block(b.timestamp, txs, b.previousHash || '');
    block.nonce = b.nonce || 0;
    block.hash = b.hash || block.calculateHash();
    return block;
  });

  bc.pendingTransactions = (saved.pendingTransactions || []).map(t => {
    const tx = new Transaction(t.fromAddress, t.toAddress, t.amount);
    tx.timestamp = t.timestamp;
    tx.signature = t.signature || '';
    return tx;
  });

  return bc;
}

function load() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      logger.warn('No persistence file found. Starting fresh.');
      return null;
    }

    const raw = fs.readFileSync(FILE_PATH);
    const data = JSON.parse(raw);

    if (!data.chain || !Array.isArray(data.chain)) {
      logger.warn('Invalid blockchain persistence format. Starting fresh.');
      return null;
    }

    logger.info('Blockchain state loaded from disk');
    return data;
  } catch (err) {
    logger.error('Failed to load blockchain state', err);
    return null;
  }
}

function clear() {
  try {
    if (fs.existsSync(FILE_PATH)) {
      fs.unlinkSync(FILE_PATH);
      logger.info('Blockchain persistence cleared');
    }
  } catch (err) {
    logger.error('Failed to clear persistence file', err);
  }
}

module.exports = {
  save,
  load,
  clear,
  deserializeBlockchain,
};
