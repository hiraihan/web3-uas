import { useState } from 'react';
import { ethers } from 'ethers';
import { Wallet, LogOut, AlertCircle, CheckCircle, TrendingUp, Vote } from 'lucide-react';
import { getDonations, getVotes } from '../services/contractService';
import './WalletConnect.css';

const WalletConnect = () => {
    const [walletAddress, setWalletAddress] = useState('');
    const [balance, setBalance] = useState('');
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState('');
    const [contractData, setContractData] = useState({
        donations: '',
        votes: 0
    });

    const connectWallet = async () => {
        setIsConnecting(true);
        setError('');

        try {
            if (!window.ethereum) {
                throw new Error('MetaMask not detected. Please install MetaMask extension.');
            }

            const provider = new ethers.BrowserProvider(window.ethereum);
            const accounts = await provider.send('eth_requestAccounts', []);

            if (accounts.length === 0) {
                throw new Error('No account selected. Please try again.');
            }

            const address = accounts[0];
            setWalletAddress(address);

            const balanceWei = await provider.getBalance(address);
            const balanceEth = ethers.formatEther(balanceWei);
            setBalance(parseFloat(balanceEth).toFixed(4) + ' ETH');
            try {
                console.log('Fetching contract data...');
                const donations = await getDonations(provider);
                const votes = await getVotes(provider);
                console.log('Contract data:', { donations, votes });
                setContractData({ donations, votes });
            } catch (contractError) {
                console.error('Contract data error:', contractError);
                console.warn('Contract data unavailable:', contractError.message);
                setContractData({
                    donations: '0.00 ETH',
                    votes: 0
                });
            }

        } catch (err) {
            console.error('Wallet connection error:', err);
            setError(err.message || 'Failed to connect wallet');
        } finally {
            setIsConnecting(false);
        }
    };

    const disconnectWallet = () => {
        setWalletAddress('');
        setBalance('');
        setContractData({ donations: '', votes: 0 });
        setError('');
    };

    const formatAddress = (address) => {
        return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
    };

    if (!walletAddress) {
        return (
            <div className="wallet-connect">
                <div className="wallet-connect-content">
                    <div className="wallet-icon-wrapper">
                        <Wallet size={48} className="wallet-icon" />
                    </div>
                    <div className="wallet-text">
                        <h2>Connect Your Wallet</h2>
                        <p>Connect with MetaMask to interact with the DApp</p>
                    </div>
                    <button
                        className="connect-button"
                        onClick={connectWallet}
                        disabled={isConnecting}
                    >
                        {isConnecting ? (
                            <>
                                <div className="spinner-small"></div>
                                Connecting...
                            </>
                        ) : (
                            <>
                                <Wallet size={20} />
                                Connect Wallet
                            </>
                        )}
                    </button>
                    {error && (
                        <div className="wallet-error">
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="wallet-connected">
            <div className="wallet-connected-header">
                <div className="wallet-status">
                    <CheckCircle size={20} className="status-icon" />
                    <span>Wallet Connected</span>
                </div>
                <button className="disconnect-button" onClick={disconnectWallet}>
                    <LogOut size={16} />
                    Disconnect
                </button>
            </div>

            <div className="wallet-info-grid">
                <div className="info-card wallet-card">
                    <div className="info-label">
                        <Wallet size={16} />
                        Address
                    </div>
                    <div className="info-value" title={walletAddress}>
                        {formatAddress(walletAddress)}
                    </div>
                </div>

                <div className="info-card balance-card">
                    <div className="info-label">
                        <TrendingUp size={16} />
                        Balance
                    </div>
                    <div className="info-value">{balance}</div>
                </div>

                <div className="info-card donations-card">
                    <div className="info-label">
                        <TrendingUp size={16} />
                        Total Donations
                    </div>
                    <div className="info-value">{contractData.donations || '0.00 ETH'}</div>
                </div>

                <div className="info-card votes-card">
                    <div className="info-label">
                        <Vote size={16} />
                        Total Votes
                    </div>
                    <div className="info-value">{contractData.votes || 0}</div>
                </div>
            </div>

            <div className="wallet-notice">
                <AlertCircle size={16} />
                <p><strong>Connected to Smart Contract:</strong> SimpleVoting contract deployed on Sepolia testnet. Vote on proposals or send donations!</p>
            </div>
        </div>
    );
};

export default WalletConnect;
