import { useState, useEffect } from 'react'

export default function Loading({ imageUrls = [] }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    if (imageUrls.length === 0) return

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % imageUrls.length)
    }, 2000) // Change image every 2 seconds

    return () => clearInterval(interval)
  }, [imageUrls.length])

  // Default placeholder images if none provided
  const images = imageUrls.length > 0 
    ? imageUrls 
    : [
        'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400',
        'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400',
        'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400'
      ]

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6">
      <div className="relative w-64 h-64 mb-8">
        <img
          src={images[currentImageIndex]}
          alt="Loading"
          className="w-full h-full object-cover rounded-full animate-pulse"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400?text=Loading'
          }}
        />
        <div className="absolute inset-0 rounded-full border-4 border-primary-200 border-t-primary animate-spin"></div>
      </div>

      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          We are analyzing your hair type...
        </h2>
        <p className="text-gray-600 mb-6">
          Our AI is carefully reviewing your answers to find the perfect products for you.
        </p>
        
        <div className="flex justify-center space-x-2">
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  )
}

