// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title SimpleVoting
 * @dev Smart contract sederhana untuk voting dan donations
 */
contract SimpleVoting {
    // State variables
    address public owner;
    uint256 public totalVotes;
    uint256 public totalDonations;
    
    // Mapping untuk track voters dan donors
    mapping(address => bool) public hasVoted;
    mapping(address => uint256) public donations;
    
    // Struct untuk menyimpan proposal
    struct Proposal {
        string description;
        uint256 voteCount;
    }
    
    Proposal[] public proposals;
    
    // Events
    event Voted(address indexed voter, uint256 proposalId);
    event DonationReceived(address indexed donor, uint256 amount);
    event ProposalCreated(uint256 proposalId, string description);
    
    // Constructor
    constructor() {
        owner = msg.sender;
        
        // Buat beberapa proposal awal
        proposals.push(Proposal({
            description: "Proposal 1: Improve DApp Features",
            voteCount: 0
        }));
        
        proposals.push(Proposal({
            description: "Proposal 2: Add More Networks",
            voteCount: 0
        }));
    }
    
    // Modifier: hanya owner yang bisa execute
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }
    
    /**
     * @dev Vote untuk proposal tertentu
     * @param proposalId ID proposal yang akan di-vote
     */
    function vote(uint256 proposalId) public {
        require(!hasVoted[msg.sender], "You have already voted");
        require(proposalId < proposals.length, "Invalid proposal ID");
        
        hasVoted[msg.sender] = true;
        proposals[proposalId].voteCount++;
        totalVotes++;
        
        emit Voted(msg.sender, proposalId);
    }
    
    /**
     * @dev Kirim donation ke contract
     */
    function donate() public payable {
        require(msg.value > 0, "Donation must be greater than 0");
        
        donations[msg.sender] += msg.value;
        totalDonations += msg.value;
        
        emit DonationReceived(msg.sender, msg.value);
    }
    
    /**
     * @dev Buat proposal baru (hanya owner)
     * @param description Deskripsi proposal
     */
    function createProposal(string memory description) public onlyOwner {
        proposals.push(Proposal({
            description: description,
            voteCount: 0
        }));
        
        emit ProposalCreated(proposals.length - 1, description);
    }
    
    /**
     * @dev Get total votes (untuk dipanggil dari frontend)
     */
    function getVotes() public view returns (uint256) {
        return totalVotes;
    }
    
    /**
     * @dev Get total donations dalam Wei (untuk dipanggil dari frontend)
     */
    function getDonations() public view returns (uint256) {
        return totalDonations;
    }
    
    /**
     * @dev Get jumlah proposals
     */
    function getProposalCount() public view returns (uint256) {
        return proposals.length;
    }
    
    /**
     * @dev Get detail proposal
     */
    function getProposal(uint256 proposalId) public view returns (string memory description, uint256 voteCount) {
        require(proposalId < proposals.length, "Invalid proposal ID");
        Proposal memory proposal = proposals[proposalId];
        return (proposal.description, proposal.voteCount);
    }
    
    /**
     * @dev Withdraw funds (hanya owner)
     */
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        payable(owner).transfer(balance);
    }
    
    /**
     * @dev Get contract balance
     */
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
