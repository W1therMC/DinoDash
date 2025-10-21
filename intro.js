class CustomIntro extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.showIntro();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
        
        .intro-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: #000;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          color: #fff;
          font-family: 'Press Start 2P', cursive;
          text-align: center;
        }
        
        .title-container {
          border: 4px solid #fff;
          padding: 2rem;
          box-shadow: 0 0 0 4px #000, 0 0 0 8px #fff;
          margin-bottom: 2rem;
          background: #222;
        }
        
        .intro-title {
          font-size: 2.5rem;
          margin: 0;
          color: #ff0;
          text-shadow: 4px 4px 0 #f00;
        }
        
        .pixel-dino {
          width: 64px;
          height: 64px;
          margin: 1rem auto;
          background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect x="4" y="8" width="8" height="8" fill="%23fff"/><rect x="4" y="12" width="4" height="4" fill="%23000"/><rect x="8" y="12" width="4" height="4" fill="%23000"/><rect x="4" y="4" width="4" height="4" fill="%23fff"/></svg>');
          image-rendering: pixelated;
          animation: jump 0.5s infinite alternate;
        }
        
        @keyframes jump {
          from { transform: translateY(0); }
          to { transform: translateY(-10px); }
        }
        
        .pixel-button {
          background: #fff;
          color: #000;
          border: none;
          padding: 1rem 2rem;
          font-family: 'Press Start 2P', cursive;
          font-size: 1rem;
          cursor: pointer;
          position: relative;
          margin-top: 1rem;
          box-shadow: 4px 4px 0 #888;
        }
        
        .pixel-button:hover {
          background: #ff0;
          box-shadow: 4px 4px 0 #f00;
        }
      </style>
      <div class="intro-overlay" id="intro-overlay">
        <div class="title-container">
          <h1 class="intro-title">DINO DASH</h1>
          <div class="pixel-dino"></div>
          <p>THE ULTIMATE 8-BIT ADVENTURE</p>
        </div>
        <button class="pixel-button" id="start-button">PRESS START</button>
      </div>
    `;
  }

  showIntro() {
    const introShown = localStorage.getItem('introShown');
    if (!introShown) {
      const overlay = this.shadowRoot.getElementById('intro-overlay');
      const startButton = this.shadowRoot.getElementById('start-button');
      
      startButton.addEventListener('click', () => {
        overlay.style.opacity = '0';
        setTimeout(() => {
          overlay.style.display = 'none';
          localStorage.setItem('introShown', 'true');
        }, 300);
      });
    } else {
      this.shadowRoot.innerHTML = ''; // Hide intro if already shown
    }
  }
}

customElements.define('custom-intro', CustomIntro);