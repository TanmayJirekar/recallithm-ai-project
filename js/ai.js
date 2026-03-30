/* ============================================
   RECALLITHM AI - AI SIMULATION MODULE
   Generates insights, predictions, and analysis
   ============================================ */

class AIEngine {
  constructor() {
    this.insights = this.loadInsights();
    this.predictions = this.loadPredictions();
  }

  // Load insights from localStorage
  loadInsights() {
    const insightsJson = localStorage.getItem('recallithm_insights');
    return insightsJson ? JSON.parse(insightsJson) : [];
  }

  // Save insights to localStorage
  saveInsights() {
    localStorage.setItem('recallithm_insights', JSON.stringify(this.insights));
  }

  // Load predictions from localStorage
  loadPredictions() {
    const predictionsJson = localStorage.getItem('recallithm_predictions');
    return predictionsJson ? JSON.parse(predictionsJson) : [];
  }

  // Save predictions to localStorage
  savePredictions() {
    localStorage.setItem('recallithm_predictions', JSON.stringify(this.predictions));
  }

  // Generate insight from memory
  generateInsight(memory) {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser) {
      return { success: false, message: 'User not logged in.' };
    }

    let insight = '';
    let color = '';
    let category = '';

    // AI Logic based on emotion
    if (memory.emotion === 'happy' || memory.emotion === 'excited') {
      insight = `You're experiencing positive energy! This is a great time to capture your achievements and share your success with others. Consider setting new goals to maintain this momentum.`;
      color = '#10B981';
      category = 'Positive State';
    } else if (memory.emotion === 'sad' || memory.emotion === 'anxious') {
      insight = `You may be going through a challenging time. Remember to practice self-care, reach out to people you trust, and be kind to yourself. These emotions are temporary.`;
      color = '#EF4444';
      category = 'Support Needed';
    } else if (memory.emotion === 'productive') {
      insight = `You're in a productive state! This is the ideal time to tackle important tasks, work on projects, and make progress towards your goals. Keep riding this wave.`;
      color = '#A855F7';
      category = 'Peak Performance';
    } else if (memory.emotion === 'creative') {
      insight = `Your creative energy is flowing! This is a perfect moment to explore new ideas, brainstorm, and express yourself. Don't let this opportunity pass by.`;
      color = '#F59E0B';
      category = 'Creative Peak';
    } else if (memory.emotion === 'calm' || memory.emotion === 'tired') {
      insight = `You're in a reflective or restful state. Use this time for self-reflection, planning, or relaxation. Quality rest is essential for long-term success.`;
      color = '#3B82F6';
      category = 'Reflection Time';
    } else {
      insight = `Another memory added to your second brain. Each experience contributes to your growth and understanding of yourself.`;
      color = '#00C6FF';
      category = 'General';
    }

    const newInsight = {
      id: 'insight_' + Date.now(),
      userId: currentUser.id,
      memoryId: memory.id,
      content: insight,
      color: color,
      category: category,
      emotion: memory.emotion,
      generatedAt: new Date().toISOString(),
      emotionalScore: memory.emotionalScore,
      isRead: false,
      actionItems: this.generateActionItems(memory.emotion)
    };

    this.insights.push(newInsight);
    this.saveInsights();

    // Update memory
    memory.aiInsightGenerated = true;
    memoryManager.saveMemories();

    return { success: true, message: 'Insight generated successfully!', insight: newInsight };
  }

  // Generate action items based on emotion
  generateActionItems(emotion) {
    const actions = {
      happy: [
        'Celebrate your achievement',
        'Share your joy with others',
        'Document this positive moment'
      ],
      productive: [
        'Tackle your top 3 priorities',
        'Break down big goals',
        'Review and plan for tomorrow'
      ],
      creative: [
        'Start a creative project',
        'Brainstorm new ideas',
        'Experiment with something new'
      ],
      sad: [
        'Reach out to a friend',
        'Practice self-care',
        'Journal your feelings'
      ],
      anxious: [
        'Practice deep breathing',
        'Go for a walk',
        'Talk to someone you trust'
      ],
      calm: [
        'Meditate or reflect',
        'Plan your week',
        'Review your goals'
      ],
      tired: [
        'Get adequate rest',
        'Take a break',
        'Engage in relaxing activity'
      ]
    };

    return actions[emotion] || ['Reflect on this memory', 'Consider next steps'];
  }

  // Generate predictions based on recent memories
  generatePredictions() {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser) {
      return { success: false, message: 'User not logged in.' };
    }

    const recentMemories = memoryManager.getRecentMemories(5, currentUser.id);
    if (recentMemories.length === 0) {
      return { success: false, message: 'Not enough data to generate predictions.' };
    }

    const predictions = [];
    const emotionCounts = {};

    // Count emotions
    recentMemories.forEach(m => {
      emotionCounts[m.emotion] = (emotionCounts[m.emotion] || 0) + 1;
    });

    // Generate prediction based on most frequent emotion
    const mostFrequent = Object.keys(emotionCounts).reduce((a, b) =>
      emotionCounts[a] > emotionCounts[b] ? a : b
    );

    // Prediction 1: Productivity Trend
    if (emotionCounts['productive'] || emotionCounts['creative']) {
      predictions.push({
        id: 'pred_' + Date.now() + '_1',
        title: 'Productivity Surge Detected',
        description: 'Based on your recent memories, you\'re likely to have a productive week ahead. Capitalize on this momentum!',
        confidence: 85,
        icon: '⚡',
        color: '#A855F7'
      });
    } else {
      predictions.push({
        id: 'pred_' + Date.now() + '_1',
        title: 'Need for Rest',
        description: 'Your recent pattern suggests you might benefit from rest and recovery. Schedule some downtime this week.',
        confidence: 70,
        icon: '😴',
        color: '#3B82F6'
      });
    }

    // Prediction 2: Emotional Health
    if (emotionCounts['sad'] || emotionCounts['anxious'] || emotionCounts['angry']) {
      predictions.push({
        id: 'pred_' + Date.now() + '_2',
        title: 'Emotional Support Recommended',
        description: 'Your emotional patterns suggest you might benefit from talking to someone or practicing wellness activities.',
        confidence: 80,
        icon: '💚',
        color: '#EF4444'
      });
    } else if (emotionCounts['happy'] || emotionCounts['excited']) {
      predictions.push({
        id: 'pred_' + Date.now() + '_2',
        title: 'Positive Energy Wave',
        description: 'You\'re in a great emotional place! This is the perfect time to pursue ambitious goals and connect with others.',
        confidence: 90,
        icon: '✨',
        color: '#10B981'
      });
    }

    // Prediction 3: Creative Window
    if (emotionCounts['creative'] > 0) {
      predictions.push({
        id: 'pred_' + Date.now() + '_3',
        title: 'Creative Window Open',
        description: 'Your recent creative energy suggests this is an ideal time to start that project you\'ve been thinking about.',
        confidence: 75,
        icon: '🎨',
        color: '#F59E0B'
      });
    }

    // Prediction 4: General Trend
    const avgScore = memoryManager.getAverageEmotionalScore(currentUser.id);
    if (avgScore > 70) {
      predictions.push({
        id: 'pred_' + Date.now() + '_4',
        title: 'High Wellness Score',
        description: 'Your overall wellness score is excellent! Keep maintaining these positive patterns.',
        confidence: avgScore,
        icon: '📈',
        color: '#00C6FF'
      });
    }

    return { success: true, predictions: predictions };
  }

  // Get predictions for user
  getPredictions(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];
    return this.predictions.filter(p => p.userId === user);
  }

  // Get insights for user
  getInsights(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];
    return this.insights.filter(i => i.userId === user).sort((a, b) =>
      new Date(b.generatedAt) - new Date(a.generatedAt)
    );
  }

  // Get insights for specific memory
  getMemoryInsights(memoryId) {
    return this.insights.filter(i => i.memoryId === memoryId);
  }

  // Mark insight as read
  markInsightAsRead(insightId) {
    const insight = this.insights.find(i => i.id === insightId);
    if (insight) {
      insight.isRead = true;
      this.saveInsights();
      return { success: true };
    }
    return { success: false };
  }

  // Get unread insights count
  getUnreadInsightsCount(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return 0;
    return this.insights.filter(i => i.userId === user && !i.isRead).length;
  }

  // Emotional analysis
  performEmotionalAnalysis(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return null;

    const emotionStats = memoryManager.getEmotionStats(user);
    const totalMemories = memoryManager.getMemoryCount(user);

    if (totalMemories === 0) {
      return null;
    }

    const analysis = {
      totalMemories: totalMemories,
      emotionDistribution: emotionStats,
      mostFrequentEmotion: memoryManager.getMostFrequentEmotion(user),
      averageEmotionalScore: memoryManager.getAverageEmotionalScore(user),
      emotionPercentages: {},
      wellnessLevel: this.calculateWellnessLevel(emotionStats, totalMemories),
      recommendations: this.generateRecommendations(emotionStats, totalMemories)
    };

    // Calculate percentages
    for (let emotion in emotionStats) {
      analysis.emotionPercentages[emotion] = Math.round((emotionStats[emotion] / totalMemories) * 100);
    }

    return analysis;
  }

  // Calculate wellness level
  calculateWellnessLevel(emotionStats, totalMemories) {
    let score = 0;

    // Positive emotions
    score += (emotionStats['happy'] || 0) * 20;
    score += (emotionStats['productive'] || 0) * 18;
    score += (emotionStats['creative'] || 0) * 15;
    score += (emotionStats['excited'] || 0) * 20;
    score += (emotionStats['calm'] || 0) * 12;

    // Negative emotions
    score -= (emotionStats['sad'] || 0) * 15;
    score -= (emotionStats['anxious'] || 0) * 12;
    score -= (emotionStats['angry'] || 0) * 20;
    score -= (emotionStats['tired'] || 0) * 8;

    const percentage = Math.max(0, Math.min(100, (score / (totalMemories * 20)) * 100 + 50));
    return Math.round(percentage);
  }

  // Generate recommendations
  generateRecommendations(emotionStats, totalMemories) {
    const recommendations = [];

    if ((emotionStats['sad'] || 0) + (emotionStats['anxious'] || 0) > totalMemories * 0.3) {
      recommendations.push('Consider reaching out to a trusted friend or professional for support.');
    }

    if ((emotionStats['productive'] || 0) > totalMemories * 0.4) {
      recommendations.push('You\'re in a productive phase! Set ambitious goals and take action.');
    }

    if ((emotionStats['tired'] || 0) > totalMemories * 0.3) {
      recommendations.push('Your rest patterns suggest you need more downtime. Schedule breaks regularly.');
    }

    if ((emotionStats['creative'] || 0) > totalMemories * 0.3) {
      recommendations.push('Your creative energy is high! Start that project you\'ve been thinking about.');
    }

    if (recommendations.length === 0) {
      recommendations.push('Keep maintaining your current healthy patterns. Consistency is key to wellbeing.');
    }

    return recommendations;
  }

  // Smart recall - intelligent search
  smartRecall(query, userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];

    const userMemories = memoryManager.getUserMemories(user);
    const results = [];

    userMemories.forEach(memory => {
      let relevanceScore = 0;

      // Check title
      if (memory.title.toLowerCase().includes(query.toLowerCase())) {
        relevanceScore += 40;
      }

      // Check description
      if (memory.description.toLowerCase().includes(query.toLowerCase())) {
        relevanceScore += 30;
      }

      // Check tags
      memory.tags.forEach(tag => {
        if (tag.toLowerCase().includes(query.toLowerCase())) {
          relevanceScore += 20;
        }
      });

      if (relevanceScore > 0) {
        results.push({
          ...memory,
          relevanceScore: relevanceScore
        });
      }
    });

    // Sort by relevance
    return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  // Get suggestion for memory archival
  suggestArchival(userId = null) {
    const user = userId || authManager.getCurrentUser()?.id;
    if (!user) return [];

    const userMemories = memoryManager.getUserMemories(user);
    const oneYearAgo = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);

    return userMemories.filter(m =>
      new Date(m.createdAt) < oneYearAgo &&
      memoryManager.getMemoryInsights(m.id).length === 0
    );
  }
}

// Create global instance
const aiEngine = new AIEngine();
