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
    const response = await fetch(`https://users.roblox.com/v1/usernames/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        usernames: [username],
        excludeBannedUsers: false
      })
    });

    const data = await response.json();
    
    if (data.data && data.data.length > 0) {
      const userId = data.data[0].id;
      await displayUserProfile(userId);
    } else {
      alert('Username not found! Please try again.');
    }
  } catch (error) {
    displayMockProfile(username);
  }
}

async function displayUserProfile(userId) {
  try {
    const [userResponse, avatarResponse] = await Promise.all([
      fetch(`https://users.roblox.com/v1/users/${userId}`),
      fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=150x150&format=Png`)
    ]);

    const userData = await userResponse.json();
    const avatarData = await avatarResponse.json();

    const profilePic = avatarData.data && avatarData.data[0] ? avatarData.data[0].imageUrl : 'https://via.placeholder.com/150';
    const displayName = userData.displayName || userData.name;
    const accountCreated = new Date(userData.created).toLocaleDateString();

    document.getElementById('profile-pic').src = profilePic;
    document.getElementById('display-username').textContent = userData.name;
    document.getElementById('display-name').textContent = displayName;
    document.getElementById('account-created').textContent = accountCreated;

    document.getElementById('username-step').classList.add('hidden');
    document.getElementById('profile-step').classList.remove('hidden');
  } catch (error) {
    displayMockProfile(document.getElementById('username-input').value);
  }
}

function displayMockProfile(username) {
  document.getElementById('profile-pic').src = 'https://via.placeholder.com/150?text=Roblox';
  document.getElementById('display-username').textContent = username;
  document.getElementById('display-name').textContent = username;
  document.getElementById('account-created').textContent = new Date().toLocaleDateString();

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
