# Skill Ledger

Skill Ledger is a full-stack Web3 credential app for issuing and verifying soulbound skill tokens.

## Apps

- `frontend`: React, Vite, Tailwind
- `backend`: Express API, MongoDB, blockchain event indexer
- `blockchain`: Hardhat, Solidity, OpenZeppelin

## Local Setup

1. Install dependencies in each folder:

```bash
cd blockchain && npm install
cd ../backend && npm install
cd ../frontend && npm install
```

2. Copy env examples:

```bash
cp blockchain/.env.example blockchain/.env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Compile and test contracts:

```bash
cd blockchain
npm run compile
npm test
```

4. Deploy the contract to a testnet:

```bash
npm run deploy:sepolia
```

5. Put the deployed contract address into:

- `backend/.env` as `CONTRACT_ADDRESS`
- `frontend/.env` as `VITE_CONTRACT_ADDRESS`

6. Start the backend:

```bash
cd backend
npm run dev
```

7. Start the frontend:

```bash
cd frontend
npm run dev
```

## Production Hosting Plan

- Frontend: Vercel
- Backend API: Render or Railway
- Database: MongoDB Atlas
- Chain: Sepolia first, then a low-cost production network
- RPC provider: Alchemy Sepolia
- Metadata: IPFS or a pinned metadata service

## Required Production Environment Variables

Backend:

```text
NODE_ENV=production
PORT=5000
CLIENT_ORIGINS=https://your-frontend-domain.com
MONGO_URI=mongodb+srv://...
SEPOLIA_RPC_URL=https://...
CONTRACT_ADDRESS=0x...
```

Frontend:

```text
VITE_CONTRACT_ADDRESS=0x...
VITE_SEPOLIA_RPC_URL=https://...
VITE_API_BASE_URL=https://your-backend-domain.com
```

Blockchain:

```text
SEPOLIA_RPC_URL=https://...
DEPLOYER_PRIVATE_KEY=0x...
```
