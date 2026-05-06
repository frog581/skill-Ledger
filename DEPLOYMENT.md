# Deployment Guide

This repo is set up as a monorepo:

- `frontend`: deploy to Vercel
- `backend`: deploy to Render
- `blockchain`: deploy contract separately with Hardhat

## 1. Deploy the Smart Contract

Deploy the contract first and keep the contract address.

Required blockchain env:

```text
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
DEPLOYER_PRIVATE_KEY=0x...
```

After deploy, copy the deployed contract address.

## 2. Deploy Backend on Render

Use the root `render.yaml` blueprint or create a Web Service manually.

Manual settings:

```text
Root Directory: backend
Runtime: Node
Build Command: npm ci
Start Command: npm start
Health Check Path: /health
```

Render environment variables:

```text
NODE_ENV=production
CLIENT_ORIGINS=https://your-vercel-app.vercel.app
MONGO_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/skill-ledger
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
CONTRACT_ADDRESS=0xYourDeployedContractAddress
CONTRACT_DEPLOY_BLOCK=1234567
```

`CONTRACT_DEPLOY_BLOCK` is optional, but recommended so the indexer does not scan from the wrong range.

## 3. Deploy Frontend on Vercel

Import the repo in Vercel and set:

```text
Root Directory: frontend
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm ci
```

Vercel environment variables:

```text
VITE_CONTRACT_ADDRESS=0xYourDeployedContractAddress
VITE_SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
VITE_API_BASE_URL=https://your-render-service.onrender.com
```

The `frontend/vercel.json` file keeps direct links like `/user`, `/issuer`, and `/verifier/12` working after refresh.

## 4. Final CORS Update

After Vercel gives you the production URL, update Render:

```text
CLIENT_ORIGINS=https://your-vercel-app.vercel.app
```

Then redeploy the Render service.

## Smoke Checks

- Backend: open `https://your-render-service.onrender.com/health`
- Frontend: open `/user`
- Issuer: connect issuer wallet on `/issuer`
- Verifier: open `/verifier/0` with a real certificate ID
