const { env } = require('../config/env');
const { getContract } = require('../config/contract');
const Credential = require('../models/Credential');

const POLL_INTERVAL_MS = 10_000;
const MAX_BLOCK_RANGE = 9;

function decodeTokenMetadata(tokenUri) {
  if (!tokenUri || !tokenUri.startsWith('data:application/json;base64,')) {
    return {};
  }

  const base64Data = tokenUri.split(',')[1];
  const jsonString = Buffer.from(base64Data, 'base64').toString('utf8');
  return JSON.parse(jsonString);
}

async function syncLockedEvent(contract, tokenId) {
  const tokenIdString = tokenId.toString();
  const [tokenUri, owner] = await Promise.all([
    contract.tokenURI(tokenId),
    contract.ownerOf(tokenId),
  ]);

  const metadata = decodeTokenMetadata(tokenUri);

  await Credential.findOneAndUpdate(
    { tokenId: tokenIdString, contractAddress: env.contractAddress.toLowerCase() },
    {
      tokenId: tokenIdString,
      owner: owner.toLowerCase(),
      name: metadata.name || `Skill #${tokenIdString}`,
      description: metadata.description || '',
      issuer: metadata.issuer || '',
      issuerWallet: metadata.issuerWallet || '',
      dateIssued: metadata.dateIssued ? new Date(metadata.dateIssued) : new Date(),
      verified: metadata.verified !== false,
      icon: metadata.icon || '*',
      contractAddress: env.contractAddress.toLowerCase(),
      tokenUri,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function startCredentialIndexer() {
  const contract = getContract();
  if (!contract) {
    console.warn('SEPOLIA_RPC_URL or CONTRACT_ADDRESS is missing. Credential indexer is disabled.');
    return;
  }

  console.log('Starting credential indexer...');

  let lastScannedBlock = null;

  async function pollLockedEvents() {
    const latestBlock = await contract.runner.provider.getBlockNumber();
    const defaultStartBlock = Math.max(0, latestBlock - MAX_BLOCK_RANGE);
    const fromBlock = lastScannedBlock === null
      ? (env.contractDeployBlock ?? defaultStartBlock)
      : lastScannedBlock + 1;
    const toBlock = Math.min(latestBlock, fromBlock + MAX_BLOCK_RANGE);

    if (fromBlock > toBlock) {
      return;
    }

    const events = await contract.queryFilter(contract.filters.Locked(), fromBlock, toBlock);
    for (const event of events) {
      await syncLockedEvent(contract, event.args[0]);
    }

    lastScannedBlock = toBlock;
  }

  const safePoll = async () => {
    try {
      await pollLockedEvents();
    } catch (error) {
      console.warn(`[Indexer] Poll skipped: ${error.shortMessage || error.message}`);
    }
  };

  await safePoll();
  setInterval(safePoll, POLL_INTERVAL_MS);
}

module.exports = { startCredentialIndexer };
