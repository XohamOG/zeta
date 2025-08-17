import React, { useState, useEffect } from 'react';
import TicketPurchase from '../components/TicketPurchase';

/**
 * Event Details Page
 * Shows event info + ticket purchase with new payment flow
 */
const EventDetails = () => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Mock event data - in real app, this would come from API
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setEvent({
        id: 'event-001',
        title: 'Taylor Swift - The Eras Tour',
        artist: 'Taylor Swift',
        venue: 'Madison Square Garden',
        date: '2024-06-15',
        time: '19:30',
        price: 85.00,
        description: 'Experience the magic of Taylor Swift\'s biggest tour yet!',
        image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=600&fit=crop',
        totalTickets: 20000,
        availableTickets: 5432,
        saleStartTime: new Date('2024-03-01T10:00:00Z'),
        fanTierAccess: {
          'PLATINUM': '2024-03-01T10:00:00Z',
          'GOLD': '2024-03-01T10:15:00Z',
          'SILVER': '2024-03-01T10:30:00Z',
          'BRONZE': '2024-03-01T11:00:00Z'
        }
      });
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Event Not Found</h1>
          <p className="text-gray-600">The event you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative h-96 bg-gradient-to-r from-purple-900 to-pink-800">
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="relative max-w-7xl mx-auto px-4 h-full flex items-center">
          <div className="text-white">
            <h1 className="text-5xl font-bold mb-2">{event.title}</h1>
            <p className="text-xl opacity-90">{event.venue}</p>
            <p className="text-lg opacity-75">{formatDate(event.date)} • {formatTime(event.time)}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Event Info */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Event Details</h2>
              <p className="text-gray-600 mb-6">{event.description}</p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">📅 Date & Time</h3>
                  <p className="text-gray-600">{formatDate(event.date)}</p>
                  <p className="text-gray-600">{formatTime(event.time)}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">📍 Venue</h3>
                  <p className="text-gray-600">{event.venue}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">🎫 Tickets</h3>
                  <p className="text-gray-600">{event.availableTickets.toLocaleString()} available</p>
                  <p className="text-gray-600">of {event.totalTickets.toLocaleString()} total</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">💰 Price</h3>
                  <p className="text-2xl font-bold text-green-600">${event.price}</p>
                </div>
              </div>
            </div>

            {/* How It Works */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">How Our Fair Queue System Works</h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">1</div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Listen & Earn Fan Status</h4>
                    <p className="text-gray-600">Stream music to build your fan tier: Bronze → Silver → Gold → Platinum</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">2</div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Get Priority Access</h4>
                    <p className="text-gray-600">Higher tiers get earlier ticket access - verified on blockchain!</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">3</div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Pay Normally</h4>
                    <p className="text-gray-600">Use your credit card - no crypto needed!</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">4</div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Get Your Ticket</h4>
                    <p className="text-gray-600">Instant confirmation, blockchain-secured authenticity</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Fan Tier Access Schedule */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Fan Tier Access Schedule</h2>
              <div className="space-y-3">
                {Object.entries(event.fanTierAccess).map(([tier, time]) => {
                  const tierColors = {
                    'PLATINUM': 'bg-gray-800 text-white',
                    'GOLD': 'bg-yellow-500 text-white',
                    'SILVER': 'bg-gray-400 text-white',
                    'BRONZE': 'bg-orange-600 text-white'
                  };
                  
                  return (
                    <div key={tier} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${tierColors[tier]}`}>
                          {tier}
                        </span>
                        <span className="text-gray-600">
                          Sale starts: {new Date(time).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-sm text-gray-500 mt-4">
                * Access times based on your verified listening history and fan engagement
              </p>
            </div>
          </div>

          {/* Ticket Purchase */}
          <div className="md:col-span-1">
            <div className="sticky top-8">
              <TicketPurchase eventId={event.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
