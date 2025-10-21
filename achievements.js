class CustomAchievements extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  render() {
    const isGuest = this.getAttribute('is-guest') === 'true';
    const achievements = JSON.parse(this.getAttribute('achievements') || '[]');

    this.shadowRoot.innerHTML = `
      <style>
        .achievements-container {
          background: white;
          border-radius: 0.5rem;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: #4f46e5;
        }
        .achievement {
          display: flex;
          gap: 1rem;
          padding: 0.75rem 0;
          border-bottom: 1px solid #e5e7eb;
          align-items: center;
        }
        .achievement:last-child {
          border-bottom: none;
        }
        .achievement-icon {
          color: #8b5cf6;
          flex-shrink: 0;
        }
        .achievement-details {
          flex-grow: 1;
        }
        .achievement-name {
          font-weight: 600;
          margin-bottom: 0.25rem;
        }
        .achievement-description {
          font-size: 0.875rem;
          color: #6b7280;
        }
        .achievement-score {
          font-weight: 500;
          color: #4f46e5;
          font-size: 0.875rem;
        }
        .locked {
          opacity: 0.6;
        }
        .guest-message {
          background: #fef2f2;
          color: #b91c1c;
          padding: 1rem;
          border-radius: 0.375rem;
          margin-top: 1rem;
          font-size: 0.875rem;
        }
      </style>
      <div class="achievements-container">
        <h2><i data-feather="star"></i> Achievements</h2>
        ${isGuest ? `
          <div class="guest-message">
            You may have earned achievements, but you cannot earn achievements without being a member.
          </div>
        ` : ''}
        <div id="achievements-list">
          ${achievements.map(ach => `
            <div class="achievement ${ach.earned ? '' : 'locked'}">
              <div class="achievement-icon">
                <i data-feather="${ach.earned ? 'award' : 'lock'}"></i>
              </div>
              <div class="achievement-details">
                <div class="achievement-name">${ach.name}</div>
                <div class="achievement-description">${ach.description}</div>
              </div>
              <div class="achievement-score">${ach.score}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    feather.replace();
  }
}

customElements.define('custom-achievements', CustomAchievements);