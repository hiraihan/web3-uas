import { useState, useEffect } from 'react';
import { ChevronRight, Vote as VoteIcon, RefreshCw, AlertCircle } from 'lucide-react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../services/contractService';
import './VotingPanel.css';

const VotingPanel = () => {
    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [voting, setVoting] = useState(false);
    const [hasVoted, setHasVoted] = useState(false);

    useEffect(() => {
        fetchProposals();
        checkIfVoted();
    }, []);

    const fetchProposals = async () => {
        try {
            setLoading(true);

            if (!window.ethereum) {
                throw new Error('MetaMask not detected');
            }

            const provider = new ethers.BrowserProvider(window.ethereum);
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

            const proposalCount = await contract.getProposalCount();
            const proposalsData = [];

            for (let i = 0; i < Number(proposalCount); i++) {
                const [description, voteCount] = await contract.getProposal(i);
                proposalsData.push({
                    id: i,
                    description,
                    voteCount: Number(voteCount)
                });
            }

            const totalVotes = proposalsData.reduce((sum, p) => sum + p.voteCount, 0);
            proposalsData.forEach(p => {
                p.percentage = totalVotes > 0 ? ((p.voteCount / totalVotes) * 100).toFixed(1) : 0;
            });

            setProposals(proposalsData);
        } catch (err) {
            console.error('Error fetching proposals:', err);
            toast.error('Failed to load proposals');
        } finally {
            setLoading(false);
        }
    };

    const checkIfVoted = async () => {
        try {
            if (!window.ethereum) return;

            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

            const voted = await contract.hasVoted(await signer.getAddress());
            setHasVoted(voted);
        } catch (err) {
            console.error('Error checking vote status:', err);
        }
    };

    const handleVote = async (proposalId) => {
        if (hasVoted) {
            toast.error('You have already voted!');
            return;
        }

        setVoting(true);
        const toastId = toast.loading('Submitting vote...');

        try {
            if (!window.ethereum) {
                throw new Error('MetaMask not detected');
            }

            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

            const tx = await contract.vote(proposalId);
            toast.loading('Waiting for confirmation...', { id: toastId });

            await tx.wait();
            toast.success('Vote submitted successfully!', { id: toastId });

            setHasVoted(true);
            await fetchProposals();
        } catch (err) {
            console.error('Vote error:', err);
            if (err.code === 'ACTION_REJECTED') {
                toast.error('Transaction rejected', { id: toastId });
            } else {
                toast.error(err.message || 'Failed to submit vote', { id: toastId });
            }
        } finally {
            setVoting(false);
        }
    };

    if (loading) {
        return (
            <div className="voting-panel">
                <div className="panel-header">
                    <div className="header-left">
                        <VoteIcon size={20} />
                        <h3>Voting</h3>
                    </div>
                </div>
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading proposals...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="voting-panel">
            <div className="panel-header">
                <div className="header-left">
                    <VoteIcon size={20} />
                    <h3>Voting</h3>
                </div>
                <button className="refresh-button-small" onClick={fetchProposals}>
                    <RefreshCw size={14} />
                </button>
            </div>

            {hasVoted && (
                <div className="vote-notice">
                    <AlertCircle size={16} />
                    <span>You have already voted</span>
                </div>
            )}

            {proposals.length === 0 ? (
                <div className="empty-state">
                    <p>No proposals available</p>
                </div>
            ) : (
                <div className="proposals-list">
                    {proposals.map((proposal) => (
                        <div key={proposal.id} className="proposal-card">
                            <div className="proposal-content">
                                <div className="proposal-title">
                                    Proposal #{proposal.id + 1}
                                </div>
                                <div className="proposal-desc">
                                    {proposal.description}
                                </div>
                                <div className="proposal-stats">
                                    <span className="vote-count">{proposal.voteCount} votes</span>
                                    <span className="vote-percentage">{proposal.percentage}%</span>
                                </div>
                                <div className="vote-progress">
                                    <div
                                        className="vote-progress-fill"
                                        style={{ width: `${proposal.percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                            <button
                                className="vote-button"
                                onClick={() => handleVote(proposal.id)}
                                disabled={voting || hasVoted}
                            >
                                {voting ? 'Voting...' : 'Vote'}
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default VotingPanel;
