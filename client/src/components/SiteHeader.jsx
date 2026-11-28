import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useStore } from '../hooks/useStore.js'

const categories = ['Clothing', 'Shoes', 'Accessories']

function SiteHeader() {
  const {
    cart,
    category,
    openAuth,
    search,
    setCategory,
    setSearch,
    user,
    wishlistIds,
  } = useStore()
  const [searchValue, setSearchValue] = useState(search)
  const location = useLocation()
  const navigate = useNavigate()
  const isShop = location.pathname === '/'

  function chooseCategory(value) {
    setCategory(value)
    if (!isShop) navigate('/')
    else document.querySelector('#collection')?.scrollIntoView({ behavior: 'smooth' })
  }

  function submitSearch(event) {
    event.preventDefault()
    setSearch(searchValue.trim())
    if (!isShop) navigate('/')
  }

  return (
    <>
      <div className="announcement">
        A little more you, in every outfit <span>✦</span> Complimentary shipping
        over ₹2,500
      </div>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="StyleSense home">
          <span className="brand-mark">
            s<span>.</span>
          </span>
          <span className="brand-name">
            style<span>sense</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          <Link
            className={`nav-link${isShop && !category ? ' active' : ''}`}
            to="/"
            onClick={() => setCategory('')}
          >
            Shop
          </Link>
          {categories.map((item) => (
            <button
              className={`nav-link${isShop && category === item ? ' active' : ''}`}
              key={item}
              type="button"
              onClick={() => chooseCategory(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <form className="search-form" role="search" onSubmit={submitSearch}>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Find your next favourite"
            aria-label="Search products"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />
          <button className="sr-only" type="submit">
            Search
          </button>
        </form>

        <div className="header-actions">
          <button
            className="header-action"
            type="button"
            aria-label={user ? 'Open your style profile' : 'Sign in'}
            onClick={() => (user ? navigate('/profile') : openAuth('login'))}
          >
            <span className="action-icon" aria-hidden="true">
              ♙
            </span>
            <span className="action-label">{user ? 'My style' : 'Sign in'}</span>
          </button>
          <Link className="header-action" to="/wishlist" aria-label="Open wishlist">
            <span className="action-icon" aria-hidden="true">
              ♡
            </span>
            <span className="action-label">Saved</span>
            <span className="count-badge">{wishlistIds.size}</span>
          </Link>
          <Link className="header-action bag-action" to="/cart" aria-label="Open shopping bag">
            <span className="action-icon" aria-hidden="true">
              ▱
            </span>
            <span className="action-label">Bag</span>
            <span className="count-badge">{cart.itemCount}</span>
          </Link>
        </div>
      </header>
    </>
  )
}

export default SiteHeader
