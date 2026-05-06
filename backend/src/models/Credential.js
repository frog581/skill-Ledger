const mongoose = require('mongoose');

const credentialSchema = new mongoose.Schema(
  {
    tokenId: { type: String, required: true, index: true },
    owner: { type: String, required: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    issuer: { type: String, default: '', trim: true },
    issuerWallet: { type: String, default: '', lowercase: true, trim: true },
    dateIssued: { type: Date },
    verified: { type: Boolean, default: true },
    icon: { type: String, default: '*' },
    contractAddress: { type: String, required: true, lowercase: true },
    tokenUri: { type: String, required: true },
  },
  { timestamps: true }
);

credentialSchema.index({ tokenId: 1, contractAddress: 1 }, { unique: true });

module.exports = mongoose.models.Credential || mongoose.model('Credential', credentialSchema);
