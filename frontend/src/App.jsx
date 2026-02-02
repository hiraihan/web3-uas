import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import WalletConnect from './components/WalletConnect';
import TransactionList from './components/TransactionList';
import VotingPanel from './components/VotingPanel';
import DonationPanel from './components/DonationPanel';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import './App.css';

function App() {
    return (
        <div className="app">
            <header className="app-header">
                <div className="header-content">
                    <h1>Web3 DApp</h1>
                    <p className="header-subtitle">Ethereum Sepolia Integration</p>
                </div>
                <div className="network-badge">
                    <span className="network-dot"></span>
                    Sepolia Testnet
                </div>
            </header>

            <main className="app-main">
                <div className="container">
                    <section className="section">
                        <WalletConnect />
                    </section>

                    <section className="section">
                        <AnalyticsDashboard />
                    </section>

                    <section className="section">
                        <div className="panels-grid">
                            <VotingPanel />
                            <DonationPanel />
                        </div>
                    </section>

                    <section className="section">
                        <TransactionList />
                    </section>
                </div>
            </main>

            <footer className="app-footer">
                <p>DApp by Muhammad Raihan</p>
            </footer>

            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: 'var(--surface-elevated)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-medium)',
                        borderRadius: 'var(--radius-md)',
                        boxShadow: 'var(--shadow-lg)',
                        backdropFilter: 'blur(var(--blur-lg))',
                        padding: '1rem 1.25rem',
                        fontSize: '0.9375rem',
                        fontWeight: '500',
                    },
                    success: {
                        iconTheme: {
                            primary: 'var(--success)',
                            secondary: 'white',
                        },
                        style: {
                            border: '1px solid var(--success)',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: 'var(--error)',
                            secondary: 'white',
                        },
                        style: {
                            border: '1px solid var(--error)',
                        },
                    },
                    loading: {
                        iconTheme: {
                            primary: 'var(--primary)',
                            secondary: 'white',
                        },
                        style: {
                            border: '1px solid var(--primary)',
                        },
                    },
                }}
            />
        </div>
    );
}

export default App;
