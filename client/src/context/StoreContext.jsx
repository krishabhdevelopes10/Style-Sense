import { useCallback, useEffect, useState } from 'react'
import { StoreContext } from './storeContext.js'
import { api } from '../services/api.js'

const emptyCart = { items: [], itemCount: 0, total: 0 }

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [wishlistItems, setWishlistItems] = useState([])
  const [wishlistIds, setWishlistIds] = useState(new Set())
  const [cart, setCart] = useState(emptyCart)
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('featured')
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [product, setProduct] = useState(null)
  const [notice, setNotice] = useState('')

  const dismissNotice = useCallback(() => setNotice(''), [])
  const openAuth = useCallback((mode = 'login') => {
    setAuthMode(mode)
    setAuthOpen(true)
  }, [])
  const closeAuth = useCallback(() => setAuthOpen(false), [])
  const openProduct = useCallback((selectedProduct) => setProduct(selectedProduct), [])
  const closeProduct = useCallback(() => setProduct(null), [])

  const refreshShop = useCallback(async () => {
    const query = new URLSearchParams()
    if (category) query.set('category', category)
    if (search) query.set('search', search)
    const [nextProducts, nextRecommendations] = await Promise.all([
      api(`/api/products?${query.toString()}`),
      api('/api/recommendations'),
    ])
    setProducts(nextProducts)
    setRecommendations(nextRecommendations)
  }, [category, search])

  const handleError = useCallback(
    (error) => {
      setNotice(error.message)
      if (error.status === 401) openAuth('login')
    },
    [openAuth],
  )

  const loadWishlist = useCallback(async () => {
    const items = await api('/api/wishlist')
    setWishlistItems(items)
    setWishlistIds(new Set(items.map((item) => item.id)))
  }, [])

  const loadCart = useCallback(async () => {
    const nextCart = await api('/api/cart')
    setCart(nextCart)
  }, [])

  useEffect(() => {
    let active = true

    async function loadShop() {
      try {
        const query = new URLSearchParams()
        if (category) query.set('category', category)
        if (search) query.set('search', search)
        const [nextProducts, nextRecommendations] = await Promise.all([
          api(`/api/products?${query.toString()}`),
          api('/api/recommendations'),
        ])
        if (!active) return
        setProducts(nextProducts)
        setRecommendations(nextRecommendations)
      } catch (error) {
        if (active) handleError(error)
      }
    }

    loadShop()
    return () => {
      active = false
    }
  }, [category, handleError, search])

  useEffect(() => {
    let active = true

    async function loadAccount() {
      try {
        const account = await api('/api/me')
        const [accountCart, savedProducts] = await Promise.all([
          api('/api/cart'),
          api('/api/wishlist'),
        ])
        if (!active) return
        setUser(account)
        setCart(accountCart)
        setWishlistItems(savedProducts)
        setWishlistIds(new Set(savedProducts.map((item) => item.id)))
      } catch (error) {
        if (error.status !== 401 && active) handleError(error)
      }
    }

    loadAccount()
    return () => {
      active = false
    }
  }, [handleError])

  async function finishAuthentication(account) {
    const [accountCart, savedProducts] = await Promise.all([
      api('/api/cart'),
      api('/api/wishlist'),
    ])
    setUser(account)
    setAuthOpen(false)
    setCart(accountCart)
    setWishlistItems(savedProducts)
    setWishlistIds(new Set(savedProducts.map((item) => item.id)))
    await refreshShop()
  }

  async function login(credentials) {
    const account = await api('/api/auth/login', {
      method: 'POST',
      body: credentials,
    })
    await finishAuthentication(account)
    setNotice('Welcome back.')
  }

  async function register(details) {
    const account = await api('/api/auth/register', {
      method: 'POST',
      body: details,
    })
    await finishAuthentication(account)
    setNotice('Welcome to StyleSense. Make yourself at home.')
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST', body: {} })
    setUser(null)
    setCart(emptyCart)
    setWishlistItems([])
    setWishlistIds(new Set())
    setNotice('You’re signed out. See you soon.')
  }

  async function toggleWishlist(item) {
    const wasSaved = wishlistIds.has(item.id)
    const savedIds = await api(
      wasSaved ? `/api/wishlist/${encodeURIComponent(item.id)}` : '/api/wishlist',
      {
        method: wasSaved ? 'DELETE' : 'POST',
        body: wasSaved ? undefined : { productId: item.id },
      },
    )
    setWishlistIds(new Set(savedIds))
    await loadWishlist()
    setNotice(wasSaved ? 'Removed from your saved things.' : 'Saved for a little later.')
  }

  async function addToCart(item, size) {
    const updatedCart = await api('/api/cart', {
      method: 'POST',
      body: { productId: item.id, size },
    })
    setCart(updatedCart)
  }

  async function updateCartItem(productId, size, quantity) {
    const updatedCart = await api(
      `/api/cart/${encodeURIComponent(productId)}/${encodeURIComponent(size)}`,
      { method: 'PATCH', body: { quantity: Number(quantity) } },
    )
    setCart(updatedCart)
  }

  async function removeCartItem(productId, size) {
    const updatedCart = await api(
      `/api/cart/${encodeURIComponent(productId)}/${encodeURIComponent(size)}`,
      { method: 'DELETE' },
    )
    setCart(updatedCart)
  }

  async function placeOrder() {
    const order = await api('/api/orders', { method: 'POST', body: {} })
    await loadCart()
    setNotice('Your demo order is placed. Find its details in your orders.')
    return order
  }

  const loadOrders = useCallback(() => api('/api/orders'), [])

  async function savePreferences(preferences) {
    const account = await api('/api/me/preferences', {
      method: 'PATCH',
      body: { preferences },
    })
    setUser(account)
    await refreshShop()
    setNotice('Your style profile is looking good.')
  }

  const value = {
    addToCart,
    authMode,
    authOpen,
    cart,
    category,
    closeAuth,
    closeProduct,
    dismissNotice,
    handleError,
    loadCart,
    loadOrders,
    loadWishlist,
    login,
    logout,
    notice,
    openAuth,
    openProduct,
    placeOrder,
    product,
    products,
    recommendations,
    refreshShop,
    register,
    removeCartItem,
    savePreferences,
    search,
    setAuthMode,
    setCategory,
    setNotice,
    setSearch,
    setSort,
    sort,
    toggleWishlist,
    updateCartItem,
    user,
    wishlistIds,
    wishlistItems,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

