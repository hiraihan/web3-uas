import React from 'react';
import './LoadingSkeleton.css';

export const CardSkeleton = () => {
    return (
        <div className="skeleton-card">
            <div className="skeleton-header">
                <div className="skeleton-line skeleton-line-short"></div>
            </div>
            <div className="skeleton-body">
                <div className="skeleton-line skeleton-line-full"></div>
                <div className="skeleton-line skeleton-line-medium"></div>
                <div className="skeleton-line skeleton-line-full"></div>
                <div className="skeleton-line skeleton-line-long"></div>
            </div>
        </div>
    );
};

export const WalletSkeleton = () => {
    return (
        <div className="wallet-skeleton">
            <div className="skeleton-header-section">
                <div className="skeleton-line skeleton-line-medium" style={{ margin: '0 auto 0.5rem' }}></div>
                <div className="skeleton-line skeleton-line-long" style={{ margin: '0 auto' }}></div>
            </div>

            <div className="skeleton-info-cards">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="skeleton-info-card">
                        <div className="skeleton-line skeleton-line-short"></div>
                        <div className="skeleton-line skeleton-line-medium"></div>
                    </div>
                ))}
            </div>

            <div className="skeleton-button"></div>
        </div>
    );
};

export const TransactionSkeleton = () => {
    return (
        <div className="transaction-skeleton-grid">
            {[1, 2, 3].map(i => (
                <CardSkeleton key={i} />
            ))}
        </div>
    );
};

export default { CardSkeleton, WalletSkeleton, TransactionSkeleton };
