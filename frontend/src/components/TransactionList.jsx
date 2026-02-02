import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../services/contractService';
import { TransactionSkeleton } from './LoadingSkeleton';
import './TransactionList.css';

const TransactionList = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            setError('');

            if (!window.ethereum) {
                setError('MetaMask not detected');
                setLoading(false);
                return;
            }

            const provider = new ethers.BrowserProvider(window.ethereum);
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

            const currentBlock = await provider.getBlockNumber();
            const fromBlock = Math.max(0, currentBlock - 10000);

            console.log(`Fetching events from block ${fromBlock} to ${currentBlock}`);

            const donationFilter = contract.filters.DonationReceived();
            const donationEvents = await contract.queryFilter(donationFilter, fromBlock, currentBlock);

            const votedFilter = contract.filters.Voted();
            const votedEvents = await contract.queryFilter(votedFilter, fromBlock, currentBlock);

            const allTransactions = [];

            for (const event of donationEvents) {
                const block = await event.getBlock();
                allTransactions.push({
                    id: `donation-${event.transactionHash}-${event.index}`,
                    type: 'donation',
                    from: event.args.donor,
                    to: CONTRACT_ADDRESS,
                    value: ethers.formatEther(event.args.amount),
                    timestamp: block.timestamp,
                    txHash: event.transactionHash,
                    blockNumber: event.blockNumber
                });
            }

            for (const event of votedEvents) {
                const block = await event.getBlock();
                allTransactions.push({
                    id: `vote-${event.transactionHash}-${event.index}`,
                    type: 'vote',
                    from: event.args.voter,
                    to: CONTRACT_ADDRESS,
                    proposalId: Number(event.args.proposalId),
                    timestamp: block.timestamp,
                    txHash: event.transactionHash,
                    blockNumber: event.blockNumber
                });
            }

            allTransactions.sort((a, b) => b.timestamp - a.timestamp);

            const recentTransactions = allTransactions.slice(0, 20);

            console.log(`Found ${recentTransactions.length} transactions`);
            setTransactions(recentTransactions);
        } catch (err) {
            console.error('Error fetching transactions:', err);
            setError('Failed to fetch transaction history. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (timestamp) => {
        const date = new Date(timestamp * 1000);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatAddress = (address) => {
        return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
    };

    const getEtherscanLink = (txHash) => {
        return `https://sepolia.etherscan.io/tx/${txHash}`;
    };

    if (loading) {
        return (
            <div className="transaction-list">
                <div className="transaction-header">
                    <h2>Recent Activity</h2>
                </div>
                <TransactionSkeleton />
            </div>
        );
    }

    if (error) {
        return (
            <div className="transaction-list">
                <div className="transaction-header">
                    <h2>Recent Activity</h2>
                </div>
                <div className="error-message">
                    <span className="error-icon">!</span>
                    <p>{error}</p>
                    <button className="retry-button" onClick={fetchTransactions}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="transaction-list">
            <div className="transaction-header">
                <h2>Recent Activity</h2>
                <button className="refresh-button" onClick={fetchTransactions}>
                    Refresh
                </button>
            </div>

            {transactions.length === 0 ? (
                <div className="no-transactions">
                    <p>No transactions found yet. Be the first to vote or donate!</p>
                </div>
            ) : (
                <div className="transaction-grid">
                    {transactions.map((tx) => (
                        <div
                            key={tx.id}
                            className={`transaction-card ${tx.type}`}
                            onClick={() => window.open(getEtherscanLink(tx.txHash), '_blank')}
                        >
                            <div className="transaction-header-row">
                                <span className={`transaction-type ${tx.type}`}>
                                    {tx.type === 'donation' ? 'Donation' : 'Vote'}
                                </span>
                                <span className="block-number">#{tx.blockNumber}</span>
                            </div>

                            <div className="transaction-details">
                                <div className="detail-row">
                                    <span className="detail-label">From:</span>
                                    <span className="detail-value address" title={tx.from}>
                                        {formatAddress(tx.from)}
                                    </span>
                                </div>

                                {tx.type === 'donation' ? (
                                    <>
                                        <div className="arrow">→</div>

                                        <div className="detail-row value-row">
                                            <span className="detail-label">Amount:</span>
                                            <span className="detail-value amount">{tx.value} ETH</span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="detail-row">
                                        <span className="detail-label">Proposal:</span>
                                        <span className="detail-value">#{tx.proposalId + 1}</span>
                                    </div>
                                )}

                                <div className="detail-row">
                                    <span className="detail-label">Time:</span>
                                    <span className="detail-value date">{formatDate(tx.timestamp)}</span>
                                </div>
                            </div>

                            <div className="view-etherscan">
                                View on Etherscan →
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TransactionList;
