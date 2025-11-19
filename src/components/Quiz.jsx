import { useState, useEffect } from 'react'
import { useMobile } from '../hooks/useMobile'

const QUESTIONS = [
  {
    id: 1,
    question: "How does your hair behave after washing and air-drying (without products)?",
    options: [
      "Dries straight with a slight bend",
      "Dries in loose S-waves",
      "Dries in defined curls or ringlets",
      "It shrinks significantly and forms tight, coily patterns"
    ]
  },
  {
    id: 2,
    question: "When your hair is wet, what does it look like?",
    options: [
      "Mostly straight with a slight wave",
      "Loose, well-defined waves",
      "Well-defined curls that shrink as they dry",
      "Very tight curls that spring up when dry"
    ]
  },
  {
    id: 3,
    question: "How does your hair react to humidity?",
    options: [
      "Stays mostly straight, maybe some frizz.",
      "Slight frizz, but waves hold their shape",
      "Shrinks a little and gets curlier/frizzier",
      "Shrinks a lot and feels extra dry/tight."
    ]
  },
  {
    id: 4,
    question: "How does your hair behave at the roots?",
    options: [
      "Flat and straight at the roots, no volume.",
      "Slightly lifted but still flat overall.",
      "Naturally voluminous with curl definition.",
      "Full, dense, and shrinks at the roots."
    ]
  },
  {
    id: 5,
    question: "How does your hair feel when you wake up in the morning?",
    options: [
      "Mostly straight, may have slight bends",
      "Looks messy and flat, waves lose shape",
      "Frizzy and undefined if no product is used",
      "Dry, shrunken, and compacted"
    ]
  },
  {
    id: 6,
    question: "How does your hair behave when you brush it dry?",
    options: [
      "Stays straight with no change",
      "Becomes puffy and loses definition",
      "Frizzes up and loses curl definition",
      "Becomes extremely puffy and loses shape"
    ]
  },
  {
    id: 7,
    question: "How does your hair hold styles (like curling or straightening)?",
    options: [
      "It stays in place all day, no issues.",
      "Holds for a few hours, then falls out.",
      "Needs product to stay in place but lasts.",
      "Hard to straighten or change shape at all."
    ]
  },
  {
    id: 8,
    question: "How does your hair behave when you run your fingers through it?",
    options: [
      "Fingers slide through easily, no tangles.",
      "Some resistance, but I can still run my fingers through with minor snags.",
      "My fingers get caught in some curls, but I can separate them gently.",
      "My fingers get completely stuck, and I have to stop or detangle with effort."
    ]
  }
]

// Product images for the carousel
const CAROUSEL_IMAGES = [
  'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80',
  'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&q=80',
  'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80'
]

export default function Quiz({ answers, onAnswerChange, onComplete }) {
  const isMobile = useMobile()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const question = QUESTIONS[currentQuestion]

  // Auto-rotate images every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % CAROUSEL_IMAGES.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  // Reset selected option when question changes
  useEffect(() => {
    setSelectedOption(answers[question.id])
  }, [currentQuestion, question.id, answers])

  const handleAnswer = (option) => {
    setSelectedOption(option)
    const newAnswers = { ...answers, [question.id]: option }
    onAnswerChange(newAnswers)
  }

  const handleNext = () => {
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      onComplete()
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const progress = ((currentQuestion + 1) / QUESTIONS.length) * 100
  const canProceed = answers[question.id] !== undefined

  // Mobile Layout - Full Screen Native App Style
  if (isMobile) {
    return (
      <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-primary via-primary-600 to-secondary overflow-hidden flex flex-col" style={{ height: '100dvh' }}>
        {/* Status Bar Spacer */}
        <div className="h-safe-top bg-transparent"></div>
        
        {/* Progress Bar - Top */}
        <div className="px-4 pt-4 pb-2 bg-gradient-to-b from-primary/90 to-transparent">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-white/90 uppercase tracking-wider">
              {currentQuestion + 1} / {QUESTIONS.length}
            </span>
            <span className="text-xs font-bold text-white/90">{Math.round(progress)}%</span>
          </div>
          <div className="relative w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-white rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Content - Scrollable */}
        <div className="flex-1 overflow-y-auto overscroll-y-contain">
          <div className="px-4 pt-6 pb-24">
            <div className="mb-6">
              <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full mb-3">
                <span className="text-white text-xs font-bold uppercase tracking-wider">
                  Question {currentQuestion + 1}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white leading-tight mb-6">
                {question.question}
              </h2>
            </div>

            {/* Options - Full Width Cards */}
            <div className="space-y-3">
              {question.options.map((option, index) => {
                const isSelected = selectedOption === option
                const isAnswered = answers[question.id] === option
                
                return (
                  <button
                    key={index}
                    onClick={() => handleAnswer(option)}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-200 transform active:scale-[0.98] ${
                      isSelected || isAnswered
                        ? 'border-white bg-white/30 backdrop-blur-md shadow-lg'
                        : 'border-white/30 bg-white/10 backdrop-blur-sm active:bg-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected || isAnswered
                          ? 'border-white bg-white'
                          : 'border-white/50 bg-transparent'
                      }`}>
                        {(isSelected || isAnswered) && (
                          <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>
                        )}
                      </div>
                      <span className={`text-base font-medium flex-1 ${
                        isSelected || isAnswered ? 'text-white' : 'text-white/90'
                      }`}>
                        {option}
                      </span>
                      {(isSelected || isAnswered) && (
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bottom Navigation - Fixed */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-primary/95 via-primary/90 to-transparent backdrop-blur-xl border-t border-white/10 pb-safe-bottom">
          <div className="px-4 py-4 flex gap-3">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className={`flex-1 px-6 py-4 rounded-2xl font-semibold transition-all duration-200 ${
                currentQuestion === 0
                  ? 'bg-white/10 text-white/30 cursor-not-allowed'
                  : 'bg-white/20 backdrop-blur-md text-white active:scale-95'
              }`}
            >
              ← Back
            </button>
            <button
              onClick={handleNext}
              disabled={!canProceed}
              className={`flex-1 px-6 py-4 rounded-2xl font-semibold transition-all duration-200 ${
                canProceed
                  ? 'bg-white text-primary shadow-xl active:scale-95'
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
              }`}
            >
              {currentQuestion === QUESTIONS.length - 1 ? 'Complete →' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Desktop Layout
  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* Left Side - Questions */}
      <div className="w-full lg:w-1/2 flex flex-col bg-gradient-to-br from-white via-primary-50/30 to-secondary-50/20 p-6 lg:p-12 overflow-y-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-primary uppercase tracking-wider">
              Question {currentQuestion + 1} of {QUESTIONS.length}
            </span>
            <span className="text-sm font-bold text-gray-600">{Math.round(progress)}%</span>
          </div>
          <div className="relative w-full h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary via-primary-600 to-secondary rounded-full transition-all duration-500 ease-out shadow-lg"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="flex-1 flex flex-col justify-center">
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 lg:p-12 border border-white/20 transform transition-all duration-300 hover:shadow-3xl">
            <div className="mb-8">
              <div className="inline-block px-4 py-2 bg-primary/10 rounded-full mb-4">
                <span className="text-primary font-bold text-sm uppercase tracking-wider">
                  Step {currentQuestion + 1}
                </span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-6">
                {question.question}
              </h2>
            </div>

            {/* Options */}
            <div className="space-y-4">
              {question.options.map((option, index) => {
                const isSelected = selectedOption === option
                const isAnswered = answers[question.id] === option
                
                return (
                  <button
                    key={index}
                    onClick={() => handleAnswer(option)}
                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg ${
                      isSelected || isAnswered
                        ? 'border-primary bg-gradient-to-r from-primary/10 to-primary/5 shadow-lg scale-[1.02]'
                        : 'border-gray-200 bg-white/50 hover:border-primary/50 hover:bg-primary/5'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected || isAnswered
                          ? 'border-primary bg-primary'
                          : 'border-gray-300 bg-white'
                      }`}>
                        {(isSelected || isAnswered) && (
                          <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                        )}
                      </div>
                      <span className={`text-lg font-medium flex-1 ${
                        isSelected || isAnswered ? 'text-primary' : 'text-gray-700'
                      }`}>
                        {option}
                      </span>
                      {(isSelected || isAnswered) && (
                        <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between gap-4 mt-8">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className={`flex-1 px-6 py-4 rounded-2xl font-semibold transition-all duration-300 transform ${
                currentQuestion === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white/80 backdrop-blur-lg text-gray-700 hover:bg-white hover:shadow-lg hover:scale-105 border-2 border-gray-200'
              }`}
            >
              ← Previous
            </button>
            <button
              onClick={handleNext}
              disabled={!canProceed}
              className={`flex-1 px-6 py-4 rounded-2xl font-semibold text-white transition-all duration-300 transform ${
                canProceed
                  ? 'bg-gradient-to-r from-primary to-primary-600 hover:from-primary-600 hover:to-primary shadow-xl hover:shadow-2xl hover:scale-105'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {currentQuestion === QUESTIONS.length - 1 ? 'Complete Quiz →' : 'Next →'}
            </button>
          </div>
        </div>
      </div>

      {/* Right Side - Image Carousel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-primary via-primary-600 to-secondary overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        {/* Image Carousel */}
        <div className="relative w-full h-full flex items-center justify-center p-12">
          <div className="relative w-full h-full max-w-2xl">
            {CAROUSEL_IMAGES.map((image, index) => (
              <div
                key={index}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  index === currentImageIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl transform transition-transform duration-1000 hover:scale-105">
                  <img
                    src={image}
                    alt={`Hair care product ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/800?text=Product+Image'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Carousel Indicators */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
            {CAROUSEL_IMAGES.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentImageIndex
                    ? 'w-8 bg-white'
                    : 'w-2 bg-white/50 hover:bg-white/75'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-12 left-12 z-20">
            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-4 border border-white/30">
              <p className="text-white font-bold text-sm uppercase tracking-wider">
                Discover Your Perfect Match
              </p>
            </div>
          </div>

          <div className="absolute bottom-12 right-12 z-20">
            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-4 border border-white/30">
              <p className="text-white font-semibold text-sm">
                {currentQuestion + 1} / {QUESTIONS.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
