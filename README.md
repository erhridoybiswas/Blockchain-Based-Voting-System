# Blockchain-Based Voting System

## Overview
A blockchain-based voting system built with Solidity and Hardhat. This is an educational prototype only.

## Problem Statement
Traditional digital voting systems rely on centralized databases that can be manipulated or fail. This project explores how blockchain can provide tamper-evident, auditable election records.

## Project Scope
- Admin-controlled election
- Candidate registration
- Voter registration
- One vote per wallet
- Automatic vote counting
- Event logging
- Demo frontend (no real wallet)

## Educational Disclaimer
This project is not suitable for real governmental or public elections. It uses dummy data and does not include privacy, identity verification, or coercion resistance.

## Objectives
- Enforce election rules with smart contracts
- Prevent double voting
- Provide transparent vote counting
- Create a functioning demo dApp

## Blockchain Concepts Used
- Solidity
- Smart contracts
- Mappings
- Structs
- Events
- Modifiers
- Access control
- Election state management

## Actors
- Admin
- Voter
- Candidate

## Architecture
- Frontend: HTML/CSS/JS demo
- Smart Contract: Solidity
- Testing: Hardhat
- Local blockchain: Hardhat node

## Election Lifecycle
NOT_STARTED → ACTIVE → ENDED

## Candidate Registration
Admin adds candidates before election starts.

## Voter Registration
Admin registers voter wallet addresses before election starts.

## Voting Logic
Registered voter calls `vote(candidateId)`. Contract checks eligibility, election state, and prevents double voting.

## Double-Voting Prevention
`mapping(address => bool) hasVoted` ensures each registered address can vote only once.

## Result Calculation
Smart contract automatically updates vote counts. `getWinner()` returns winner after election ends.

## Technology Stack
- Solidity 0.8.20
- Hardhat
- Ethers.js
- HTML/CSS/JS
- Chart.js

## Smart Contract Functions
- `addCandidate`
- `registerVoter`
- `registerMultipleVoters`
- `startElection`
- `endElection`
- `vote`
- `getCandidate`
- `getAllCandidates`
- `getWinner`
- `getElectionStatus`

## Events
- `CandidateAdded`
- `VoterRegistered`
- `ElectionStarted`
- `VoteCast`
- `ElectionEnded`

## Security Controls
- Admin-only functions
- Zero address validation
- Duplicate voter prevention
- Election state checks
- Double-vote prevention
- Invalid candidate prevention

## Privacy Limitations
- Wallet addresses are public
- Transaction timing may leak information
- No identity verification
- No coercion resistance

## Folder Structure
Blockchain-Voting-System/
├── contracts/
├── scripts/
├── test/
├── frontend/
├── screenshots/
├── hardhat.config.js
├── package.json
└── README.md

## Installation
```bash
git clone https://github.com/yourusername/Blockchain-Based-Voting-System.git
cd Blockchain-Based-Voting-System
npm install
npx hardhat compile
npx hardhat test
Results
Contract compiles successfully

All tests pass

Demo frontend displays full voting flow

Limitations
Educational only

No real identity verification

No ballot secrecy

No coercion resistance

Future Improvements
Zero-knowledge proofs

Decentralized identity

Encrypted ballots

Multi-sig admin

Time-locked election end

Learning Outcomes
Solidity smart contract development

Hardhat testing

Access control patterns

Event logging

Frontend integration concepts

Author
Hridoy Biswas