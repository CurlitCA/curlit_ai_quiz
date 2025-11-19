import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useMobile } from '../hooks/useMobile'

export default function Results({ 
  recommendations, 
  upsellMessage, 
  source,
  hairTypeName,
  hairTypeDescription,
  routineSteps,
  productInstructions,
  onStartOver
}) {
  const isMobile = useMobile()
  const [products, setProducts] = useState({})
  const [productUrls, setProductUrls] = useState({})
  const [loading, setLoading] = useState(true)
  const [expandedProduct, setExpandedProduct] = useState(null)
  const [quantities, setQuantities] = useState({}) // Track quantity for each product
  const [focusedProductIndex, setFocusedProductIndex] = useState(null) // Track which product is in focused/expanded view

  // Fetch products and product URLs from Supabase
  useEffect(() => {
    const fetchData = async () => {
      if (!recommendations || recommendations.length === 0) {
        setLoading(false)
        return
      }

      try {
        // Fetch products
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .in('id', recommendations)

        if (productsError) {
          console.error('Error fetching products:', productsError)
          setLoading(false)
          return
        }
        
        if (productsData && productsData.length > 0) {
          const productsMap = {}
          const initialQuantities = {}
          productsData.forEach((product) => {
            productsMap[product.id] = {
              ...product,
              imageUrl: product.image_url,
              items: product.items || null,
              variantId: product.variant_id || null
            }
            // Initialize quantity to 1 for each product
            initialQuantities[product.id] = 1
          })
          setProducts(productsMap)
          setQuantities(initialQuantities)
        }

        // Fetch product URLs if source is provided
        if (source) {
          const { data: urlsData, error: urlsError } = await supabase
            .from('product_urls')
            .select('product_id, url')
            .eq('source', source)
            .in('product_id', recommendations)

          if (!urlsError && urlsData) {
            const urlMap = {}
            urlsData.forEach((item) => {
              urlMap[item.product_id] = item.url
            })
            setProductUrls(urlMap)
          }
        }
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [source, recommendations])

  // Helper function to build cart URL for multiple products
  const buildCartUrl = (productIds) => {
    const cartItems = []
    productIds.forEach((productId) => {
      const product = products[productId]
      if (product && product.variantId) {
        const quantity = quantities[productId] || 1
        cartItems.push(`${product.variantId}:${quantity}`)
      }
    })
    if (cartItems.length > 0) {
      return `https://curlit.ca/cart/${cartItems.join(',')}`
    }
    return null
  }

  // Get all products with variant IDs
  const productsWithVariants = recommendations.filter((productId) => {
    const product = products[productId]
    return product && product.variantId
  })

  // Check if we can add all to cart
  const canAddAllToCart = productsWithVariants.length > 0

  // Handle quantity change
  const handleQuantityChange = (productId, delta) => {
    setQuantities((prev) => {
      const current = prev[productId] || 1
      const newQuantity = Math.max(1, current + delta)
      return { ...prev, [productId]: newQuantity }
    })
  }

  // Get cart URL for a product
  const getProductCartUrl = (productId) => {
    const product = products[productId]
    if (product && product.variantId) {
      const quantity = quantities[productId] || 1
      return `https://curlit.ca/cart/${product.variantId}:${quantity}`
    }
    // Fallback to original product URL
    return productUrls[productId] || '#'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-primary-200 border-t-primary rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-xl text-gray-600 font-semibold">Loading your personalized results...</p>
        </div>
      </div>
    )
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <p className="text-xl text-gray-600">No recommendations available at this time.</p>
        </div>
      </div>
    )
  }

  // Mobile Layout - Full Screen Native App Style
  if (isMobile) {
    return (
      <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-primary via-primary-600 to-secondary overflow-hidden flex flex-col" style={{ height: '100dvh' }}>
        {/* Status Bar Spacer */}
        <div className="h-safe-top bg-transparent"></div>
        
        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto overscroll-y-contain">
          <div className="px-4 pt-4 pb-24">
            {/* Header Section */}
            <div className="mb-6">
              <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full mb-3">
                <span className="text-white text-xs font-bold uppercase tracking-wider">
                  the verdict's in
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">
                your hair's got a type
              </h1>
              <h2 className="text-xl font-bold text-white mb-3">
                {hairTypeName || 'Your Hair Type'}
              </h2>
              <p className="text-sm text-white/90 leading-relaxed mb-2">
                {hairTypeDescription || 'Your hair has unique characteristics that deserve personalized care.'}
              </p>
              <p className="text-xs text-white/70 italic">
                if you don't see your exact hair twin in our pics, don't worry. You're still {hairTypeName?.toLowerCase() || 'unique'}, and you still belong here.
              </p>
            </div>

            {/* Routine Steps Section */}
            {routineSteps && routineSteps.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-4">your personal routine</h3>
                <div className="flex gap-4 overflow-x-auto overscroll-x-contain pb-2 -mx-4 px-4 snap-x snap-mandatory scrollbar-hide">
                  {routineSteps.map((step) => (
                    <div 
                      key={step.stepNumber} 
                      className="flex-shrink-0 w-[85vw] max-w-sm bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/20 snap-start"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-10 h-10 bg-white rounded-xl flex items-center justify-center">
                          <span className="text-base font-bold text-primary">{step.stepNumber}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-base font-bold text-white mb-1">Step {step.stepNumber}: {step.title}</h4>
                          <p className="text-sm text-white/90 leading-relaxed">{step.instruction}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Products Section */}
            {focusedProductIndex === null ? (
              <>
                <div className="flex gap-4 overflow-x-auto overscroll-x-contain pb-2 -mx-4 px-4 snap-x snap-mandatory scrollbar-hide mb-6">
                  {recommendations.map((productId, index) => {
                    const product = products[productId]
                    if (!product) return null

                    const productUrl = productUrls[productId]
                    const hasUrl = !!productUrl || (product && product.variantId)
                    const instructions = productInstructions[productId] || {}
                    // In the sliding cards view, instructions are not expanded by default
                    const isExpanded = false

                    return (
                      <div 
                        key={productId}
                        data-product-id={productId}
                        className="flex-shrink-0 w-[85vw] max-w-sm bg-white/20 backdrop-blur-md rounded-2xl overflow-hidden border border-white/20 relative snap-start"
                      >
                    {/* Next Product Button - Top Right Corner */}
                    {focusedProductIndex !== null && index < recommendations.length - 1 && (
                      <button
                        onClick={() => {
                          const nextIndex = index + 1
                          const nextProductId = recommendations[nextIndex]
                          setFocusedProductIndex(nextIndex)
                          setExpandedProduct(nextProductId)
                          setTimeout(() => {
                            document.querySelector(`[data-product-id="${nextProductId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                          }, 100)
                        }}
                        className="absolute top-3 right-3 z-10 px-4 py-2 bg-white text-primary rounded-xl font-semibold text-sm shadow-lg active:scale-95 transition-all duration-200 flex items-center gap-1"
                      >
                        Next →
                      </button>
                    )}
                    
                    {/* Product Header */}
                    <div className="p-4">
                      <div className="flex flex-col gap-4">
                        {product.imageUrl && (
                          <div className="w-full h-48 rounded-xl overflow-hidden shadow-lg">
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/400?text=Product+Image'
                              }}
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-white mb-1">
                            {product.name}
                          </h3>
                          <p className="text-sm text-white/80 mb-3">{product.description}</p>
                          <div className="flex flex-col gap-3">
                            <span className="text-2xl font-bold text-white">
                              ${Number(product.price).toFixed(2)} {product.currency}
                            </span>
                            
                            {/* Quantity Controls */}
                            {product.variantId && (
                              <div className="flex items-center justify-center gap-4 mb-2">
                                <button
                                  onClick={() => handleQuantityChange(productId, -1)}
                                  className="w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-lg font-bold active:scale-95 transition-all duration-200"
                                >
                                  −
                                </button>
                                <span className="text-white font-bold text-lg min-w-[30px] text-center">
                                  {quantities[productId] || 1}
                                </span>
                                <button
                                  onClick={() => handleQuantityChange(productId, 1)}
                                  className="w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-lg font-bold active:scale-95 transition-all duration-200"
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </div>
                          
                          {/* Add to Cart Button - Separate section */}
                          <div className="mt-3">
                            {hasUrl ? (
                              <a
                                href={getProductCartUrl(productId)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full px-6 py-3 bg-white text-primary rounded-xl font-semibold text-center shadow-lg active:scale-95 transition-all duration-200 block"
                              >
                                Add to bag →
                              </a>
                            ) : (
                              <button 
                                disabled
                                className="w-full px-6 py-3 bg-white/10 text-white/30 rounded-xl font-semibold cursor-not-allowed"
                              >
                                Add to bag
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Product Instructions - Expandable */}
                    {instructions && instructions.steps && instructions.steps.length > 0 && (
                      <div className="border-t border-white/20">
                        <button
                          onClick={() => {
                            if (focusedProductIndex === null) {
                              // Enter focused view
                              setFocusedProductIndex(index)
                              setExpandedProduct(productId)
                            } else {
                              // Exit focused view
                              setFocusedProductIndex(null)
                              setExpandedProduct(null)
                            }
                          }}
                          className="w-full px-4 py-3 flex items-center justify-between bg-white/10 active:bg-white/20 transition-colors"
                        >
                          <h4 className="text-sm font-bold text-white">
                            {instructions.title || `How to use ${product.name}`}
                          </h4>
                          <svg 
                            className="w-5 h-5 text-white transform transition-transform duration-300"
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        {isExpanded && (
                          <div className="px-4 pb-4 bg-white/5 animate-fadeIn">
                            <div className="space-y-3 pt-3">
                              {instructions.steps.map((step, idx) => (
                                <div key={idx} className="flex gap-3 items-start">
                                  <div className="flex-shrink-0 w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                                    <span className="text-xs font-bold text-primary">{idx + 1}</span>
                                  </div>
                                  <p className="text-sm text-white/90 flex-1 pt-1 leading-relaxed">{step}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                      </div>
                    )
                  })}
                </div>

                {/* Add All to Cart Button - Centered under product cards */}
                {recommendations.some(id => products[id]?.variantId) && (
                  <div className="flex justify-center mb-6">
                    <a
                      href={buildCartUrl(recommendations)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-8 py-4 bg-white text-primary rounded-xl font-semibold text-center shadow-lg active:scale-95 transition-all duration-200"
                    >
                      Add All to Cart →
                    </a>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-4">
                {recommendations.map((productId, index) => {
                  const product = products[productId]
                  if (!product) return null

                  // If focused view is active, only show the focused product
                  if (focusedProductIndex !== null && index !== focusedProductIndex) {
                    return null
                  }

                  const productUrl = productUrls[productId]
                  const hasUrl = !!productUrl || (product && product.variantId)
                  const instructions = productInstructions[productId] || {}
                  // Auto-expand if this is the focused product
                  const isExpanded = focusedProductIndex === index || expandedProduct === productId

                  return (
                    <div 
                      key={productId}
                      data-product-id={productId}
                      className="bg-white/20 backdrop-blur-md rounded-2xl overflow-hidden border border-white/20 relative"
                    >
                      {/* Next Product Button - Top Right Corner */}
                      {focusedProductIndex !== null && index < recommendations.length - 1 && (
                        <button
                          onClick={() => {
                            const nextIndex = index + 1
                            const nextProductId = recommendations[nextIndex]
                            setFocusedProductIndex(nextIndex)
                            setExpandedProduct(nextProductId)
                            setTimeout(() => {
                              document.querySelector(`[data-product-id="${nextProductId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                            }, 100)
                          }}
                          className="absolute top-3 right-3 z-10 px-4 py-2 bg-white text-primary rounded-xl font-semibold text-sm shadow-lg active:scale-95 transition-all duration-200 flex items-center gap-1"
                        >
                          Next →
                        </button>
                      )}
                      
                      {/* Product Header */}
                      <div className="p-4">
                        <div className="flex flex-col gap-4">
                          {product.imageUrl && (
                            <div className="w-full h-48 rounded-xl overflow-hidden shadow-lg">
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.src = 'https://via.placeholder.com/400?text=Product+Image'
                                }}
                              />
                            </div>
                          )}
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-white mb-1">
                              {product.name}
                            </h3>
                            <p className="text-sm text-white/80 mb-3">{product.description}</p>
                            <div className="flex flex-col gap-3">
                              <span className="text-2xl font-bold text-white">
                                ${Number(product.price).toFixed(2)} {product.currency}
                              </span>
                              
                              {/* Quantity Controls */}
                              {product.variantId && (
                                <div className="flex items-center justify-center gap-4 mb-2">
                                  <button
                                    onClick={() => handleQuantityChange(productId, -1)}
                                    className="w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-lg font-bold active:scale-95 transition-all duration-200"
                                  >
                                    −
                                  </button>
                                  <span className="text-white font-bold text-lg min-w-[30px] text-center">
                                    {quantities[productId] || 1}
                                  </span>
                                  <button
                                    onClick={() => handleQuantityChange(productId, 1)}
                                    className="w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-lg font-bold active:scale-95 transition-all duration-200"
                                  >
                                    +
                                  </button>
                                </div>
                              )}
                            </div>
                            
                            {/* Add to Cart Button - Separate section */}
                            <div className="mt-3">
                              {hasUrl ? (
                                <a
                                  href={getProductCartUrl(productId)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full px-6 py-3 bg-white text-primary rounded-xl font-semibold text-center shadow-lg active:scale-95 transition-all duration-200 block"
                                >
                                  Add to bag →
                                </a>
                              ) : (
                                <button 
                                  disabled
                                  className="w-full px-6 py-3 bg-white/10 text-white/30 rounded-xl font-semibold cursor-not-allowed"
                                >
                                  Add to bag
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Product Instructions - Expandable */}
                      {instructions && instructions.steps && instructions.steps.length > 0 && (
                        <div className="border-t border-white/20">
                          <button
                            onClick={() => {
                              if (focusedProductIndex === null) {
                                // Enter focused view
                                setFocusedProductIndex(index)
                                setExpandedProduct(productId)
                              } else {
                                // Exit focused view
                                setFocusedProductIndex(null)
                                setExpandedProduct(null)
                              }
                            }}
                            className="w-full px-4 py-3 flex items-center justify-between bg-white/10 active:bg-white/20 transition-colors"
                          >
                            <h4 className="text-sm font-bold text-white">
                              {instructions.title || `How to use ${product.name}`}
                            </h4>
                            <svg 
                              className={`w-5 h-5 text-white transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                              fill="none" 
                              stroke="currentColor" 
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          {isExpanded && (
                            <div className="px-4 pb-4 bg-white/5 animate-fadeIn">
                              <div className="space-y-3 pt-3">
                                {instructions.steps.map((step, idx) => (
                                  <div key={idx} className="flex gap-3 items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                                      <span className="text-xs font-bold text-primary">{idx + 1}</span>
                                    </div>
                                    <p className="text-sm text-white/90 flex-1 pt-1 leading-relaxed">{step}</p>
                                  </div>
                                ))}
                              </div>
                              
                              {/* Next Button - Only show in focused view */}
                              {focusedProductIndex !== null && index < recommendations.length - 1 && (
                                <div className="mt-6 pt-6 border-t border-white/20">
                                  <button
                                    onClick={() => {
                                      const nextIndex = index + 1
                                      const nextProductId = recommendations[nextIndex]
                                      setFocusedProductIndex(nextIndex)
                                      setExpandedProduct(nextProductId)
                                      setTimeout(() => {
                                        document.querySelector(`[data-product-id="${nextProductId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                                      }, 100)
                                    }}
                                    className="w-full px-6 py-3 bg-white text-primary rounded-xl font-semibold shadow-lg active:scale-95 transition-all duration-200"
                                  >
                                    Next Product →
                                  </button>
                                </div>
                              )}
                              
                              {/* Back Button - Only show in focused view */}
                              {focusedProductIndex !== null && (
                                <div className="mt-4">
                                  <button
                                    onClick={() => {
                                      setFocusedProductIndex(null)
                                      setExpandedProduct(null)
                                    }}
                                    className="w-full px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-semibold border border-white/30 active:scale-95 transition-all duration-200"
                                  >
                                    ← Back to All Products
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {/* Upsell Message */}
            {upsellMessage && (
              <div className="mt-6 bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-white rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-sm text-white/90 leading-relaxed flex-1">{upsellMessage}</p>
                </div>
              </div>
            )}

            {/* Start Over Button */}
            {onStartOver && (
              <div className="mt-6 pt-6 border-t border-white/20">
                <button
                  onClick={onStartOver}
                  className="w-full px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-semibold border border-white/30 hover:bg-white/30 active:scale-95 transition-all duration-200"
                >
                  Start Over
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Desktop Layout
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50/30 to-secondary-50/20">
      {/* Full Width Content */}
      <div className="w-full max-w-6xl mx-auto flex flex-col p-6 lg:p-12">
        {/* Header Section */}
        <div className="mb-8">
          <div className="inline-block px-4 py-2 bg-primary/10 rounded-full mb-4">
            <span className="text-primary font-bold text-sm uppercase tracking-wider">
              the verdict's in
            </span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-primary mb-3">
            your hair's got a type
          </h1>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            {hairTypeName || 'Your Hair Type'}
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed mb-3">
            {hairTypeDescription || 'Your hair has unique characteristics that deserve personalized care.'}
          </p>
          <p className="text-sm text-gray-500 italic">
            if you don't see your exact hair twin in our pics, don't worry. You're still {hairTypeName?.toLowerCase() || 'unique'}, and you still belong here.
          </p>
        </div>

        {/* Routine Steps Section */}
        {routineSteps && routineSteps.length > 0 && (
          <div className="mb-10">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">your personal routine</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routineSteps.map((step) => (
                <div 
                  key={step.stepNumber} 
                  className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-white/20 hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-primary to-primary-600 rounded-xl flex items-center justify-center shadow-lg">
                      <span className="text-xl font-bold text-white">{step.stepNumber}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900 mb-2">Step {step.stepNumber}: {step.title}</h4>
                      <p className="text-gray-600 text-sm leading-relaxed">{step.instruction}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Products Section */}
        <div className={focusedProductIndex === null ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "space-y-6"}>
          {recommendations.map((productId, index) => {
            const product = products[productId]
            if (!product) return null

            // If focused view is active, only show the focused product
            if (focusedProductIndex !== null && index !== focusedProductIndex) {
              return null
            }

            const productUrl = productUrls[productId]
            const hasUrl = !!productUrl || (product && product.variantId)
            const instructions = productInstructions[productId] || {}
            // Auto-expand if this is the focused product
            const isExpanded = focusedProductIndex === index || expandedProduct === productId

            return (
              <div 
                key={productId}
                data-product-id={productId}
                className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-white/20 transform transition-all duration-300 hover:shadow-3xl relative"
              >
                {/* Next Product Button - Top Right Corner */}
                {focusedProductIndex !== null && index < recommendations.length - 1 && (
                  <button
                    onClick={() => {
                      const nextIndex = index + 1
                      const nextProductId = recommendations[nextIndex]
                      setFocusedProductIndex(nextIndex)
                      setExpandedProduct(nextProductId)
                      setTimeout(() => {
                        document.querySelector(`[data-product-id="${nextProductId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }, 100)
                    }}
                    className="absolute top-4 right-4 z-10 px-5 py-2.5 bg-gradient-to-r from-primary to-primary-600 text-white rounded-xl font-semibold text-sm shadow-xl hover:from-primary-600 hover:to-primary transition-all duration-300 transform hover:scale-105 flex items-center gap-1"
                  >
                    Next →
                  </button>
                )}
                
                {/* Product Header */}
                <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/10 p-6 lg:p-8">
                  <div className="flex flex-col md:flex-row gap-6 items-center">
                    {product.imageUrl && (
                      <div className="w-32 h-32 md:w-40 md:h-40 flex-shrink-0 rounded-2xl overflow-hidden shadow-lg transform hover:scale-105 transition-transform duration-300">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/400?text=Product+Image'
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1 text-center md:text-left">
                      <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                        {product.name}
                      </h3>
                      <p className="text-gray-600 mb-4">{product.description}</p>
                      
                      {/* Price and Quantity Section */}
                      <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 mb-4">
                        <span className="text-3xl font-bold text-primary">
                          ${Number(product.price).toFixed(2)} {product.currency}
                        </span>
                        
                        {/* Quantity Controls */}
                        {product.variantId && (
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleQuantityChange(productId, -1)}
                              className="w-12 h-12 bg-gray-100 hover:bg-gray-200 text-primary rounded-xl font-bold transition-all duration-200 hover:scale-105"
                            >
                              −
                            </button>
                            <span className="text-primary font-bold text-xl min-w-[40px] text-center">
                              {quantities[productId] || 1}
                            </span>
                            <button
                              onClick={() => handleQuantityChange(productId, 1)}
                              className="w-12 h-12 bg-gray-100 hover:bg-gray-200 text-primary rounded-xl font-bold transition-all duration-200 hover:scale-105"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                      
                      {/* Add to Cart Button - Separate section */}
                      <div className="flex justify-center md:justify-start">
                        {hasUrl ? (
                          <a
                            href={getProductCartUrl(productId)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-8 py-3 bg-gradient-to-r from-primary to-primary-600 text-white rounded-2xl font-semibold hover:from-primary-600 hover:to-primary shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                          >
                            Add to bag →
                          </a>
                        ) : (
                          <button 
                            disabled
                            className="px-8 py-3 bg-gray-300 text-gray-500 rounded-2xl font-semibold cursor-not-allowed"
                          >
                            Add to bag
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Product Instructions - Expandable */}
                {instructions && instructions.steps && instructions.steps.length > 0 && (
                  <div className="border-t border-gray-200">
                    <button
                      onClick={() => {
                        if (focusedProductIndex === null) {
                          // Enter focused view
                          setFocusedProductIndex(index)
                          setExpandedProduct(productId)
                        } else {
                          // Exit focused view
                          setFocusedProductIndex(null)
                          setExpandedProduct(null)
                        }
                      }}
                      className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <h4 className="text-xl font-bold text-gray-900">
                        {instructions.title || `How to use ${product.name}`}
                      </h4>
                      <svg 
                        className={`w-6 h-6 text-primary transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isExpanded && (
                      <div className="px-6 pb-6 bg-gray-50/50 animate-fadeIn">
                        <div className="space-y-4 pt-4">
                          {instructions.steps.map((step, idx) => (
                            <div key={idx} className="flex gap-4 items-start">
                              <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-primary to-primary-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
                                {idx + 1}
                              </div>
                              <p className="text-gray-700 flex-1 pt-2 leading-relaxed">{step}</p>
                            </div>
                          ))}
                        </div>
                        
                        {/* Next Button - Only show in focused view */}
                        {focusedProductIndex !== null && index < recommendations.length - 1 && (
                          <div className="mt-6 pt-6 border-t border-gray-200">
                            <button
                              onClick={() => {
                                const nextIndex = index + 1
                                const nextProductId = recommendations[nextIndex]
                                setFocusedProductIndex(nextIndex)
                                setExpandedProduct(nextProductId)
                                // Scroll to top of product
                                setTimeout(() => {
                                  document.querySelector(`[data-product-id="${nextProductId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                                }, 100)
                              }}
                              className="w-full px-8 py-4 bg-gradient-to-r from-primary to-primary-600 text-white rounded-2xl font-semibold hover:from-primary-600 hover:to-primary shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                            >
                              Next Product →
                            </button>
                          </div>
                        )}
                        
                        {/* Back Button - Only show in focused view */}
                        {focusedProductIndex !== null && (
                          <div className="mt-4">
                            <button
                              onClick={() => {
                                setFocusedProductIndex(null)
                                setExpandedProduct(null)
                              }}
                              className="w-full px-8 py-4 bg-white border-2 border-primary text-primary rounded-2xl font-semibold hover:bg-primary hover:text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                            >
                              ← Back to All Products
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Upsell Message */}
        {upsellMessage && (
          <div className="mt-10 bg-gradient-to-r from-primary/10 to-secondary/10 backdrop-blur-lg rounded-3xl p-8 border-l-4 border-primary shadow-lg">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-gray-800 text-lg leading-relaxed flex-1">{upsellMessage}</p>
            </div>
          </div>
        )}

        {/* Start Over Button */}
        {onStartOver && (
          <div className="mt-8 pt-8 border-t border-gray-200">
            <button
              onClick={onStartOver}
              className="w-full px-8 py-4 bg-white border-2 border-primary text-primary rounded-2xl font-semibold hover:bg-primary hover:text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Start Over
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
