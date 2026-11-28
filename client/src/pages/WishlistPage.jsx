import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid.jsx'
import { useStore } from '../hooks/useStore.js'

function WishlistPage() {
  const { handleError, loadWishlist, wishlistItems } = useStore()
  const navigate = useNavigate()

  useEffect(() => {
    loadWishlist().catch(handleError)
  }, [handleError, loadWishlist])

  return (
    <section className="view content-width inner-view" id="wishlist-view">
      <div className="page-heading">
        <p className="eyebrow">The pieces you love</p>
        <h1>
          Your <em>saved things.</em>
        </h1>
      </div>
      {wishlistItems.length ? (
        <ProductGrid products={wishlistItems} />
      ) : (
        <div className="empty-panel">
          <span>♡</span>
          <h2>A little room for future favourites.</h2>
          <p>Tap the heart on a piece you love and it’ll be waiting here.</p>
          <button className="button button-dark" type="button" onClick={() => navigate('/')}>
            Explore the collection
          </button>
        </div>
      )}
    </section>
  )
}

export default WishlistPage
