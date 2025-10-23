let currentGameUrl = '';

function startGameFlow(gameUrl) {
  currentGameUrl = gameUrl;
  document.getElementById('modal').classList.remove('hidden');
  document.getElementById('username-step').classList.remove('hidden');
  document.getElementById('profile-step').classList.add('hidden');
  document.getElementById('redirect-step').classList.add('hidden');
  document.getElementById('blank-step').classList.add('hidden');
  document.getElementById('username-input').value = '';
}

async function submitUsername() {
  const username = document.getElementById('username-input').value.trim();
  
  if (!username) {
    alert('Please enter a username!');
    return;
  }

  try {
    const response = await fetch(`https://users.roproxy.com/v1/users/search?keyword=${encodeURIComponent(username)}&limit=10`);
    const data = await response.json();
    
    if (data.data && data.data.length > 0) {
      const exactMatch = data.data.find(user => user.name.toLowerCase() === username.toLowerCase());
      const user = exactMatch || data.data[0];
      await displayUserProfile(user.id, user.name);
    } else {
      alert('Username not found! Please check and try again.');
      displayMockProfile(username);
    }
  } catch (error) {
    console.error('Error fetching username:', error);
    displayMockProfile(username);
  }
}

async function displayUserProfile(userId, username) {
  try {
    const [userResponse, avatarResponse] = await Promise.all([
      fetch(`https://users.roproxy.com/v1/users/${userId}`),
      fetch(`https://thumbnails.roproxy.com/v1/users/avatar-headshot?userIds=${userId}&size=150x150&format=Png`)
    ]);

    if (!userResponse.ok || !avatarResponse.ok) {
      throw new Error('Failed to fetch profile data');
    }

    const userData = await userResponse.json();
    const avatarData = await avatarResponse.json();

    const profilePic = avatarData.data && avatarData.data[0] && avatarData.data[0].imageUrl 
      ? avatarData.data[0].imageUrl 
      : `https://tr.rbxcdn.com/30DAY-AvatarHeadshot-${userId}-150x150-Png-noFilter.png`;
    
    const displayName = userData.displayName || userData.name || username;
    const accountCreated = userData.created 
      ? new Date(userData.created).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })
      : 'Unknown';

    document.getElementById('profile-pic').src = profilePic;
    document.getElementById('profile-pic').onerror = function() {
      this.src = 'https://via.placeholder.com/150/ff69b4/ffffff?text=' + encodeURIComponent(username.charAt(0).toUpperCase());
    };
    
    document.getElementById('display-username').textContent = userData.name || username;
    document.getElementById('display-name').textContent = displayName;
    document.getElementById('account-created').textContent = accountCreated;

    document.getElementById('username-step').classList.add('hidden');
    document.getElementById('profile-step').classList.remove('hidden');
  } catch (error) {
    console.error('Error displaying profile:', error);
    displayMockProfile(username);
  }
}

function displayMockProfile(username) {
  const firstLetter = username.charAt(0).toUpperCase();
  document.getElementById('profile-pic').src = 'https://via.placeholder.com/150/ff69b4/ffffff?text=' + encodeURIComponent(firstLetter);
  document.getElementById('display-username').textContent = username;
  document.getElementById('display-name').textContent = username;
  document.getElementById('account-created').textContent = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  document.getElementById('username-step').classList.add('hidden');
  document.getElementById('profile-step').classList.remove('hidden');
}

function confirmAge(isAbove13) {
  if (isAbove13) {
    document.getElementById('profile-step').classList.add('hidden');
    document.getElementById('redirect-step').classList.remove('hidden');

    let countdown = 3;
    const countdownElement = document.getElementById('countdown');
    
    const interval = setInterval(() => {
      countdown--;
      countdownElement.textContent = countdown;
      
      if (countdown <= 0) {
        clearInterval(interval);
        window.open(currentGameUrl, '_blank');
        closeModal();
      }
    }, 1000);
  } else {
    document.getElementById('profile-step').classList.add('hidden');
    document.getElementById('blank-step').classList.remove('hidden');

    setTimeout(() => {
      document.getElementById('blank-step').classList.add('hidden');
      document.getElementById('profile-step').classList.remove('hidden');
    }, 3000);
  }
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.getElementById('username-step').classList.remove('hidden');
  document.getElementById('profile-step').classList.add('hidden');
  document.getElementById('redirect-step').classList.add('hidden');
  document.getElementById('blank-step').classList.add('hidden');
}
