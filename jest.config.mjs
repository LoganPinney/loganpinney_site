import nextJest from 'next/jest.js'

export default nextJest({ dir: './' })({
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
})
