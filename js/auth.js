/* ============================================
   RECALLITHM AI - AUTHENTICATION MODULE
   Handles user signup, login, and session management
   ============================================ */

class AuthManager {
  constructor() {
    this.currentUser = this.loadUser();
    this.users = this.loadAllUsers();
  }

  // Load current user from localStorage
  loadUser() {
    const userJson = localStorage.getItem('recallithm_currentUser');
    return userJson ? JSON.parse(userJson) : null;
  }

  // Load all users from localStorage
  loadAllUsers() {
    const usersJson = localStorage.getItem('recallithm_allUsers');
    return usersJson ? JSON.parse(usersJson) : [];
  }

  // Save current user to localStorage
  saveCurrentUser() {
    localStorage.setItem('recallithm_currentUser', JSON.stringify(this.currentUser));
  }

  // Save all users to localStorage
  saveAllUsers() {
    localStorage.setItem('recallithm_allUsers', JSON.stringify(this.users));
  }

  // Hash password (simple simulation - not for production)
  hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }

  // Validate email format
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate password strength
  validatePassword(password) {
    return password.length >= 6;
  }

  // Signup new user
  signup(fullName, email, password, confirmPassword) {
    // Validation
    if (!fullName.trim()) {
      return { success: false, message: 'Full name is required.' };
    }

    if (!this.validateEmail(email)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    if (!this.validatePassword(password)) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    if (password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match.' };
    }

    // Check if user already exists
    const userExists = this.users.some(user => user.email === email.toLowerCase());
    if (userExists) {
      return { success: false, message: 'User with this email already exists.' };
    }

    // Create new user
    const newUser = {
      id: 'user_' + Date.now(),
      fullName: fullName.trim(),
      email: email.toLowerCase(),
      passwordHash: this.hashPassword(password),
      createdAt: new Date().toISOString(),
      avatar: this.generateAvatar(fullName),
      bio: '',
      preferences: {
        privateByDefault: true,
        emailNotifications: true,
        theme: 'dark'
      }
    };

    this.users.push(newUser);
    this.currentUser = newUser;

    this.saveAllUsers();
    this.saveCurrentUser();

    return { success: true, message: 'Account created successfully!', user: newUser };
  }

  // Login user
  login(email, password) {
    if (!email || !password) {
      return { success: false, message: 'Email and password are required.' };
    }

    const user = this.users.find(u => u.email === email.toLowerCase());

    if (!user) {
      return { success: false, message: 'User not found.' };
    }

    const passwordHash = this.hashPassword(password);
    if (user.passwordHash !== passwordHash) {
      return { success: false, message: 'Incorrect password.' };
    }

    this.currentUser = user;
    this.saveCurrentUser();

    return { success: true, message: 'Login successful!', user: user };
  }

  // Logout
  logout() {
    this.currentUser = null;
    localStorage.removeItem('recallithm_currentUser');
    return { success: true, message: 'Logged out successfully.' };
  }

  // Check if user is logged in
  isLoggedIn() {
    return this.currentUser !== null;
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Update user profile
  updateProfile(fullName, bio, avatar) {
    if (!this.currentUser) {
      return { success: false, message: 'User not logged in.' };
    }

    this.currentUser.fullName = fullName || this.currentUser.fullName;
    this.currentUser.bio = bio || this.currentUser.bio;
    if (avatar) this.currentUser.avatar = avatar;

    // Update in users array
    const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
    if (userIndex !== -1) {
      this.users[userIndex] = this.currentUser;
    }

    this.saveCurrentUser();
    this.saveAllUsers();

    return { success: true, message: 'Profile updated successfully!', user: this.currentUser };
  }

  // Change password
  changePassword(oldPassword, newPassword, confirmPassword) {
    if (!this.currentUser) {
      return { success: false, message: 'User not logged in.' };
    }

    const oldPasswordHash = this.hashPassword(oldPassword);
    if (this.currentUser.passwordHash !== oldPasswordHash) {
      return { success: false, message: 'Current password is incorrect.' };
    }

    if (!this.validatePassword(newPassword)) {
      return { success: false, message: 'New password must be at least 6 characters long.' };
    }

    if (newPassword !== confirmPassword) {
      return { success: false, message: 'New passwords do not match.' };
    }

    this.currentUser.passwordHash = this.hashPassword(newPassword);

    const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
    if (userIndex !== -1) {
      this.users[userIndex] = this.currentUser;
    }

    this.saveCurrentUser();
    this.saveAllUsers();

    return { success: true, message: 'Password changed successfully!' };
  }

  // Request password reset
  requestPasswordReset(email) {
    const user = this.users.find(u => u.email === email.toLowerCase());
    if (!user) {
      return { success: false, message: 'User with this email not found.' };
    }

    // Generate reset token
    const resetToken = 'reset_' + Date.now() + '_' + Math.random().toString(36).substring(7);
    const resetData = {
      email: email.toLowerCase(),
      token: resetToken,
      expiresAt: new Date(Date.now() + 3600000).toISOString() // 1 hour
    };

    localStorage.setItem('recallithm_resetToken', JSON.stringify(resetData));

    return { 
      success: true, 
      message: 'Password reset link sent to your email.',
      resetToken: resetToken 
    };
  }

  // Reset password with token
  resetPassword(resetToken, newPassword, confirmPassword) {
    const resetData = JSON.parse(localStorage.getItem('recallithm_resetToken') || '{}');

    if (!resetData.token || resetData.token !== resetToken) {
      return { success: false, message: 'Invalid or expired reset token.' };
    }

    if (new Date() > new Date(resetData.expiresAt)) {
      return { success: false, message: 'Password reset token has expired.' };
    }

    if (!this.validatePassword(newPassword)) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    if (newPassword !== confirmPassword) {
      return { success: false, message: 'Passwords do not match.' };
    }

    const user = this.users.find(u => u.email === resetData.email);
    if (!user) {
      return { success: false, message: 'User not found.' };
    }

    user.passwordHash = this.hashPassword(newPassword);
    const userIndex = this.users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      this.users[userIndex] = user;
    }

    this.saveAllUsers();
    localStorage.removeItem('recallithm_resetToken');

    return { success: true, message: 'Password reset successful!' };
  }

  // Generate avatar (simple initials)
  generateAvatar(fullName) {
    const names = fullName.trim().split(' ');
    const initials = names.map(n => n.charAt(0).toUpperCase()).join('');
    return initials.substring(0, 2);
  }

  // Get user by ID
  getUserById(userId) {
    return this.users.find(u => u.id === userId);
  }

  // Update security settings
  updateSecuritySettings(settings) {
    if (!this.currentUser) {
      return { success: false, message: 'User not logged in.' };
    }

    this.currentUser.security = {
      ...this.currentUser.security,
      ...settings,
      updatedAt: new Date().toISOString()
    };

    const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
    if (userIndex !== -1) {
      this.users[userIndex] = this.currentUser;
    }

    this.saveCurrentUser();
    this.saveAllUsers();

    return { success: true, message: 'Security settings updated.' };
  }
}

// Create global instance
const authManager = new AuthManager();
