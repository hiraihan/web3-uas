import { useState } from 'react';
import { DollarSign, Send, AlertCircle, RefreshCw } from 'lucide-react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../services/contractService';
import './DonationPanel.css';

const DonationPanel = () => {
    const [amount, setAmount] = useState('');
    const [donating, setDonating] = useState(false);
    const [gasEstimate, setGasEstimate] = useState('');
    const [totalDonations, setTotalDonations] = useState('0.00');

    const quickAmounts = ['0.001', '0.005', '0.01', '0.05'];

    const fetchTotalDonations = async () => {
        try {
            if (!window.ethereum) return;

            const provider = new ethers.BrowserProvider(window.ethereum);
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
            const donations = await contract.getDonations();
            setTotalDonations(ethers.formatEther(donations));
        } catch (err) {
            console.error('Error fetching donations:', err);
        }
    };

    const estimateGas = async (value) => {
        try {
            if (!value || parseFloat(value) <= 0) {
                setGasEstimate('');
                return;
            }

            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

            const gasLimit = await contract.donate.estimateGas({
                value: ethers.parseEther(value)
            });

            const feeData = await provider.getFeeData();
            const gasCost = gasLimit * feeData.gasPrice;
            setGasEstimate(ethers.formatEther(gasCost));
        } catch (err) {
            console.error('Gas estimation error:', err);
            setGasEstimate('');
        }
    };

    const handleAmountChange = async (value) => {
        setAmount(value);
        await estimateGas(value);
    };

    const handleQuickAmount = (quickAmount) => {
        handleAmountChange(quickAmount);
    };

    const handleDonate = async () => {
        if (!amount || parseFloat(amount) <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        setDonating(true);
        const toastId = toast.loading('Processing donation...');

        try {
            if (!window.ethereum) {
                throw new Error('MetaMask not detected');
            }

            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

            const tx = await contract.donate({
                value: ethers.parseEther(amount)
            });

            toast.loading('Waiting for confirmation...', { id: toastId });
            await tx.wait();

            toast.success(`Donated ${amount} ETH successfully!`, { id: toastId });
            setAmount('');
            setGasEstimate('');
            await fetchTotalDonations();
        } catch (err) {
            console.error('Donation error:', err);
            if (err.code === 'ACTION_REJECTED') {
                toast.error('Transaction rejected', { id: toastId });
            } else {
                toast.error(err.message || 'Failed to donate', { id: toastId });
            }
        } finally {
            setDonating(false);
        }
    };

    useState(() => {
        fetchTotalDonations();
    }, []);

    return (
        <div className="donation-panel">
            <div className="panel-header">
                <div className="header-left">
                    <DollarSign size={20} />
                    <h3>Donations</h3>
                </div>
                <button className="refresh-button-small" onClick={fetchTotalDonations}>
                    <RefreshCw size={14} />
                </button>
            </div>

            <div className="total-donations">
                <span className="total-label">Total Donations</span>
                <span className="total-value">{totalDonations} ETH</span>
            </div>

            <div className="donation-form">
                <div className="form-group">
                    <label htmlFor="amount">Amount (ETH)</label>
                    <input
                        id="amount"
                        type="number"
                        step="0.001"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => handleAmountChange(e.target.value)}
                        disabled={donating}
                    />
                </div>

                <div className="quick-amounts">
                    {quickAmounts.map((quickAmount) => (
                        <button
                            key={quickAmount}
                            className="quick-amount-btn"
                            onClick={() => handleQuickAmount(quickAmount)}
                            disabled={donating}
                        >
                            {quickAmount} ETH
                        </button>
                    ))}
                </div>

                {gasEstimate && (
                    <div className="gas-estimate">
                        <AlertCircle size={14} />
                        <span>Estimated gas: ~{parseFloat(gasEstimate).toFixed(6)} ETH</span>
                    </div>
                )}

                <button
                    className="donate-button"
                    onClick={handleDonate}
                    disabled={donating || !amount || parseFloat(amount) <= 0}
                >
                    {donating ? (
                        <>
                            <div className="spinner-small"></div>
                            Donating...
                        </>
                    ) : (
                        <>
                            <Send size={16} />
                            Donate
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default DonationPanel;
