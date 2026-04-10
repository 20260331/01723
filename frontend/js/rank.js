/* ============================================
   Tetris Rank System
   ============================================ */

class TetrisRank {
  constructor() {
    this.STORAGE_KEY = 'tetris_rank_list';
    this.USER_KEY = 'tetris_username';
    this.MAX_RANK_NUM = 10;
    
    this.username = localStorage.getItem(this.USER_KEY) || '';
    this.rankList = this.loadRank();
    
    this.usernameOverlay = document.getElementById('username-overlay');
    this.rankOverlay = document.getElementById('rank-overlay');
    this.usernameInput = document.getElementById('username-input');
    this.rankListContainer = document.getElementById('rank-list');
    
    this.init();
  }

  init() {
    this.bindEvents();
    
    if (!this.username) {
      this.showUsernameOverlay();
    }
  }

  bindEvents() {
    document.getElementById('username-confirm-btn')?.addEventListener('click', () => {
      this.handleUsernameConfirm();
    });
    this.usernameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.handleUsernameConfirm();
    });
    
    const rankBtnHandler = () => this.showRankOverlay();
    document.getElementById('rank-btn')?.addEventListener('click', rankBtnHandler);
    document.getElementById('m-rank-btn')?.addEventListener('click', rankBtnHandler);
    
    document.getElementById('rank-close-btn')?.addEventListener('click', () => {
      this.hideRankOverlay();
    });
  }

  handleUsernameConfirm() {
    const name = this.usernameInput?.value?.trim() || 'Player';
    this.setUsername(name);
    this.hideUsernameOverlay();
  }

  setUsername(name) {
    this.username = name;
    localStorage.setItem(this.USER_KEY, name);
  }

  getUsername() {
    return this.username;
  }

  loadRank() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  saveRank() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.rankList));
  }

  addScore(username, score, level, lines) {
    const record = {
      username: username || 'Player',
      score: parseInt(score) || 0,
      level: parseInt(level) || 1,
      lines: parseInt(lines) || 0,
      date: Date.now()
    };
    
    const existingIndex = this.rankList.findIndex(r => r.username === record.username);
    
    if (existingIndex !== -1) {
      if (record.score > this.rankList[existingIndex].score) {
        this.rankList[existingIndex] = record;
      }
    } else {
      this.rankList.push(record);
    }
    
    this.rankList.sort((a, b) => b.score - a.score);
    
    if (this.rankList.length > this.MAX_RANK_NUM) {
      this.rankList = this.rankList.slice(0, this.MAX_RANK_NUM);
    }
    
    this.saveRank();
  }

  renderRankList() {
    if (!this.rankListContainer) return;
    
    if (this.rankList.length === 0) {
      this.rankListContainer.innerHTML = '<div class="rank-empty">No records yet. Play to get on the board!</div>';
      return;
    }
    
    const medals = ['🥇', '🥈', '🥉'];
    
    this.rankListContainer.innerHTML = this.rankList.map((record, index) => {
      const medal = medals[index] || `${index + 1}.`;
      const isCurrentUser = record.username === this.username;
      
      return `
        <div class="rank-item ${isCurrentUser ? 'current-user' : ''}">
          <span class="rank-medal">${medal}</span>
          <span class="rank-name">${record.username}</span>
          <span class="rank-score">${record.score.toLocaleString()}</span>
          <span class="rank-meta">Lv.${record.level} ${record.lines}lines</span>
        </div>
      `;
    }).join('');
  }

  showUsernameOverlay() {
    this.usernameOverlay?.classList.add('active');
    setTimeout(() => this.usernameInput?.focus(), 100);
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
}

document.addEventListener('DOMContentLoaded', () => {
  window.tetrisRank = new TetrisRank();
});