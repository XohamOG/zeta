import { configureChains, createConfig } from 'wagmi'
import { mainnet, polygon, bsc } from 'wagmi/chains'
import { publicProvider } from 'wagmi/providers/public'
import { getDefaultWallets } from '@rainbow-me/rainbowkit'

// ZetaChain configuration
export const zetaChain = {
  id: 7000,
  name: 'ZetaChain Mainnet',
  network: 'zetachain-mainnet',
  nativeCurrency: {
    decimals: 18,
    name: 'ZETA',
    symbol: 'ZETA',
  },
  rpcUrls: {
    public: { http: ['https://zetachain-evm.blockpi.network/v1/rpc/public'] },
    default: { http: ['https://zetachain-evm.blockpi.network/v1/rpc/public'] },
  },
  blockExplorers: {
    default: { name: 'ZetaScan', url: 'https://explorer.zetachain.com' },
  },
}

export const zetaChainAthens = {
  id: 7001,
  name: 'ZetaChain Athens Testnet',
  network: 'zetachain-athens',
  nativeCurrency: {
    decimals: 18,
    name: 'ZETA',
    symbol: 'ZETA',
  },
  rpcUrls: {
    public: { http: ['https://zetachain-athens-evm.blockpi.network/v1/rpc/public'] },
    default: { http: ['https://zetachain-athens-evm.blockpi.network/v1/rpc/public'] },
  },
  blockExplorers: {
    default: { name: 'ZetaScan Testnet', url: 'https://explorer.athens.zetachain.com' },
  },
}

const { chains, publicClient } = configureChains(
  [zetaChainAthens, zetaChain, mainnet, polygon, bsc],
  [publicProvider()]
)

const { connectors } = getDefaultWallets({
  appName: 'ZetaMusic Platform',
  projectId: 'your-project-id', // Get this from WalletConnect
  chains,
})

export const wagmiConfig = createConfig({
  autoConnect: true,
  connectors,
  publicClient,
})

export { chains }
