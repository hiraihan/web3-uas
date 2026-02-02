import React, { useState, useEffect } from 'react';
import {
    TrendingUp,
    Users,
    Vote,
    DollarSign,
    RefreshCw,
    Trophy,
    BarChart3,
    Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import './AnalyticsDashboard.css';

const API_BASE = import.meta.env.VITE_API_URL;

const AnalyticsDashboard = () => {
    const [stats, setStats] = useState(null);
    const [topDonors, setTopDonors] = useState([]);
    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchAnalytics();

        const interval = setInterval(fetchAnalytics, 60000);
        return () => clearInterval(interval);
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            setError('');

            const [statsRes, donorsRes, proposalsRes] = await Promise.all([
                fetch(`${API_BASE}/stats`),
                fetch(`${API_BASE}/top-donors`),
                fetch(`${API_BASE}/proposals`)
            ]);

            if (!statsRes.ok || !donorsRes.ok || !proposalsRes.ok) {
                throw new Error('Failed to fetch analytics');
            }

            const statsData = await statsRes.json();
            const donorsData = await donorsRes.json();
            const proposalsData = await proposalsRes.json();

            setStats(statsData.data);
            setTopDonors(donorsData.data);
            setProposals(proposalsData.data);
        } catch (err) {
            console.error('Error fetching analytics:', err);
            setError('Failed to load analytics. Make sure backend is running.');
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        const toastId = toast.loading('Refreshing analytics...');

        try {
            const response = await fetch(`${API_BASE}/refresh`, {
                method: 'POST'
            });

            if (!response.ok) throw new Error('Refresh failed');

            toast.success('Analytics refreshed!', { id: toastId });
            await fetchAnalytics();
        } catch (err) {
            toast.error('Failed to refresh', { id: toastId });
        } finally {
            setRefreshing(false);
        }
    };

    const formatAddress = (address) => {
        return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
    };

    if (loading && !stats) {
        return (
            <div className="analytics-dashboard">
                <div className="analytics-header">
                    <div className="header-left">
                        <BarChart3 className="header-icon" size={24} />
                        <h2>Analytics Dashboard</h2>
                    </div>
                </div>
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading analytics...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="analytics-dashboard">
                <div className="analytics-header">
                    <div className="header-left">
                        <BarChart3 className="header-icon" size={24} />
                        <h2>Analytics Dashboard</h2>
                    </div>
                </div>
                <div className="error-message">
                    <span className="error-icon">!</span>
                    <p>{error}</p>
                    <button className="retry-button" onClick={fetchAnalytics}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="analytics-dashboard">
            <div className="analytics-header">
                <div className="header-left">
                    <BarChart3 className="header-icon" size={24} />
                    <div>
                        <h2>Analytics Dashboard</h2>
                        <p className="analytics-subtitle">Real-time insights from blockchain data</p>
                    </div>
                </div>
                <button
                    className={`refresh-button ${refreshing ? 'refreshing' : ''}`}
                    onClick={handleRefresh}
                    disabled={refreshing}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card donations">
                    <div className="stat-icon-wrapper">
                        <DollarSign className="stat-icon-svg" size={24} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Total Donations</span>
                        <span className="stat-value">{stats?.totalDonations || '0.0'} ETH</span>
                    </div>
                </div>

                <div className="stat-card votes">
                    <div className="stat-icon-wrapper">
                        <Vote className="stat-icon-svg" size={24} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Total Votes</span>
                        <span className="stat-value">{stats?.totalVotes || 0}</span>
                    </div>
                </div>

                <div className="stat-card donors">
                    <div className="stat-icon-wrapper">
                        <Users className="stat-icon-svg" size={24} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Unique Donors</span>
                        <span className="stat-value">{stats?.uniqueDonors || 0}</span>
                    </div>
                </div>

                <div className="stat-card voters">
                    <div className="stat-icon-wrapper">
                        <TrendingUp className="stat-icon-svg" size={24} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Unique Voters</span>
                        <span className="stat-value">{stats?.uniqueVoters || 0}</span>
                    </div>
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="analytics-grid">
                {/* Top Donors Leaderboard */}
                <div className="analytics-card">
                    <div className="card-header">
                        <Trophy size={20} />
                        <h3>Top Donors</h3>
                    </div>
                    {topDonors.length === 0 ? (
                        <div className="empty-state">
                            <p>No donations yet</p>
                        </div>
                    ) : (
                        <div className="leaderboard">
                            {topDonors.map((donor, index) => (
                                <div key={donor.address} className="leaderboard-item">
                                    <div className={`rank rank-${index + 1}`}>
                                        {index + 1}
                                    </div>
                                    <div className="donor-info">
                                        <span className="donor-address" title={donor.address}>
                                            {formatAddress(donor.address)}
                                        </span>
                                        <span className="donor-count">
                                            {donor.donations} donation{donor.donations > 1 ? 's' : ''}
                                        </span>
                                    </div>
                                    <div className="donor-amount">{donor.total} ETH</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Proposal Analytics */}
                <div className="analytics-card">
                    <div className="card-header">
                        <Vote size={20} />
                        <h3>Proposal Results</h3>
                    </div>
                    {proposals.length === 0 ? (
                        <div className="empty-state">
                            <p>No proposals yet</p>
                        </div>
                    ) : (
                        <div className="proposals-analytics">
                            {proposals.map((proposal) => (
                                <div key={proposal.id} className="proposal-analytics-item">
                                    <div className="proposal-header">
                                        <span className="proposal-name">Proposal #{proposal.id + 1}</span>
                                        <span className="proposal-percentage">{proposal.percentage}%</span>
                                    </div>
                                    <div className="proposal-description">{proposal.description}</div>
                                    <div className="proposal-bar">
                                        <div
                                            className="proposal-bar-fill"
                                            style={{ width: `${proposal.percentage}%` }}
                                        ></div>
                                    </div>
                                    <div className="proposal-votes">{proposal.voteCount} votes</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {stats?.lastUpdated && (
                <div className="last-updated">
                    <Clock size={14} />
                    Last updated: {new Date(stats.lastUpdated).toLocaleString()}
                </div>
            )}
        </div>
    );
};

export default AnalyticsDashboard;
