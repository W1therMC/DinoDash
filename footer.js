
class CustomFooter extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        footer {
          background: white;
          padding: 10px;
          border-top: 1px solid #ddd;
          text-align: center;
          font-size: 0.8rem;
          color: #666;
        }
      </style>
      <footer>
        &copy; ${new Date().getFullYear()} Dino Dash
      </footer>
`;
  }
}
customElements.define('custom-footer', CustomFooter);