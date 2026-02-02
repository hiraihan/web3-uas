const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const CONTRACT_ADDRESS = '0x8a1FF38888B67c2B248AF47927FbA3aD233fCdEd';
const CONTRACT_ABI = [
  {
    "inputs": [],
    "name": "getDonations",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getVotes",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getProposalCount",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "name": "getProposal",
    "outputs": [
      { "internalType": "string", "name": "description", "type": "string" },
      { "internalType": "uint256", "name": "voteCount", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "donor", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "name": "DonationReceived",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "voter", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "proposalId", "type": "uint256" }
    ],
    "name": "Voted",
    "type": "event"
  }
];

const RPC_URLS = [
  'https://ethereum-sepolia-rpc.publicnode.com',
  'https://sepolia.gateway.tenderly.co',
  'https://eth-sepolia.public.blastapi.io',
  'https://rpc2.sepolia.org',
  'https://rpc.sepolia.org'
];

let currentRpcIndex = 0;
let provider = null;
let contract = null;

let analyticsCache = {
  totalDonations: '0',
  totalVotes: 0,
  uniqueDonors: 0,
  uniqueVoters: 0,
  donationHistory: [],
  votingHistory: [],
  topDonors: [],
  proposals: [],
  lastUpdated: null
};

async function initializeProvider() {
  for (let i = 0; i < RPC_URLS.length; i++) {
    try {
      const rpcUrl = RPC_URLS[currentRpcIndex];
      console.log(`🔗 Trying RPC ${currentRpcIndex + 1}/${RPC_URLS.length}: ${rpcUrl}`);

      const testProvider = new ethers.JsonRpcProvider(rpcUrl, null, {
        staticNetwork: true
      });

      const blockPromise = testProvider.getBlockNumber();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 5000)
      );

      await Promise.race([blockPromise, timeoutPromise]);

      console.log(`Connected to RPC ${currentRpcIndex + 1}: ${rpcUrl}`);
      provider = testProvider;
      contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      return true;
    } catch (error) {
      console.log(`Failed RPC ${currentRpcIndex + 1}: ${error.message}`);
      currentRpcIndex = (currentRpcIndex + 1) % RPC_URLS.length;

      if (i === RPC_URLS.length - 1) {
        console.error('All RPC endpoints failed');
        return false;
      }
    }
  }
  return false;
}

async function updateAnalytics() {
  if (!provider || !contract) {
    console.log('Provider not initialized, attempting to connect...');
    const initialized = await initializeProvider();
    if (!initialized) {
      console.error('Cannot update analytics - no RPC connection');
      return;
    }
  }

  try {
    console.log('Updating analytics...');

    const totalDonations = await contract.getDonations();
    const totalVotes = await contract.getVotes();
    const proposalCount = await contract.getProposalCount();
    const currentBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, currentBlock - 10000);

    const donationFilter = contract.filters.DonationReceived();
    const donationEvents = await contract.queryFilter(donationFilter, fromBlock, currentBlock);

    const votedFilter = contract.filters.Voted();
    const votedEvents = await contract.queryFilter(votedFilter, fromBlock, currentBlock);

    const donorMap = new Map();
    const donationHistory = [];

    for (const event of donationEvents) {
      const donor = event.args.donor;
      const amount = parseFloat(ethers.formatEther(event.args.amount));
      const block = await event.getBlock();

      if (!donorMap.has(donor)) {
        donorMap.set(donor, { address: donor, total: 0, count: 0 });
      }
      const donorData = donorMap.get(donor);
      donorData.total += amount;
      donorData.count += 1;

      donationHistory.push({
        donor,
        amount: amount.toFixed(4),
        timestamp: block.timestamp,
        txHash: event.transactionHash
      });
    }

    const topDonors = Array.from(donorMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
      .map(d => ({
        address: d.address,
        total: d.total.toFixed(4),
        donations: d.count
      }));

    const voterSet = new Set();
    const votingHistory = [];

    for (const event of votedEvents) {
      const voter = event.args.voter;
      const proposalId = Number(event.args.proposalId);
      const block = await event.getBlock();

      voterSet.add(voter);
      votingHistory.push({
        voter,
        proposalId,
        timestamp: block.timestamp,
        txHash: event.transactionHash
      });
    }

    const proposals = [];
    for (let i = 0; i < Number(proposalCount); i++) {
      const [description, voteCount] = await contract.getProposal(i);
      proposals.push({
        id: i,
        description,
        voteCount: Number(voteCount)
      });
    }

    analyticsCache = {
      totalDonations: ethers.formatEther(totalDonations),
      totalVotes: Number(totalVotes),
      uniqueDonors: donorMap.size,
      uniqueVoters: voterSet.size,
      donationHistory: donationHistory.slice(0, 50),
      votingHistory: votingHistory.slice(0, 50),
      topDonors,
      proposals,
      lastUpdated: new Date().toISOString()
    };

    console.log(`Analytics updated - ${donorMap.size} donors, ${voterSet.size} voters`);
  } catch (error) {
    console.error('Error updating analytics:', error.message);

    console.log('Attempting to switch RPC...');
    currentRpcIndex = (currentRpcIndex + 1) % RPC_URLS.length;
    provider = null;
    contract = null;
  }
}

app.get('/', (req, res) => {
  res.json({
    message: 'Web3 DApp Backend - Analytics & Stats API',
    version: '2.0.0',
    contract: CONTRACT_ADDRESS,
    network: 'Sepolia Testnet',
    rpcStatus: provider ? 'Connected' : 'Disconnected',
    currentRpc: provider ? RPC_URLS[currentRpcIndex] : 'None',
    endpoints: {
      stats: 'GET /api/stats',
      analytics: 'GET /api/analytics',
      topDonors: 'GET /api/top-donors',
      proposals: 'GET /api/proposals',
      refresh: 'POST /api/refresh'
    }
  });
});

app.get('/api/stats', (req, res) => {
  res.json({
    success: true,
    data: {
      totalDonations: analyticsCache.totalDonations,
      totalVotes: analyticsCache.totalVotes,
      uniqueDonors: analyticsCache.uniqueDonors,
      uniqueVoters: analyticsCache.uniqueVoters,
      proposalCount: analyticsCache.proposals?.length || 0,
      lastUpdated: analyticsCache.lastUpdated
    }
  });
});

app.get('/api/analytics', (req, res) => {
  res.json({
    success: true,
    data: analyticsCache
  });
});

app.get('/api/top-donors', (req, res) => {
  res.json({
    success: true,
    data: analyticsCache.topDonors
  });
});

app.get('/api/proposals', (req, res) => {
  const totalVotes = analyticsCache.proposals?.reduce((sum, p) => sum + p.voteCount, 0) || 0;

  const proposalsWithPercentage = analyticsCache.proposals?.map(p => ({
    ...p,
    percentage: totalVotes > 0 ? ((p.voteCount / totalVotes) * 100).toFixed(1) : '0.0'
  })) || [];

  res.json({
    success: true,
    data: proposalsWithPercentage,
    totalVotes
  });
});

app.post('/api/refresh', async (req, res) => {
  try {
    await updateAnalytics();
    res.json({
      success: true,
      message: 'Analytics refreshed successfully',
      lastUpdated: analyticsCache.lastUpdated
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error refreshing analytics',
      error: error.message
    });
  }
});

app.listen(PORT, async () => {
  console.log('='.repeat(60));
  console.log('📊 Web3 DApp Backend - Analytics & Stats Server');
  console.log('='.repeat(60));
  console.log(`🌐 Server: http://localhost:${PORT}`);
  console.log(`🔗 Contract: ${CONTRACT_ADDRESS}`);
  console.log(`⛓️  Network: Sepolia Testnet`);
  console.log('='.repeat(60));
  console.log('\n📋 Available Endpoints:');
  console.log('  GET  /api/stats       - Quick statistics');
  console.log('  GET  /api/analytics   - Full analytics data');
  console.log('  GET  /api/top-donors  - Top donors leaderboard');
  console.log('  GET  /api/proposals   - Proposals with percentages');
  console.log('  POST /api/refresh     - Manual refresh');
  console.log('='.repeat(60));

  console.log('\n🔄 Initializing RPC connection with fallback...\n');
  const initialized = await initializeProvider();

  if (!initialized) {
    console.error('\n⚠️  WARNING: No RPC connection available');
    console.error('Backend will serve cached data only');
    console.error('Please check your internet connection or try again later\n');
    return;
  }

  console.log('\n🔄 Performing initial analytics update...\n');
  await updateAnalytics();

  setInterval(async () => {
    console.log('\n🔄 Auto-refreshing analytics...');
    await updateAnalytics();
  }, 60000);

  console.log('\n✅ Backend ready and running!\n');
});
