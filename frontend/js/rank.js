/* ============================================
   Tetris Local Rankings
   ============================================ */

class TetrisRankings {
  constructor() {
    this.STORAGE_KEY = 'tetris_rankings';
    this.USERNAME_KEY = 'tetris_username';
    this.MAX_ENTRIES = 10;
    this.rankings = this.loadRankings();
    this.currentUsername = this.loadUsername();
    this.initUI();
  }

  loadRankings() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  saveRankings() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.rankings));
    } catch (e) {
      console.error('Failed to save rankings:', e);
    }
  }

  loadUsername() {
    try {
      return localStorage.getItem(this.USERNAME_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  saveUsername(username) {
    try {
      localStorage.setItem(this.USERNAME_KEY, username);
      this.currentUsername = username;
    } catch (e) {
      console.error('Failed to save username:', e);
    }
  }

  addScore(score, level, lines) {
    if (!this.currentUsername) {
      this.showUsernameModal();
      return false;
    }

    const entry = {
      username: this.currentUsername,
      score: score,
      level: level,
      lines: lines,
      date: new Date().toISOString()
    };

    const existingIndex = this.rankings.findIndex(
      r => r.username === this.currentUsername
    );

    if (existingIndex >= 0) {
      if (score > this.rankings[existingIndex].score) {
        this.rankings[existingIndex] = entry;
      }
    } else {
      this.rankings.push(entry);
    }

    this.rankings.sort((a, b) => b.score - a.score);
    this.rankings = this.rankings.slice(0, this.MAX_ENTRIES);
    this.saveRankings();

    return true;
  }

  getUserBestScore() {
    const entry = this.rankings.find(r => r.username === this.currentUsername);
    return entry ? entry.score : 0;
  }

  getTopRankings(count = 10) {
    return this.rankings.slice(0, count);
  }

  initUI() {
    this.createUsernameModal();
    this.createRankingsModal();
  }

  createUsernameModal() {
    if (document.getElementById('username-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'username-modal';
    modal.className = 'rank-modal';
    modal.innerHTML = `
      <div class="rank-modal-box">
        <div class="rank-modal-title">Enter Your Name</div>
        <input type="text" id="username-input" class="rank-input" 
               placeholder="Your name" maxlength="12" autocomplete="off">
        <div class="rank-modal-buttons">
          <button id="username-confirm-btn" class="rank-btn primary">START GAME</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const input = document.getElementById('username-input');
    const confirmBtn = document.getElementById('username-confirm-btn');

    confirmBtn.addEventListener('click', () => this.handleUsernameConfirm());
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleUsernameConfirm();
    });

    if (this.currentUsername) {
      input.value = this.currentUsername;
    }
  }

  createRankingsModal() {
    if (document.getElementById('rankings-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'rankings-modal';
    modal.className = 'rank-modal';
    modal.innerHTML = `
      <div class="rank-modal-box rankings-box">
        <div class="rank-modal-title">🏆 Leaderboard</div>
        <div id="rankings-list" class="rankings-list"></div>
        <div class="rank-modal-buttons">
          <button id="rankings-close-btn" class="rank-btn secondary">CLOSE</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('rankings-close-btn').addEventListener('click', () => {
      this.hideRankingsModal();
    });
  }

  handleUsernameConfirm() {
    const input = document.getElementById('username-input');
    const username = input.value.trim();

    if (!username) {
      input.style.borderColor = '#ff5588';
      setTimeout(() => {
        input.style.borderColor = '';
      }, 1000);
      return;
    }

    this.saveUsername(username);
    this.hideUsernameModal();

    if (window.tetrisGame && !window.tetrisGame.isPlaying) {
      window.tetrisGame.start();
    }
  }

  showUsernameModal() {
    const modal = document.getElementById('username-modal');
    const input = document.getElementById('username-input');
    if (modal) {
      modal.classList.add('active');
      if (input) {
        input.value = this.currentUsername || '';
        setTimeout(() => input.focus(), 100);
      }
    }
  }

  hideUsernameModal() {
    const modal = document.getElementById('username-modal');
    if (modal) modal.classList.remove('active');
  }

  showRankingsModal() {
    this.renderRankingsList();
    const modal = document.getElementById('rankings-modal');
    if (modal) modal.classList.add('active');
  }

  hideRankingsModal() {
    const modal = document.getElementById('rankings-modal');
    if (modal) modal.classList.remove('active');
  }

  renderRankingsList() {
    const list = document.getElementById('rankings-list');
    if (!list) return;

    const rankings = this.getTopRankings();

    if (rankings.length === 0) {
      list.innerHTML = '<div class="rankings-empty">No records yet. Be the first!</div>';
      return;
    }

    list.innerHTML = rankings.map((entry, index) => {
      const isCurrentUser = entry.username === this.currentUsername;
      const rankClass = index < 3 ? `rank-${index + 1}` : '';
      const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `<span class="rank-num">${index + 1}</span>`;

      return `
        <div class="rankings-item ${isCurrentUser ? 'current-user' : ''} ${rankClass}">
          <div class="rankings-medal">${medal}</div>
          <div class="rankings-info">
            <div class="rankings-name">${this.escapeHtml(entry.username)}</div>
            <div class="rankings-stats">Lv.${entry.level} · ${entry.lines} lines</div>
          </div>
          <div class="rankings-score">${entry.score.toLocaleString()}</div>
        </div>
      `;
    }).join('');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  hasUsername() {
    return !!this.currentUsername;
  }

  changeUsername() {
    this.showUsernameModal();
  }
}

let tetrisRankings = null;

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('game-canvas')) {
    tetrisRankings = new TetrisRankings();
    window.tetrisRankings = tetrisRankings;
  }
});
