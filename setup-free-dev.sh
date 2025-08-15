#!/bin/bash

echo "🎵 Setting up ZetaMusic FREE Development Environment"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if Git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

echo "✅ Node.js and Git are installed"

# Create development environment file
echo "📝 Setting up environment variables..."
if [ ! -f .env ]; then
    cp .env.development .env
    echo "✅ Created .env file from template"
else
    echo "⚠️  .env file already exists"
fi

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Install contract dependencies
echo "📦 Installing contract dependencies..."
cd contracts
npm install
cd ..

echo ""
echo "🎉 FREE Development Environment Setup Complete!"
echo "============================================="
echo ""
echo "💡 NEXT STEPS:"
echo ""
echo "1. Get FREE testnet tokens:"
echo "   🔗 ZetaChain: https://labs.zetachain.com/get-zeta"
echo "   🔗 Ethereum Sepolia: https://sepoliafaucet.com/"
echo "   🔗 Polygon Mumbai: https://faucet.polygon.technology/"
echo ""
echo "2. Update .env file with your test wallet private key"
echo ""
echo "3. Deploy contracts to testnets (FREE):"
echo "   cd contracts"
echo "   npx hardhat run scripts/deploy.js --network zetachain-testnet"
echo ""
echo "4. Start development servers:"
echo "   npm run dev"
echo ""
echo "💰 TOTAL COST: $0.00 (Everything is FREE!)"
echo ""
echo "🔗 Useful Links:"
echo "   📚 ZetaChain Docs: https://www.zetachain.com/docs/"
echo "   🔧 Hardhat Docs: https://hardhat.org/docs"
echo "   ⚛️  React Docs: https://react.dev/"
echo ""
echo "Happy building! 🚀"
