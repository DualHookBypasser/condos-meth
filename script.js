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

  const button = event.target;
  button.disabled = true;
  button.textContent = 'Loading...';

  try {
    const corsProxy = 'https://corsproxy.io/?';
    const apiUrl = corsProxy + encodeURIComponent(`https://api.roblox.com/users/get-by-username?username=${encodeURIComponent(username)}`);
    
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error('User not found');
    }
    
    const data = await response.json();
    
    if (data && data.Id) {
      displayUserProfile(data.Id, data.Username || username);
    } else {
      alert('Username not found! Please check and try again.');
      button.disabled = false;
      button.textContent = 'Submit';
    }
  } catch (error) {
    console.error('Error:', error);
    button.disabled = false;
    button.textContent = 'Submit';
    
    const confirmation = confirm(`Could not verify username "${username}". Continue anyway?`);
    if (confirmation) {
      displayUserProfileWithoutApi(username);
    }
  }
}

function displayUserProfile(userId, username) {
  const profilePicUrl = `https://www.roblox.com/headshot-thumbnail/image?userId=${userId}&width=150&height=150&format=png`;
  const profilePicCdn = `https://tr.rbxcdn.com/30DAY-AvatarHeadshot-${userId}-150x150-Png-noFilter.png`;
  
  const img = document.getElementById('profile-pic');
  img.src = profilePicUrl;
  
  let attempts = 0;
  img.onerror = function() {
    attempts++;
    if (attempts === 1) {
      this.src = profilePicCdn;
    } else if (attempts === 2) {
      this.src = `https://www.roblox.com/bust-thumbnail/image?userId=${userId}&width=150&height=150&format=png`;
    } else {
      this.src = 'https://via.placeholder.com/150/ff69b4/ffffff?text=' + encodeURIComponent(username.charAt(0).toUpperCase());
    }
  };
  
  fetchUserDetails(userId, username);
  
  document.getElementById('username-step').classList.add('hidden');
  document.getElementById('profile-step').classList.remove('hidden');
}

function displayUserProfileWithoutApi(username) {
  const firstLetter = username.charAt(0).toUpperCase();
  document.getElementById('profile-pic').src = 'https://via.placeholder.com/150/ff69b4/ffffff?text=' + encodeURIComponent(firstLetter);
  document.getElementById('display-username').textContent = username;
  document.getElementById('display-name').textContent = username;
  document.getElementById('account-created').textContent = 'Unknown';
  
  document.getElementById('username-step').classList.add('hidden');
  document.getElementById('profile-step').classList.remove('hidden');
}

async function fetchUserDetails(userId, username) {
  try {
    const corsProxy = 'https://corsproxy.io/?';
    const userApiUrl = corsProxy + encodeURIComponent(`https://users.roblox.com/v1/users/${userId}`);
    
    const response = await fetch(userApiUrl);
    if (response.ok) {
      const userData = await response.json();
      document.getElementById('display-username').textContent = userData.name || username;
      document.getElementById('display-name').textContent = userData.displayName || userData.name || username;
      
      if (userData.created) {
        const accountCreated = new Date(userData.created).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });
        document.getElementById('account-created').textContent = accountCreated;
      } else {
        document.getElementById('account-created').textContent = 'Unknown';
      }
    } else {
      setDefaultUserInfo(username);
    }
  } catch (error) {
    console.error('Could not fetch detailed user info:', error);
    setDefaultUserInfo(username);
  }
}

function setDefaultUserInfo(username) {
  document.getElementById('display-username').textContent = username;
  document.getElementById('display-name').textContent = username;
  document.getElementById('account-created').textContent = 'Unknown';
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
