class PlayersPanel extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(0,0,0,0.7);
          color: white;
          padding: 8px;
          border-radius: 8px;
          max-width: 180px;
          font-size: 12px;
        }
        .player {
          display: flex;
          align-items: center;
          margin: 4px 0;
          padding: 4px;
          border-radius: 4px;
        }
        .alive { background: rgba(76, 175, 80, 0.2); }
        .dead { background: rgba(244, 67, 54, 0.2); }
        .player-icon {
          width: 16px;
          height: 16px;
          margin-right: 6px;
          border-radius: 50%;
          background: #8b5cf6;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
        }
        .dead .player-icon {
          background: #666;
        }
        .skull {
          display: none;
        }
        .dead .skull {
          display: block;
        }
        .dead .player-icon-initial {
          display: none;
        }
        .player-name {
          flex-grow: 1;
        }
        .player-score {
          font-weight: bold;
          margin-left: 8px;
        }
      </style>
      <div id="players-container">
        <!-- Players will be added here -->
      </div>
    `;
  }

  updatePlayers(players, currentPlayerId) {
    const container = this.shadowRoot.getElementById('players-container');
    container.innerHTML = '';
    
    Object.entries(players).forEach(([id, player]) => {
      const playerEl = document.createElement('div');
      playerEl.className = `player ${player.isAlive ? 'alive' : 'dead'}`;
      
      const initial = player.username.charAt(0).toUpperCase();
      
      playerEl.innerHTML = `
        <div class="player-icon">
          <div class="player-icon-initial">${initial}</div>
          <div class="skull">💀</div>
        </div>
        <div class="player-name">${player.username}</div>
        <div class="player-score">${player.score}</div>
      `;
      
      if(id === currentPlayerId) {
        playerEl.style.fontWeight = 'bold';
      }
      
      container.appendChild(playerEl);
    });
  }
}

customElements.define('players-panel', PlayersPanel);