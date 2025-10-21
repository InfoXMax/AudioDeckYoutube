tailwind.config = {
      darkMode: "class",
      theme: {
        extend: {
          colors: {
            "primary": "#ea2a33",
            "background-light": "#f8f9fa",
            "background-dark": "#121212",
            "surface-light": "#ffffff",
            "surface-dark": "#181818",
            "text-light": "#212529",
            "text-dark": "#e5e7eb",
            "text-muted-light": "#6c757d",
            "text-muted-dark": "#9ca3af",
          },
          fontFamily: {
            "display": ["Inter", "sans-serif"]
          },
          borderRadius: {
            "DEFAULT": "0.5rem",
            "lg": "1rem",
            "xl": "1.5rem",
            "full": "9999px"
          },
        },
      },
    }

    // --- APP WIDE CONFIGURATION ---

    
    // --- LOGIN ELEMENTS & LOGIC ---
    const loginScreen = document.getElementById('login-screen');
    const appScreen = document.getElementById('app-screen');
    const usernameInput = document.getElementById('username-input');
    const passwordInput = document.getElementById('password-input');
    const loginButton = document.getElementById('login-button');
    const loginErrorMessage = document.getElementById('login-error-message');
    const logoutButton = document.getElementById('logout-button');

    async function handleLogin() {
    const username = usernameInput.value;
    const password = passwordInput.value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (response.ok && result.success) {
            sessionStorage.setItem('isLoggedIn', 'true');
            loginErrorMessage.textContent = '';
            showAppScreen();
        } else {
            loginErrorMessage.textContent = result.message || 'Invalid username or password.';
        }
    } catch (error) {
        console.error('Login Error:', error);
        loginErrorMessage.textContent = 'An error occurred. Please try again.';
    }
}

    function handleLogout() {
        sessionStorage.removeItem('isLoggedIn');
        window.location.reload();
    }

    function showAppScreen() {
        loginScreen.style.display = 'none';
        appScreen.style.display = 'flex';
        // Initialize the YouTube player API script only after successful login
        if (!window.YT) { 
            var tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            var firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        } else if (!player) {
            // If API is loaded but player not initialized
            onYouTubeIframeAPIReady();
        }
    }

    // Check login status on page load
    document.addEventListener('DOMContentLoaded', () => {
        if (sessionStorage.getItem('isLoggedIn') === 'true') {
            showAppScreen();
        } else {
            loginScreen.style.display = 'flex';
            appScreen.style.display = 'none';
        }
        loginButton.addEventListener('click', handleLogin);
        passwordInput.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') handleLogin();
        });
        logoutButton.addEventListener('click', handleLogout);
    });

    // --- YOUTUBE PLAYER LOGIC ---
    // Note: The rest of the script is the same as before, but it will only be
    // initialized and used after the user has successfully logged in.

    var player;
    var progressInterval;
    var currentVideoData = null;

    function onYouTubeIframeAPIReady() {
      player = new YT.Player('player', {
        height: '1', width: '1',
        events: { 'onReady': onPlayerReady, 'onStateChange': onPlayerStateChange }
      });
    }

    // --- ELEMENT REFERENCES for the main app ---
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    const clearButton = document.getElementById('clear-button');
    const searchResultsContainer = document.getElementById('search-results-container');
    const searchSection = document.getElementById('search-section');
    const playerContainer = document.getElementById('player-container');
    const albumArt = document.getElementById('player-album-art');
    const playerTitle = document.getElementById('player-title');
    const playerChannel = document.getElementById('player-channel');
    const currentTimeEl = document.getElementById('player-current-time');
    const durationEl = document.getElementById('player-duration');
    const progressBar = document.getElementById('player-progress-bar');
    const progressFill = document.getElementById('player-progress-fill');
    const playPauseButton = document.getElementById('player-play-pause-button');
    const playPauseIcon = document.getElementById('player-play-pause-icon');
    const volumeBar = document.getElementById('volume-bar');
    const volumeFill = document.getElementById('volume-fill');
    const themeToggleButton = document.getElementById('theme-toggle-button');
    const themeToggleIcon = document.getElementById('theme-toggle-icon');

    // --- HELPER FUNCTIONS ---
    function formatTime(seconds) {
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60).toString().padStart(2, '0');
        return `${min}:${sec}`;
    }
    
    function extractVideoID(url) {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    }

    function updatePlayerUI(videoData) {
        currentVideoData = videoData;
        if (videoData) {
            const thumbnailUrl = videoData.snippet?.thumbnails?.high?.url || 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
            albumArt.style.backgroundImage = `url('${thumbnailUrl}')`;
            playerTitle.textContent = videoData.snippet?.title || videoData.title || 'Title not available';
            playerChannel.textContent = videoData.snippet?.channelTitle || videoData.author || 'Channel not available';
        } else {
            albumArt.style.backgroundImage = 'url("data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=")';
            playerTitle.textContent = 'Select a song';
            playerChannel.textContent = 'Search to get started';
            currentTimeEl.textContent = '0:00';
            durationEl.textContent = '0:00';
            progressFill.style.width = '0%';
        }
    }


    // --- EVENT LISTENERS & PLAYER LOGIC ---
    function onPlayerReady(event) {
      themeToggleButton.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        themeToggleIcon.textContent = isDark ? 'light_mode' : 'dark_mode';
      });
      searchButton.addEventListener('click', handleSearch);
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
      });
      clearButton.addEventListener('click', () => {
        searchInput.value = '';
        searchResultsContainer.innerHTML = '<div class="flex items-center p-4 text-text-muted-light dark:text-text-muted-dark justify-center"><p>Search results will appear here</p></div>';
      });
      playPauseButton.addEventListener('click', () => {
        if (!player || typeof player.getPlayerState !== 'function') return;
        const playerState = player.getPlayerState();
        if (playerState === YT.PlayerState.PLAYING) {
          player.pauseVideo();
        } else {
          player.playVideo();
        }
      });
      progressBar.addEventListener('click', (e) => {
        if (!player || typeof player.getDuration !== 'function' || player.getDuration() === 0) return;
        const rect = progressBar.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.width;
        const percentage = x / width;
        const duration = player.getDuration();
        player.seekTo(duration * percentage, true);
      });
      volumeBar.addEventListener('click', (e) => {
        if (!player || typeof player.setVolume !== 'function') return;
        const rect = volumeBar.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.width;
        let percentage = Math.round((x / width) * 100);
        if (percentage < 0) percentage = 0;
        if (percentage > 100) percentage = 100;
        player.setVolume(percentage);
        volumeFill.style.width = `${percentage}%`;
      });
    }

    function onPlayerStateChange(event) {
      clearInterval(progressInterval);
      if (event.data == YT.PlayerState.PLAYING) {
        playPauseIcon.textContent = 'pause';
        const duration = player.getDuration();
        durationEl.textContent = formatTime(duration);
        if (!currentVideoData || currentVideoData.id?.videoId !== player.getVideoData().video_id) {
            const videoDataFromPlayer = player.getVideoData();
            const formattedData = { title: videoDataFromPlayer.title, author: videoDataFromPlayer.author, };
            updatePlayerUI(formattedData);
        }
        progressInterval = setInterval(() => {
          if (typeof player.getCurrentTime !== 'function') return;
          const currentTime = player.getCurrentTime();
          const duration = player.getDuration();
          const percentage = duration > 0 ? (currentTime / duration) * 100 : 0;
          progressFill.style.width = `${percentage}%`;
          currentTimeEl.textContent = formatTime(currentTime);
        }, 500);
      } else {
        playPauseIcon.textContent = 'play_arrow';
      }
    }

    async function handleSearch() {
      const userInput = searchInput.value;
      if (!userInput) return;
      const videoId = extractVideoID(userInput);
      if (videoId) {
        searchResultsContainer.innerHTML = '';
        playerContainer.classList.remove('hidden');
        playerContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        currentVideoData = null; 
        updatePlayerUI({ snippet: { title: 'Loading from URL...', channelTitle: '...' } });
        player.loadVideoById(videoId);
      } else {
    searchResultsContainer.innerHTML = '<p class="text-text-muted-light dark:text-text-muted-dark text-center p-4">Searching...</p>';

    // THIS IS THE MODIFIED PART
    const url = `/api/search?q=${encodeURIComponent(userInput)}`; // Use our backend endpoint

    try {
        const response = await fetch(url);
        const data = await response.json();
          if (data.error) {
             console.error('YouTube API Error:', data.error);
             searchResultsContainer.innerHTML = `<p class="text-primary text-center p-4">API Error: ${data.error.message}</p>`;
             return;
          }
          displayResults(data.items);
        } catch (error) {
          console.error('Fetch Error:', error);
          searchResultsContainer.innerHTML = '<p class="text-primary text-center p-4">Error fetching results. Check console.</p>';
        }
      }
    }

    function displayResults(items) {
      searchResultsContainer.innerHTML = '';
      if (!items || items.length === 0) {
        searchResultsContainer.innerHTML = '<p class="text-text-muted-light dark:text-text-muted-dark text-center p-4">No results found.</p>';
        return;
      }
      items.forEach(item => {
        const resultItem = document.createElement('div');
        resultItem.className = 'flex items-center gap-4 p-3 rounded-lg bg-surface-light dark:bg-surface-dark hover:bg-primary/10 transition-colors cursor-pointer group';
        resultItem.innerHTML = `
            <img class="w-20 h-20 object-cover rounded" src="${item.snippet.thumbnails.default.url}" />
            <div class="flex-1 overflow-hidden">
                <p class="text-base font-semibold truncate">${item.snippet.title}</p>
                <p class="text-sm text-text-muted-light dark:text-text-muted-dark">${item.snippet.channelTitle}</p>
            </div>
            <button class="opacity-0 group-hover:opacity-100 transition-opacity">
                <span class="material-symbols-outlined text-primary text-3xl">play_circle</span>
            </button>
        `;
        resultItem.addEventListener('click', () => {
          playerContainer.classList.remove('hidden');
          playerContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          player.loadVideoById(item.id.videoId);
          updatePlayerUI(item);
        });
        searchResultsContainer.appendChild(resultItem);
      });
      searchSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }