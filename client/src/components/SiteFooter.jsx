import { Link } from 'react-router-dom'

function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="brand footer-brand" to="/" aria-label="StyleSense home">
        <span className="brand-mark">
          s<span>.</span>
        </span>
        <span className="brand-name">
          style<span>sense</span>
        </span>
      </Link>
      <p>Wear what feels right. That’s always in style.</p>
      <span>
        Thoughtfully made for your everyday <span className="footer-heart">♡</span>
      </span>
    </footer>
  )
}

export default SiteFooter
