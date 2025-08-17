import { GoogleGenerativeAI } from '@google/generative-ai';
import { promises as fs } from 'fs';
import axios from 'axios';
import FormData from 'form-data';
import path from 'path';

/**
 * Google Gen AI Integration Service for ZetaChain Event Ticketing
 * Generates personalized NFT artwork for fans based on their music listening data
 * and engagement with specific artists
 */
class GoogleAIService {
    constructor() {
        this.genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-pro-vision" });
        this.textModel = this.genAI.getGenerativeModel({ model: "gemini-pro" });
        this.imageGenEndpoint = process.env.IMAGEN_API_ENDPOINT;
        this.nftStorageDir = path.join(process.cwd(), 'generated-nfts');
        
        // Ensure NFT storage directory exists
        this.initializeStorage();
    }

    async initializeStorage() {
        try {
            await fs.mkdir(this.nftStorageDir, { recursive: true });
        } catch (error) {
            console.error('Failed to create NFT storage directory:', error);
        }
    }

    /**
     * Generate personalized fan NFT based on listening data and artist style
     */
    async generateFanNFT(fanData) {
        try {
            const {
                fanAddress,
                artistAddress,
                artistName,
                fanTier,
                listeningHours,
                favoriteGenres,
                topTracks,
                engagementScore,
                concertsAttended,
                merchSpent,
                platformData
            } = fanData;

            console.log(`Generating NFT for fan ${fanAddress} of artist ${artistName}`);

            // Step 1: Analyze fan's music preferences using Gemini Pro
            const personalityProfile = await this.analyzeFanPersonality(fanData);

            // Step 2: Generate art prompt based on analysis
            const artPrompt = await this.createArtPrompt(personalityProfile, fanData);

            // Step 3: Generate the NFT artwork using Imagen
            const artworkBuffer = await this.generateArtwork(artPrompt);

            // Step 4: Create metadata with dynamic attributes
            const metadata = await this.createNFTMetadata(fanData, personalityProfile, artPrompt);

            // Step 5: Save NFT files locally
            const nftFiles = await this.saveNFTFiles(fanAddress, artistAddress, artworkBuffer, metadata);

            // Step 6: Upload to IPFS (optional for production)
            // const ipfsHashes = await this.uploadToIPFS(nftFiles);

            return {
                success: true,
                fanAddress,
                artistAddress,
                artistName,
                fanTier,
                artPrompt,
                personalityProfile,
                metadata,
                files: nftFiles,
                // ipfsHashes, // Uncomment when IPFS integration is added
                generatedAt: new Date().toISOString()
            };

        } catch (error) {
            console.error('Error generating fan NFT:', error);
            return {
                success: false,
                error: error.message,
                fanAddress: fanData.fanAddress,
                artistAddress: fanData.artistAddress
            };
        }
    }

    /**
     * Analyze fan's music personality using Gemini Pro
     */
    async analyzeFanPersonality(fanData) {
        const prompt = `
        Analyze this music fan's personality based on their listening data:

        Fan Tier: ${fanData.fanTier}
        Total Listening Hours: ${fanData.listeningHours}
        Favorite Genres: ${fanData.favoriteGenres.join(', ')}
        Top Tracks: ${fanData.topTracks.slice(0, 5).join(', ')}
        Concerts Attended: ${fanData.concertsAttended}
        Merchandise Spent: $${fanData.merchSpent}
        Engagement Score: ${fanData.engagementScore}

        Platform Activity:
        - Spotify: ${fanData.platformData.spotify?.hours || 0} hours
        - YouTube Music: ${fanData.platformData.youtube?.hours || 0} hours
        - Apple Music: ${fanData.platformData.apple?.hours || 0} hours

        Based on this data, provide a JSON response with:
        {
            "musicPersonality": "description of their music taste personality",
            "fanType": "casual_listener|dedicated_fan|superfan|genre_explorer|concert_goer",
            "aestheticPreferences": ["visual", "style", "preferences"],
            "colorPalette": ["primary", "secondary", "accent", "colors"],
            "visualThemes": ["themes", "that", "represent", "them"],
            "emotionalTone": "energetic|mellow|intense|uplifting|nostalgic",
            "artStyle": "modern|retro|futuristic|organic|geometric",
            "loyaltyLevel": "emerging|growing|dedicated|ultimate"
        }

        Make it detailed and personalized based on the specific listening patterns and engagement.
        `;

        try {
            const result = await this.textModel.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            // Extract JSON from response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            } else {
                // Fallback personality profile
                return this.createFallbackPersonality(fanData);
            }
        } catch (error) {
            console.error('Error analyzing fan personality:', error);
            return this.createFallbackPersonality(fanData);
        }
    }

    /**
     * Create detailed art prompt for NFT generation
     */
    async createArtPrompt(personalityProfile, fanData) {
        const promptGenerationRequest = `
        Create a detailed art generation prompt for a personalized fan NFT with these characteristics:

        Artist: ${fanData.artistName}
        Fan Tier: ${fanData.fanTier} 
        Music Personality: ${personalityProfile.musicPersonality}
        Fan Type: ${personalityProfile.fanType}
        Aesthetic Preferences: ${personalityProfile.aestheticPreferences.join(', ')}
        Color Palette: ${personalityProfile.colorPalette.join(', ')}
        Visual Themes: ${personalityProfile.visualThemes.join(', ')}
        Emotional Tone: ${personalityProfile.emotionalTone}
        Art Style: ${personalityProfile.artStyle}
        Loyalty Level: ${personalityProfile.loyaltyLevel}

        Requirements:
        1. Include music-related elements (sound waves, musical notes, instruments)
        2. Incorporate the fan tier prominently (${fanData.fanTier} badge/crown/symbol)
        3. Use the identified color palette
        4. Reflect the emotional tone and art style
        5. Make it unique and valuable as an NFT
        6. Include subtle artist references without copyright issues
        7. High quality, digital art suitable for 1024x1024 resolution

        Generate a comprehensive art prompt that an AI image generator can use to create this NFT.
        `;

        try {
            const result = await this.textModel.generateContent(promptGenerationRequest);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('Error creating art prompt:', error);
            return this.createFallbackArtPrompt(fanData, personalityProfile);
        }
    }

    /**
     * Generate artwork using Google's Imagen or similar service
     * Note: This is a placeholder - actual Imagen integration would require proper API access
     */
    async generateArtwork(artPrompt) {
        try {
            // For hackathon demo, we'll use a placeholder image generation
            // In production, this would call Google's Imagen API
            
            if (this.imageGenEndpoint) {
                // Actual API call to image generation service
                const response = await axios.post(this.imageGenEndpoint, {
                    prompt: artPrompt,
                    width: 1024,
                    height: 1024,
                    style: "digital_art",
                    quality: "high"
                }, {
                    headers: {
                        'Authorization': `Bearer ${process.env.IMAGEN_API_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    responseType: 'arraybuffer'
                });

                return Buffer.from(response.data);
            } else {
                // Fallback: Create a placeholder NFT image
                return await this.createPlaceholderNFT(artPrompt);
            }
        } catch (error) {
            console.error('Error generating artwork:', error);
            return await this.createPlaceholderNFT(artPrompt);
        }
    }

    /**
     * Create comprehensive NFT metadata
     */
    async createNFTMetadata(fanData, personalityProfile, artPrompt) {
        const metadata = {
            name: `${fanData.artistName} ${fanData.fanTier} Fan Badge`,
            description: `Exclusive ${fanData.fanTier} tier fan NFT for ${fanData.artistName}. This AI-generated artwork represents your unique musical journey and dedication as a verified fan.`,
            image: `fan_nft_${fanData.fanAddress}_${fanData.artistAddress}.png`,
            external_url: `https://zeta-music-events.app/fan/${fanData.fanAddress}/nft`,
            background_color: personalityProfile.colorPalette[0]?.replace('#', '') || 'FF6B6B',
            
            attributes: [
                {
                    trait_type: "Fan Tier",
                    value: fanData.fanTier
                },
                {
                    trait_type: "Artist",
                    value: fanData.artistName
                },
                {
                    trait_type: "Listening Hours",
                    value: fanData.listeningHours,
                    display_type: "number"
                },
                {
                    trait_type: "Concerts Attended",
                    value: fanData.concertsAttended,
                    display_type: "number"
                },
                {
                    trait_type: "Engagement Score",
                    value: fanData.engagementScore,
                    display_type: "number"
                },
                {
                    trait_type: "Music Personality",
                    value: personalityProfile.musicPersonality
                },
                {
                    trait_type: "Fan Type",
                    value: personalityProfile.fanType
                },
                {
                    trait_type: "Emotional Tone",
                    value: personalityProfile.emotionalTone
                },
                {
                    trait_type: "Art Style",
                    value: personalityProfile.artStyle
                },
                {
                    trait_type: "Loyalty Level",
                    value: personalityProfile.loyaltyLevel
                },
                {
                    trait_type: "Generation Date",
                    value: new Date().toISOString().split('T')[0]
                },
                {
                    trait_type: "Platforms Connected",
                    value: Object.keys(fanData.platformData).length,
                    display_type: "number"
                }
            ],

            // Add favorite genres as traits
            ...fanData.favoriteGenres.slice(0, 3).map(genre => ({
                trait_type: "Favorite Genre",
                value: genre
            })),

            // ZetaChain specific metadata
            zeta_metadata: {
                fan_address: fanData.fanAddress,
                artist_address: fanData.artistAddress,
                generated_with: "Google_Gen_AI",
                cross_chain_verified: true,
                multichain_engagement: fanData.engagementScore,
                ai_personality_analysis: personalityProfile
            },

            // AI generation details
            ai_generation: {
                model: "gemini-pro-vision",
                prompt: artPrompt,
                personality_analysis: personalityProfile,
                generation_timestamp: Date.now()
            }
        };

        return metadata;
    }

    /**
     * Save NFT files locally
     */
    async saveNFTFiles(fanAddress, artistAddress, artworkBuffer, metadata) {
        try {
            const filename = `fan_nft_${fanAddress}_${artistAddress}`;
            const imagePath = path.join(this.nftStorageDir, `${filename}.png`);
            const metadataPath = path.join(this.nftStorageDir, `${filename}.json`);

            // Save artwork
            await fs.writeFile(imagePath, artworkBuffer);

            // Save metadata
            await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2));

            return {
                imagePath,
                metadataPath,
                filename
            };
        } catch (error) {
            console.error('Error saving NFT files:', error);
            throw error;
        }
    }

    /**
     * Generate multiple NFT variants for different fan tiers
     */
    async generateFanTierNFTs(artistData, fanDataArray) {
        const results = [];

        for (const fanData of fanDataArray) {
            try {
                const nftResult = await this.generateFanNFT({
                    ...fanData,
                    artistName: artistData.artistName,
                    artistAddress: artistData.artistAddress
                });

                results.push(nftResult);
                
                // Add delay to respect API rate limits
                await this.delay(1000);
            } catch (error) {
                console.error(`Error generating NFT for fan ${fanData.fanAddress}:`, error);
                results.push({
                    success: false,
                    fanAddress: fanData.fanAddress,
                    error: error.message
                });
            }
        }

        return results;
    }

    /**
     * Create event-specific commemorative NFTs
     */
    async generateEventCommemorationNFT(eventData, attendeeData) {
        const eventNFTData = {
            ...attendeeData,
            eventName: eventData.eventName,
            eventDate: eventData.eventDate,
            venue: eventData.venue,
            ticketNumber: attendeeData.ticketNumber,
            commemorativeType: 'event_attendance'
        };

        const personalityProfile = await this.analyzeFanPersonality(attendeeData);

        const eventPrompt = `
        Create a commemorative NFT for a concert attendee:
        
        Event: ${eventData.eventName}
        Artist: ${eventData.artistName}
        Venue: ${eventData.venue}
        Date: ${new Date(eventData.eventDate).toLocaleDateString()}
        Fan Tier: ${attendeeData.fanTier}
        Ticket #: ${attendeeData.ticketNumber}
        
        Style: Concert poster meets digital collectible
        Include: Musical stage elements, venue atmosphere, fan tier badge
        Color scheme: Energetic concert lighting colors
        Mood: Celebratory and memorable
        Resolution: 1024x1024, high quality digital art
        `;

        const artworkBuffer = await this.generateArtwork(eventPrompt);
        
        const commemorativeMetadata = {
            ...await this.createNFTMetadata(eventNFTData, personalityProfile, eventPrompt),
            name: `${eventData.eventName} - ${attendeeData.fanTier} Attendee`,
            description: `Commemorative NFT for attending ${eventData.eventName} at ${eventData.venue}. This AI-generated collectible proves your presence at this exclusive event.`,
            attributes: [
                ...this.createNFTMetadata(eventNFTData, personalityProfile, eventPrompt).attributes,
                {
                    trait_type: "Event Type",
                    value: "Concert Attendance"
                },
                {
                    trait_type: "Venue",
                    value: eventData.venue
                },
                {
                    trait_type: "Event Date",
                    value: new Date(eventData.eventDate).toISOString().split('T')[0]
                },
                {
                    trait_type: "Ticket Number",
                    value: attendeeData.ticketNumber,
                    display_type: "number"
                }
            ]
        };

        const files = await this.saveNFTFiles(
            attendeeData.fanAddress, 
            `${eventData.artistAddress}_event_${eventData.eventId}`,
            artworkBuffer, 
            commemorativeMetadata
        );

        return {
            success: true,
            type: 'event_commemoration',
            eventId: eventData.eventId,
            fanAddress: attendeeData.fanAddress,
            metadata: commemorativeMetadata,
            files,
            generatedAt: new Date().toISOString()
        };
    }

    // Helper methods
    createFallbackPersonality(fanData) {
        const personalities = {
            PLATINUM: { fanType: "superfan", emotionalTone: "intense", artStyle: "modern", loyaltyLevel: "ultimate" },
            GOLD: { fanType: "dedicated_fan", emotionalTone: "uplifting", artStyle: "futuristic", loyaltyLevel: "dedicated" },
            SILVER: { fanType: "concert_goer", emotionalTone: "energetic", artStyle: "geometric", loyaltyLevel: "growing" },
            BRONZE: { fanType: "casual_listener", emotionalTone: "mellow", artStyle: "organic", loyaltyLevel: "emerging" },
            GENERAL: { fanType: "casual_listener", emotionalTone: "nostalgic", artStyle: "retro", loyaltyLevel: "emerging" }
        };

        const tierProfile = personalities[fanData.fanTier] || personalities.GENERAL;

        return {
            musicPersonality: `A ${tierProfile.fanType} who enjoys ${fanData.favoriteGenres.join(' and ')} music`,
            fanType: tierProfile.fanType,
            aestheticPreferences: ["musical", "modern", "vibrant"],
            colorPalette: ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4"],
            visualThemes: ["music waves", "concert energy", "fan dedication"],
            emotionalTone: tierProfile.emotionalTone,
            artStyle: tierProfile.artStyle,
            loyaltyLevel: tierProfile.loyaltyLevel
        };
    }

    createFallbackArtPrompt(fanData, personalityProfile) {
        return `Digital art of a ${fanData.fanTier} tier music fan badge featuring sound waves in ${personalityProfile.colorPalette.join(', ')} colors, ${personalityProfile.artStyle} style, with musical note decorations and ${fanData.artistName} inspired elements, high quality 1024x1024 resolution`;
    }

    async createPlaceholderNFT(artPrompt) {
        // Create a simple placeholder image buffer
        // In a real implementation, this would generate an actual image
        const placeholderData = `Placeholder NFT for: ${artPrompt.substring(0, 100)}...`;
        return Buffer.from(placeholderData);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Batch process NFT generation for multiple fans
     */
    async batchGenerateNFTs(requests) {
        const batchSize = 5;
        const results = [];

        for (let i = 0; i < requests.length; i += batchSize) {
            const batch = requests.slice(i, i + batchSize);
            const batchPromises = batch.map(request => this.generateFanNFT(request));
            
            try {
                const batchResults = await Promise.allSettled(batchPromises);
                results.push(...batchResults.map(result => 
                    result.status === 'fulfilled' ? result.value : { success: false, error: result.reason }
                ));
            } catch (error) {
                console.error('Batch processing error:', error);
            }

            // Rate limiting delay between batches
            if (i + batchSize < requests.length) {
                await this.delay(5000);
            }
        }

        return results;
    }
}

export default GoogleAIService;
