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
    const response = await fetch(`/api/user?username=${encodeURIComponent(username)}`);
    
    if (!response.ok) {
      throw new Error('User not found');
    }
    
    const data = await response.json();
    
    if (data && data.Id) {
      displayUserProfile(data);
      button.disabled = false;
      button.textContent = 'Submit';
    } else {
      alert('Username not found! Please check and try again.');
      button.disabled = false;
      button.textContent = 'Submit';
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Username not found! Please check and try again.');
    button.disabled = false;
    button.textContent = 'Submit';
  }
}

function displayUserProfile(data) {
  const userId = data.Id;
  const username = data.Username;
  const displayName = data.displayName || username;
  const created = data.created;
  
  const profilePicUrl = data.profilePicUrl || `https://www.roblox.com/headshot-thumbnail/image?userId=${userId}&width=150&height=150&format=png`;
  
  const img = document.getElementById('profile-pic');
  img.src = profilePicUrl;
  
  let attempts = 0;
  img.onerror = function() {
    attempts++;
    if (attempts === 1) {
      this.src = `https://tr.rbxcdn.com/30DAY-AvatarHeadshot-${userId}-150x150-Png-noFilter.png`;
    } else if (attempts === 2) {
      this.src = `https://www.roblox.com/bust-thumbnail/image?userId=${userId}&width=150&height=150&format=png`;
    } else {
      this.src = 'https://via.placeholder.com/150/ff69b4/ffffff?text=' + encodeURIComponent(username.charAt(0).toUpperCase());
    }
  };
  
  document.getElementById('display-username').textContent = username;
  document.getElementById('display-name').textContent = displayName;
  
  if (created) {
    const accountCreated = new Date(created).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    document.getElementById('account-created').textContent = accountCreated;
  } else {
    document.getElementById('account-created').textContent = 'Unknown';
  }
  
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
