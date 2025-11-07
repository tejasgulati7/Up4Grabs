# Frontend Tests for Index.tsx (Homepage)

## Overview

This document describes the comprehensive Jest test suite created for the `index.tsx` homepage component. The tests cover all major functionality including rendering, authentication, data fetching, user interactions, location handling, and error scenarios.

## Test Setup

### Files Created

1. **`jest.config.js`** - Jest configuration for the React Native/Expo project
2. **`jest.setup.js`** - Test environment setup with mocks
3. **`babel.config.js`** - Babel configuration for transforming code
4. **`__mocks__/fileMock.js`** - Mock for image imports
5. **`app/__tests__/index.test.tsx`** - Main test file with 24 comprehensive tests

### Dependencies Added

```json
{
  "devDependencies": {
    "@testing-library/jest-native": "^5.4.3",
    "@testing-library/react-native": "^12.4.3",
    "@types/jest": "^29.5.11",
    "babel-jest": "^29.7.0",
    "@babel/core": "^8.0.0",
    "@babel/preset-env": "^7.0.0",
    "babel-preset-expo": "latest",
    "jest": "^29.7.0",
    "jest-expo": "^52.0.4",
    "jest-environment-jsdom": "^29.7.0",
    "react-test-renderer": "19.1.0"
  }
}
```

### NPM Scripts

```json
{
  "test": "jest",
  "test:watch": "jest --watch",
  "test:coverage": "jest --coverage"
}
```

## Test Coverage

### 1. Rendering Tests (4 tests)

- ✓ **should render the homepage with header** - Verifies the main page structure and header component
- ✓ **should render search bar** - Checks that the search functionality is present
- ✓ **should render filter chips with correct categories** - Validates all category filters (All, Furniture, Electronics, Clothing)
- ✓ **should render section headers** - Ensures "Free items near you" and "Recently posted" sections are displayed

### 2. Authentication Tests (2 tests)

- ✓ **should redirect to login when no session exists** - Tests redirect behavior for unauthenticated users
- ✓ **should not redirect when session exists** - Ensures authenticated users stay on homepage

### 3. Data Fetching Tests (6 tests)

- ✓ **should fetch and display nearby listings** - Validates API call for nearby items and rendering
- ✓ **should fetch and display recent listings** - Checks recent listings API integration
- ✓ **should fetch owner data for recent listings** - Verifies user profile data is loaded
- ✓ **should show loading state initially** - Tests loading UI before data arrives
- ✓ **should handle empty nearby listings** - Shows appropriate message when no nearby items
- ✓ **should handle empty recent listings** - Displays message when no recent posts

### 4. User Interaction Tests (5 tests)

- ✓ **should navigate to post screen when + icon is pressed** - Tests navigation to create post flow
- ✓ **should filter listings when filter chip is pressed** - Validates category filtering functionality
- ✓ **should navigate to listing detail when card is pressed** - Checks item detail navigation
- ✓ **should handle favorite press on nearby listings** - Tests wishlist/favorite functionality
- ✓ **should navigate to listing detail from horizontal card** - Validates navigation from recent listings

### 5. Location Handling Tests (3 tests)

- ✓ **should request location permissions** - Verifies permission request on mount
- ✓ **should get current location when permission granted** - Tests location fetch after permission
- ✓ **should handle location permission denial** - Gracefully handles denied permissions

### 6. Error Handling Tests (3 tests)

- ✓ **should handle fetch errors for nearby listings** - Tests error recovery for nearby items API
- ✓ **should handle fetch errors for recent listings** - Tests error recovery for recent items API
- ✓ **should handle non-array response for nearby listings** - Validates handling of malformed data

### 7. Pull-to-Refresh Test (1 test)

- ✓ **should support pull-to-refresh functionality** - Verifies refresh control is implemented

## Test Implementation Details

### Mocked Dependencies

The test suite mocks several external dependencies to isolate the component logic:

1. **expo-router** - Navigation mocked with jest.fn()
2. **expo-location** - Location services mocked
3. **@supabase/supabase-js** - Auth and data mocked
4. **lib/auth-context** - useAuth hook mocked
5. **Child components** - Simplified mocks for Header, SearchBar, FilterChipRow, Card, HorizontalCard

### Mock Data

The tests use realistic mock data:

```typescript
// Example listing
{
  id: '1',
  title: 'Test Chair',
  description: 'A nice chair',
  photoUrls: ['https://example.com/chair.jpg'],
  createdAt: new Date().toISOString(),
  categoryPath: 'fr',
  publicCenter: '43.6532,-79.3832',
  ownerId: 'owner-1',
  status: 'available',
  condition: 'good'
}
```

### Test Utilities

- **render()** - From @testing-library/react-native
- **waitFor()** - For async operations
- **fireEvent** - For simulating user interactions
- **jest.fn()** - For creating mock functions
- **jest.Mock** - For TypeScript mock typing

## Running the Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- app/__tests__/index.test.tsx

# Run tests matching a pattern
npm test -- --testNamePattern="Authentication"
```

## Known Issues and Notes

### React Native Testing Library Configuration

The current test setup uses `react-native-web` as a module mapper to enable testing in a jsdom environment. For full React Native component testing, you may need:

1. A proper React Native environment (not web)
2. Native module mocks for Expo components
3. jest-expo preset (if using Expo-specific features)

### Alternative: Use jest-expo Preset

If you prefer using the official `jest-expo` preset:

```javascript
// jest.config.js
module.exports = {
  preset: "jest-expo",
  // ... other config
};
```

Note: This may require additional setup for mocking native modules.

### Environment Variables

Tests rely on environment variables being set in `jest.setup.js`:

```javascript
process.env.EXPO_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
```

For production tests, use actual test environment URLs.

## Best Practices Demonstrated

1. **Comprehensive Coverage** - Tests cover happy paths, edge cases, and error scenarios
2. **Isolated Testing** - External dependencies are mocked
3. **Async Handling** - Proper use of waitFor() for async operations
4. **Descriptive Names** - Clear test descriptions that explain what is being tested
5. **Arrange-Act-Assert** - Tests follow AAA pattern
6. **DRY Principle** - Common setup in beforeEach()
7. **Mock Cleanup** - jest.clearAllMocks() between tests

## Future Enhancements

Consider adding:

1. **Snapshot Tests** - For UI consistency
2. **Integration Tests** - Test with real API (using test database)
3. **Accessibility Tests** - Using @testing-library/jest-native matchers
4. **Performance Tests** - Measure render times
5. **E2E Tests** - Using Detox or Maestro

## Troubleshooting

### Tests failing with "Cannot find module"

Ensure all dependencies are installed:

```bash
npm install
```

### "Host component names" error

This indicates React Native Testing Library cannot detect native components. Solutions:

- Use jest-expo preset
- Mock all React Native components
- Use react-native-web mapping

### Timeout errors in async tests

Increase Jest timeout:

```javascript
jest.setTimeout(10000); // 10 seconds
```

## References

- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Jest Documentation](https://jestjs.io/)
- [Testing Expo Apps](https://docs.expo.dev/develop/unit-testing/)
- [React Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
