// api/search.js

export default async function handler(request, response) {
  // Get the search query from the URL (e.g., /api/search?q=cats)
  const searchQuery = request.query.q;
  
  // Get the secret API key from Environment Variables
  const API_KEY = process.env.YOUTUBE_API_KEY;

  if (!searchQuery) {
    return response.status(400).json({ error: 'Search query is required' });
  }

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(searchQuery)}&key=${API_KEY}&type=video&maxResults=10`;

  try {
    const youtubeResponse = await fetch(url);
    const data = await youtubeResponse.json();
    
    // Send the results from YouTube back to the frontend
    response.status(200).json(data);
  } catch (error) {
    console.error('Error fetching from YouTube API:', error);
    response.status(500).json({ error: 'Failed to fetch search results.' });
  }
}