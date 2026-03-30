/* ============================================
   RECALLITHM AI - MEMORY MANAGEMENT MODULE
   Handles memory CRUD operations and storage
   ============================================ */

class MemoryManager {
  constructor() {
    this.memories = this.loadMemories();
  }

  // Load memories from localStorage
  loadMemories() {
    const memoriesJson = localStorage.getItem('recallithm_memories');
    return memoriesJson ? JSON.parse(memoriesJson) : [];
  }

  // Save memories to localStorage
  saveMemories() {
    localStorage.setItem('recallithm_memories', JSON.stringify(this.memories));
  }

  // Create new memory
  addMemory(title, description, emotion, date, isPrivate = true) {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser) {
      return { success: false, message: 'User must be logged in to add memories.' };
    }

    if (!title.trim()) {
      return { success: false, message: 'Memory title is required.' };
    }

    if (!description.trim()) {
      return { success: false, message: 'Memory description is required.' };
    }

    const newMemory = {
      id: 'memory_' + Date.now() + '_' + Math.random().toString(36).substring(7),
      userId: currentUser.id,
      title: title.trim(),
      description: description.trim(),
      emotion: emotion || 'neutral',
      date: date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPrivate: isPrivate,
      tags: [],
      aiInsightGenerated: false,
      emotionalScore: this.calculateEmotionalScore(emotion)
    };

    this.memories.push(newMemory);
    this.saveMemories();

    return { success: true, message: 'Memory added successfully!', memory: newMemory };
  }

  // Get all memories for current user
  getUserMemories(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];
    return this.memories.filter(m => m.userId === user);
  }

  // Get memory by ID
  getMemoryById(memoryId) {
    return this.memories.find(m => m.id === memoryId);
  }

  // Update memory
  updateMemory(memoryId, title, description, emotion, date, isPrivate) {
    const memory = this.getMemoryById(memoryId);
    if (!memory) {
      return { success: false, message: 'Memory not found.' };
    }

    const currentUser = authManager.getCurrentUser();
    if (memory.userId !== currentUser.id) {
      return { success: false, message: 'You can only edit your own memories.' };
    }

    memory.title = title || memory.title;
    memory.description = description || memory.description;
    memory.emotion = emotion || memory.emotion;
    memory.date = date || memory.date;
    memory.isPrivate = isPrivate !== undefined ? isPrivate : memory.isPrivate;
    memory.updatedAt = new Date().toISOString();
    memory.emotionalScore = this.calculateEmotionalScore(memory.emotion);

    this.saveMemories();

    return { success: true, message: 'Memory updated successfully!', memory: memory };
  }

  // Delete memory
  deleteMemory(memoryId) {
    const memory = this.getMemoryById(memoryId);
    if (!memory) {
      return { success: false, message: 'Memory not found.' };
    }

    const currentUser = authManager.getCurrentUser();
    if (memory.userId !== currentUser.id) {
      return { success: false, message: 'You can only delete your own memories.' };
    }

    this.memories = this.memories.filter(m => m.id !== memoryId);
    this.saveMemories();

    return { success: true, message: 'Memory deleted successfully.' };
  }

  // Search memories by keyword
  searchMemories(keyword, userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];

    const userMemories = this.memories.filter(m => m.userId === user);
    const query = keyword.toLowerCase();

    return userMemories.filter(m =>
      m.title.toLowerCase().includes(query) ||
      m.description.toLowerCase().includes(query) ||
      m.tags.some(tag => tag.toLowerCase().includes(query))
    );
  }

  // Filter memories by emotion
  getMemoriesByEmotion(emotion, userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];

    return this.memories.filter(m =>
      m.userId === user && m.emotion === emotion
    );
  }

  // Filter memories by date range
  getMemoriesByDateRange(startDate, endDate, userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];

    return this.memories.filter(m => {
      const memoryDate = new Date(m.date);
      return memoryDate >= new Date(startDate) && memoryDate <= new Date(endDate) && m.userId === user;
    });
  }

  // Get memories sorted by date (newest first)
  getMemoriesSortedByDate(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];

    return this.getUserMemories(user).sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    );
  }

  // Add tags to memory
  addTagsToMemory(memoryId, tags) {
    const memory = this.getMemoryById(memoryId);
    if (!memory) {
      return { success: false, message: 'Memory not found.' };
    }

    memory.tags = [...new Set([...memory.tags, ...tags])];
    this.saveMemories();

    return { success: true, message: 'Tags added to memory.', memory: memory };
  }

  // Remove tag from memory
  removeTagFromMemory(memoryId, tag) {
    const memory = this.getMemoryById(memoryId);
    if (!memory) {
      return { success: false, message: 'Memory not found.' };
    }

    memory.tags = memory.tags.filter(t => t !== tag);
    this.saveMemories();

    return { success: true, message: 'Tag removed from memory.', memory: memory };
  }

  // Calculate emotional score (0-100)
  calculateEmotionalScore(emotion) {
    const emotionScores = {
      happy: 85,
      productive: 75,
      creative: 80,
      excited: 90,
      calm: 60,
      neutral: 50,
      tired: 30,
      anxious: 20,
      sad: 15,
      angry: 10
    };
    return emotionScores[emotion] || 50;
  }

  // Get emotion statistics for user
  getEmotionStats(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return {};

    const userMemories = this.getUserMemories(user);
    const stats = {};

    userMemories.forEach(m => {
      stats[m.emotion] = (stats[m.emotion] || 0) + 1;
    });

    return stats;
  }

  // Get most frequent emotion
  getMostFrequentEmotion(userId = null) {
    const stats = this.getEmotionStats(userId);
    if (Object.keys(stats).length === 0) return null;

    return Object.keys(stats).reduce((a, b) => stats[a] > stats[b] ? a : b);
  }

  // Get average emotional score
  getAverageEmotionalScore(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return 0;

    const userMemories = this.getUserMemories(user);
    if (userMemories.length === 0) return 0;

    const totalScore = userMemories.reduce((sum, m) => sum + m.emotionalScore, 0);
    return Math.round(totalScore / userMemories.length);
  }

  // Get recent memories (last N)
  getRecentMemories(count = 5, userId = null) {
    return this.getMemoriesSortedByDate(userId).slice(0, count);
  }

  // Get memory count for user
  getMemoryCount(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return 0;
    return this.getUserMemories(user).length;
  }

  // Export memories as JSON
  exportMemories(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return null;

    const userMemories = this.getUserMemories(user);
    return JSON.stringify(userMemories, null, 2);
  }

  // Get public memories (for sharing)
  getPublicMemories(userId) {
    return this.memories.filter(m => m.userId === userId && !m.isPrivate);
  }

  // Backup memories
  backupMemories() {
    const backup = {
      timestamp: new Date().toISOString(),
      memories: this.memories,
      version: '1.0'
    };
    localStorage.setItem('recallithm_backup_' + Date.now(), JSON.stringify(backup));
    return { success: true, message: 'Backup created successfully.' };
  }

  // Get all backups
  getBackups() {
    const backups = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('recallithm_backup_')) {
        backups.push({
          key: key,
          timestamp: JSON.parse(localStorage.getItem(key)).timestamp
        });
      }
    }
    return backups.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // Restore from backup
  restoreFromBackup(backupKey) {
    const backup = JSON.parse(localStorage.getItem(backupKey));
    if (!backup) {
      return { success: false, message: 'Backup not found.' };
    }

    this.memories = backup.memories;
    this.saveMemories();

    return { success: true, message: 'Memories restored from backup.' };
  }
}

// Create global instance
const memoryManager = new MemoryManager();
