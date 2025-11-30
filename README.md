# Life 3D Editor - Blockchain Backend

A complete blockchain backend for the Life 3D Editor, enabling users to mint their 3D objects and scenes as NFTs on Base Sepolia, with IPFS storage integration.

## 🌟 Features

- **Smart Contracts**: ERC-721 NFTs for objects and scenes with versioning and provenance tracking
- **IPFS Storage**: Decentralized storage for 3D models (GLB) and scene data via NFT.Storage
- **Web3 Integration**: MetaMask wallet connection and blockchain interactions
- **NFT Library**: View and manage your minted objects and scenes
- **Scene Reconstruction**: Load scenes from blockchain and IPFS back into the editor

## 📁 Project Structure

```
life_project/
├── life/                      # Frontend (React + Three.js)
│   ├── src/
│   │   ├── components/
│   │   │   ├── WalletConnect.jsx
│   │   │   ├── PublishPanel.jsx
│   │   │   ├── NFTLibrary.jsx
│   │   │   └── ...
│   │   ├── services/
│   │   │   └── blockchainService.js
│   │   ├── utils/
│   │   │   ├── glbExporter.js
│   │   │   └── sceneSerializer.js
│   │   └── config/
│   │       └── web3Config.js
│   └── package.json
│
└── life_backend/              # Backend (Hardhat + Smart Contracts)
    ├── contracts/
    │   ├── ObjectNFT.sol
    │   ├── SceneNFT.sol
    │   └── Registry.sol
    ├── scripts/
    │   └── deploy.js
    ├── services/
    │   ├── ipfsService.js
    │   └── metadataGenerator.js
    └── hardhat.config.js
```

## 🚀 Quick Start

### Prerequisites

- Node.js v18+ and npm
- MetaMask browser extension
- Base Sepolia testnet ETH (get from [Coinbase Faucet](https://www.coinbase.com/faucets/base-ethereum-goerli-faucet))
- NFT.Storage API key (get from [nft.storage](https://nft.storage))

### Backend Setup

1. **Install dependencies**:
   ```bash
   cd life_backend
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env and add your private key and API keys
   ```

3. **Compile contracts**:
   ```bash
   npm run compile
   ```

4. **Deploy to Base Sepolia**:
   ```bash
   npm run deploy:sepolia
   ```

5. **Save contract addresses**: After deployment, copy the contract addresses from the output.

### Frontend Setup

1. **Install dependencies**:
   ```bash
   cd life
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env and add:
   # - NFT.Storage API key
   # - Contract addresses from deployment
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**: Navigate to `http://localhost:5173`

## 🔧 Configuration

### Backend (.env)

```env
PRIVATE_KEY=your_wallet_private_key
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
BASESCAN_API_KEY=your_basescan_api_key
NFT_STORAGE_API_KEY=your_nft_storage_api_key
```

### Frontend (.env)

```env
VITE_NFT_STORAGE_API_KEY=your_nft_storage_api_key
VITE_REGISTRY_ADDRESS=0x...
VITE_OBJECT_NFT_ADDRESS=0x...
VITE_SCENE_NFT_ADDRESS=0x...
```

## 📝 Smart Contracts

### ObjectNFT.sol
- ERC-721 NFT for 3D objects
- Stores IPFS CID for GLB file and metadata
- Versioning system for object updates
- Provenance tracking (creator, timestamp)

### SceneNFT.sol
- ERC-721 NFT for 3D scenes
- References multiple ObjectNFTs
- Stores scene JSON on IPFS
- Thumbnail support

### Registry.sol
- Central registry for contract addresses
- Tracks global statistics
- Manages approved object types

## 🎨 Usage

### Publishing an Object

1. Create a 3D object in the editor
2. Select the object
3. Connect your wallet (top right)
4. Click "Publish Object"
5. Approve IPFS upload
6. Approve MetaMask transaction
7. Wait for confirmation

### Publishing a Scene

1. Create a scene with multiple objects
2. Connect your wallet
3. Click "Publish Scene"
4. Approve IPFS upload
5. Approve MetaMask transaction
6. Wait for confirmation

### Loading a Scene

1. Click "My NFTs" button
2. Switch to "Scenes" tab
3. Click "Load Scene" on any scene
4. Scene will be reconstructed in the editor

## 🧪 Testing

### Test Smart Contracts

```bash
cd life_backend
npm test
```

### Deploy to Local Hardhat Network

```bash
# Terminal 1: Start local node
npm run node

# Terminal 2: Deploy contracts
npm run deploy:local
```

## 📚 Architecture

### Object Publishing Flow

```
User creates object → Export to GLB → Upload to IPFS → Generate metadata → 
Upload metadata to IPFS → Mint ObjectNFT → Transaction confirmed
```

### Scene Publishing Flow

```
User creates scene → Serialize to JSON → Upload to IPFS → Generate thumbnail → 
Upload thumbnail to IPFS → Generate metadata → Upload metadata → 
Mint SceneNFT → Transaction confirmed
```

### Scene Loading Flow

```
User selects scene NFT → Fetch metadata from blockchain → 
Fetch scene JSON from IPFS → Deserialize → Load into editor
```

## 🔗 Useful Links

- **Base Sepolia Explorer**: https://sepolia.basescan.org
- **Base Sepolia Faucet**: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
- **NFT.Storage**: https://nft.storage
- **Base Documentation**: https://docs.base.org

## 🛠️ Development

### Contract Verification

After deployment, verify contracts on BaseScan:

```bash
npx hardhat verify --network baseSepolia <CONTRACT_ADDRESS>
```

### Update Contract ABIs

If you modify contracts, update the ABIs in `life/src/config/web3Config.js`.

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.

## ⚠️ Important Notes

- This is deployed on **Base Sepolia testnet** - for testing only
- Keep your private keys secure and never commit them
- Gas fees are required for all transactions (even on testnet)
- IPFS uploads may take a few seconds to propagate
- Always test on testnet before mainnet deployment

## 🐛 Troubleshooting

### "Wrong network" error
- Make sure MetaMask is connected to Base Sepolia
- Click "Switch to Base Sepolia" button in the app

### "Insufficient funds" error
- Get testnet ETH from the Base Sepolia faucet

### IPFS upload fails
- Check your NFT.Storage API key
- Ensure you have an active internet connection

### Transaction fails
- Check you have enough Base Sepolia ETH for gas
- Try increasing gas limit in MetaMask

## 📞 Support

For issues or questions, please open a GitHub issue.
