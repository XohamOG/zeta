import React from 'react'
import { Link } from 'react-router-dom'
import { Play, Calendar, Users, Zap, Music, Award, Ticket, Globe } from 'lucide-react'

const Home = () => {
  const features = [
    {
      icon: Music,
      title: 'Decentralized Streaming',
      description: 'Stream music with blockchain-verified listen time tracking and artist royalties.'
    },
    {
      icon: Award,
      title: 'Fan Loyalty System',
      description: 'Earn points and NFT badges based on your engagement with artists.'
    },
    {
      icon: Ticket,
      title: 'Priority Event Access',
      description: 'Get early access to concerts and exclusive events based on your fan tier.'
    },
    {
      icon: Globe,
      title: 'Cross-Chain Support',
      description: 'Seamless experience across multiple blockchains powered by ZetaChain.'
    }
  ]

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            The Future of Music is Here
          </h1>
          <p className="text-xl text-gray-600 mt-6 max-w-2xl mx-auto">
            A decentralized music streaming and event booking platform that rewards true fans 
            and connects artists with their most dedicated supporters across multiple blockchains.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            to="/discover"
            className="btn-primary flex items-center space-x-2 text-lg px-8 py-3"
          >
            <Play className="h-5 w-5" />
            <span>Start Listening</span>
          </Link>
          <Link
            to="/events"
            className="btn-secondary flex items-center space-x-2 text-lg px-8 py-3"
          >
            <Calendar className="h-5 w-5" />
            <span>Browse Events</span>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-12">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Revolutionizing Music with Blockchain
          </h2>
          <p className="text-xl text-gray-600 mt-4">
            Experience music like never before with our innovative features
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div key={index} className="card text-center space-y-4 hover:shadow-xl transition-shadow">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <Icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Stats Section */}
      <section className="gradient-bg rounded-2xl p-12 text-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold">10K+</div>
            <div className="text-lg opacity-90">Active Fans</div>
          </div>
          <div>
            <div className="text-4xl font-bold">500+</div>
            <div className="text-lg opacity-90">Artists</div>
          </div>
          <div>
            <div className="text-4xl font-bold">100+</div>
            <div className="text-lg opacity-90">Events Hosted</div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-12">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            How ZetaMusic Works
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
              1
            </div>
            <h3 className="text-xl font-semibold">Listen & Earn</h3>
            <p className="text-gray-600">
              Stream music and automatically earn engagement points. Your listening time is 
              tracked on-chain for transparency and rewards.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
              2
            </div>
            <h3 className="text-xl font-semibold">Level Up</h3>
            <p className="text-gray-600">
              Progress through fan tiers (Bronze, Silver, Gold, Platinum) and earn exclusive 
              NFT badges that prove your dedication.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
              3
            </div>
            <h3 className="text-xl font-semibold">Get Priority Access</h3>
            <p className="text-gray-600">
              Use your fan tier status to get early access to concerts, meet & greets, 
              and exclusive content drops.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center space-y-8 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
          Ready to Join the Revolution?
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Connect your wallet and start earning rewards for your music passion today.
        </p>
        <Link
          to="/discover"
          className="btn-primary text-lg px-8 py-3 inline-flex items-center space-x-2"
        >
          <Zap className="h-5 w-5" />
          <span>Get Started Now</span>
        </Link>
      </section>
    </div>
  )
}

export default Home
