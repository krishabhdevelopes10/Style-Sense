import { useStore } from '../hooks/useStore.js'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function ProductCard({ product }) {
  const { handleError, openProduct, toggleWishlist, wishlistIds } = useStore()
  const saved = wishlistIds.has(product.id)

  async function handleWishlist(event) {
    event.stopPropagation()
    try {
      await toggleWishlist(product)
    } catch (error) {
      handleError(error)
    }
  }

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <button
          className="product-open"
          type="button"
          onClick={() => openProduct(product)}
          aria-label={`View ${product.name}`}
        />
        <img
          className="product-image"
          src={product.image}
          alt={product.name}
          loading="lazy"
        />
        <span className="product-badge">{product.category}</span>
        <button
          className={`save-button${saved ? ' saved' : ''}`}
          type="button"
          onClick={handleWishlist}
          aria-label={`${saved ? 'Remove from' : 'Add to'} wishlist`}
          aria-pressed={saved}
        >
          {saved ? '♥' : '♡'}
        </button>
      </div>
      <div className="product-info">
        <p className="product-brand">{product.brand}</p>
        <div className="product-title-row">
          <button
            className="product-title"
            type="button"
            onClick={() => openProduct(product)}
          >
            {product.name}
          </button>
          <span className="product-rating">★ {Number(product.rating).toFixed(1)}</span>
        </div>
        <p className="product-price">
          {money.format(product.price)}{' '}
          <span className="old-price">{money.format(product.oldPrice)}</span>
        </p>
      </div>
    </article>
  )
}

export default ProductCard
