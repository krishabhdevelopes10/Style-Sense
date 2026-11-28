import { useMemo } from 'react'
import ProductGrid from '../components/ProductGrid.jsx'
import { useStore } from '../hooks/useStore.js'

const categories = ['Clothing', 'Shoes', 'Accessories']

function sortProducts(products, sort) {
  const sorted = [...products]
  if (sort === 'price-low') sorted.sort((a, b) => a.price - b.price)
  if (sort === 'price-high') sorted.sort((a, b) => b.price - a.price)
  if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
  return sorted
}

function HomePage() {
  const {
    category,
    products,
    recommendations,
    setCategory,
    setSort,
    sort,
    user,
  } = useStore()
  const sortedProducts = useMemo(() => sortProducts(products, sort), [products, sort])

  return (
    <div className="view active" id="shop-view">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" /> A wardrobe that gets you
          </p>
          <h1>
            Good style.
            <br />
            <em>More you.</em>
          </h1>
          <p className="hero-description">
            Thoughtful pieces for the way you actually live. Find the things that feel like you.
          </p>
          <button
            className="button button-dark"
            type="button"
            onClick={() => document.querySelector('#collection')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Explore the collection <span aria-hidden="true">↗</span>
          </button>
          <div className="hero-note">
            <span className="avatar-stack">
              <i>J</i>
              <i>A</i>
              <i>M</i>
            </span>
            <span>Made for your kind of everyday</span>
          </div>
        </div>
        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=90"
            alt="Friends enjoying a sunny afternoon in their favourite outfits"
          />
          <div className="image-note">
            <span className="note-sparkle">✳</span>
            <span>
              Wear what feels right.
              <small>That’s always in style.</small>
            </span>
          </div>
        </div>
        <div className="hero-index">
          01 <span>/</span> 03
        </div>
      </section>

      <section className="trust-strip" aria-label="Our promises">
        <span>
          <i>✳</i> Picked with intention
        </span>
        <span>
          <i>↺</i> Easy 7-day returns
        </span>
        <span>
          <i>♡</i> Style, without the rules
        </span>
      </section>

      <section className="recommendation-section content-width">
        <div className="section-heading recommendation-heading">
          <div>
            <p className="eyebrow">A good place to start</p>
            <h2 id="recommendation-title">
              A little <em>like you.</em>
            </h2>
          </div>
          <p className="section-aside" id="recommendation-caption">
            {user ? 'Picked around the styles you love.' : 'A few thoughtful favourites to get you started.'}
          </p>
        </div>
        <ProductGrid products={recommendations} className="recommendation-grid" />
      </section>

      <section className="collection-section content-width" id="collection">
        <div className="section-heading collection-heading">
          <div>
            <p className="eyebrow">The good stuff</p>
            <h2>
              Find your <em>favourites.</em>
            </h2>
          </div>
          <label className="sort-control">
            Sort by
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
        <div className="category-filters" aria-label="Filter by category">
          <button
            className={`filter-chip${category ? '' : ' selected'}`}
            type="button"
            onClick={() => setCategory('')}
          >
            Everything
          </button>
          {categories.map((item) => (
            <button
              className={`filter-chip${category === item ? ' selected' : ''}`}
              key={item}
              type="button"
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="result-caption">
          {products.length} {products.length === 1 ? 'piece' : 'pieces'} to explore
        </p>
        {sortedProducts.length > 0 ? (
          <ProductGrid products={sortedProducts} />
        ) : (
          <p className="empty-state">No pieces found. Try another search or category.</p>
        )}
      </section>

      <section className="newsletter content-width">
        <div>
          <p className="eyebrow">A note from us</p>
          <h2>
            Less noise.
            <br />
            <em>More good things.</em>
          </h2>
        </div>
        <p>
          We believe your best outfit is the one you feel like yourself in. Here’s to finding more
          of those.
        </p>
        <span className="newsletter-flower" aria-hidden="true">
          ✳
        </span>
      </section>
    </div>
  )
}

export default HomePage
