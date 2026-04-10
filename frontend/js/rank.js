class RankManager {
  constructor() {
    this.STORAGE_KEY = 'tetris_leaderboard';
    this.USER_KEY = 'tetris_username';
    this.MAX_RANK_ENTRIES = 10;
    this.currentUsername = localStorage.getItem(this.USER_KEY) || '';
    
    this.init();
  }

  init() {
    this.usernameOverlay = document.getElementById('username-overlay');
    this.usernameInput = document.getElementById('username-input');
    this.rankOverlay = document.getElementById('rank-overlay');
    this.rankList = document.getElementById('rank-list');

    this.bindEvents();
    
    if (this.currentUsername) {
      this.hideUsernameOverlay();
    } else if (this.usernameInput) {
      setTimeout(() => this.usernameInput.focus(), 100);
    }
  }

  bindEvents() {
    document.getElementById('confirm-username-btn')?.addEventListener('click', () => {
      this.confirmUsername();
    });
    
    this.usernameInput?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.confirmUsername();
    });

    document.getElementById('show-rank-btn')?.addEventListener('click', () => {
      this.showRankOverlay();
    });
    
    document.getElementById('show-rank-gameover-btn')?.addEventListener('click', () => {
      this._fromGameOver = true;
      document.getElementById('game-overlay')?.classList.remove('active');
      this.showRankOverlay();
    });
    
    document.getElementById('close-rank-btn')?.addEventListener('click', () => {
      this.hideRankOverlay();
      if (this._fromGameOver && window.tetrisGame?.gameOver) {
        document.getElementById('game-overlay')?.classList.add('active');
      }
      this._fromGameOver = false;
    });
  }

  confirmUsername() {
    const username = this.usernameInput?.value.trim();
    if (username) {
      this.currentUsername = username;
      localStorage.setItem(this.USER_KEY, username);
      this.hideUsernameOverlay();
    }
  }

  hideUsernameOverlay() {
    this.usernameOverlay?.classList.remove('active');
  }

  showRankOverlay() {
    this.renderRankList();
    this.rankOverlay?.classList.add('active');
  }

  hideRankOverlay() {
    this.rankOverlay?.classList.remove('active');
  }

  getRankData() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveRankData(data) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  }

  addScore(username, score, level, lines) {
    const rankData = this.getRankData();
    
    const existingEntry = rankData.find(entry => entry.username === username);
    const newEntry = {
      username,
      score,
      level,
      lines,
      date: new Date().toISOString().split('T')[0]
    };
    
    if (existingEntry) {
      if (score > existingEntry.score) {
        existingEntry.score = score;
        existingEntry.level = level;
        existingEntry.lines = lines;
        existingEntry.date = newEntry.date;
      }
    } else {
      rankData.push(newEntry);
    }
    
    rankData.sort((a, b) => b.score - a.score);
    
    const trimmedData = rankData.slice(0, this.MAX_RANK_ENTRIES);
    this.saveRankData(trimmedData);
  }

  renderRankList() {
    if (!this.rankList) return;
    
    const rankData = this.getRankData();
    
    if (rankData.length === 0) {
      this.rankList.innerHTML = '<div class="no-data">No data yet. Play your first game!</div>';
      return;
    }
    
    const medals = ['🥇', '🥈', '🥉'];
    
    this.rankList.innerHTML = rankData.map((entry, index) => {
      const medal = medals[index] || `${index + 1}`;
      const isCurrentUser = entry.username === this.currentUsername;
      
      return `
        <div class="rank-item ${isCurrentUser ? 'current-user' : ''}">
          <span class="rank-medal">${medal}</span>
          <span class="rank-username">${this.escapeHtml(entry.username)}</span>
          <span class="rank-score">${entry.score.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
          <span class="rank-meta">LV ${entry.level}</span>
        </div>
      `;
    }).join('');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  getCurrentUsername() {
    return this.currentUsername;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.rankManager = new RankManager();
});
