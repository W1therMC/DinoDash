
class CustomNavbar extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        nav {
          background: white;
          padding: 10px;
          border-bottom: 1px solid #ddd;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .logo {
          color: #333;
          font-weight: bold;
          font-size: 1.2rem;
          text-decoration: none;
        }
        .user-info {
          font-size: 0.9rem;
        }
      </style>
      <nav>
        <a href="/" class="logo">Dino Dash</a>
        <div class="user-info">
          <span id="username">Guest</span>
        </div>
      </nav>
`;
  }
}
customElements.define('custom-navbar', CustomNavbar);