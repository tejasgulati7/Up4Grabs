import React from "react";
import {
  render,
  waitFor,
  fireEvent,
  screen,
} from "@testing-library/react-native";
import Index from "../index";
import { useAuth } from "../../lib/auth-context";
import { supabase } from "../../lib/supabase";
import { useRouter } from "expo-router";
import * as Location from "expo-location";

// Mock modules
jest.mock("../../lib/auth-context");
jest.mock("../../lib/supabase");
jest.mock("expo-router");
jest.mock("expo-location");

// Mock child components to simplify testing
jest.mock("../components/header", () => {
  const { View, Text, TouchableOpacity } = require("react-native");
  return function Header({ title, icon, onIconPress }: any) {
    return (
      <View testID="header">
        <Text>{title}</Text>
        <TouchableOpacity onPress={onIconPress} testID="header-icon-button">
          <Text>{icon}</Text>
        </TouchableOpacity>
      </View>
    );
  };
});

jest.mock("../components/home/search-bar", () => {
  const { View, TextInput } = require("react-native");
  return {
    SearchBar: function SearchBar() {
      return <TextInput testID="search-bar" placeholder="Search" />;
    },
  };
});

jest.mock("../components/home/filter-chip-row", () => {
  const { View, TouchableOpacity, Text } = require("react-native");
  return {
    FilterChipRow: function FilterChipRow({
      items,
      selectedId,
      onSelect,
    }: any) {
      return (
        <View testID="filter-chip-row">
          {items.map((item: any) => (
            <TouchableOpacity
              key={item.id}
              testID={`filter-chip-${item.id}`}
              onPress={() => onSelect(item.id)}
            >
              <Text>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    },
  };
});

jest.mock("../components/home/card", () => {
  const { View, Text, TouchableOpacity } = require("react-native");
  return {
    Card: function Card({
      title,
      distance,
      timeAgo,
      onPress,
      onFavoritePress,
    }: any) {
      return (
        <TouchableOpacity testID={`card-${title}`} onPress={onPress}>
          <View>
            <Text>{title}</Text>
            <Text>{distance}</Text>
            <Text>{timeAgo}</Text>
            <TouchableOpacity
              testID={`favorite-${title}`}
              onPress={() => onFavoritePress(true)}
            >
              <Text>Favorite</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      );
    },
  };
});

jest.mock("../components/home/horizontal-card", () => {
  const { View, Text, TouchableOpacity } = require("react-native");
  return {
    HorizontalCard: function HorizontalCard({
      title,
      posterName,
      onPress,
      onFavoritePress,
    }: any) {
      return (
        <TouchableOpacity testID={`horizontal-card-${title}`} onPress={onPress}>
          <View>
            <Text>{title}</Text>
            <Text>{posterName}</Text>
            <TouchableOpacity
              testID={`favorite-horizontal-${title}`}
              onPress={() => onFavoritePress(true)}
            >
              <Text>Favorite</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      );
    },
  };
});

jest.mock("../hooks/use-search-listings", () => ({
  useSearchListings: jest.fn(),
}));

describe("Index (Homepage)", () => {
  const mockRouter = {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  };

  const mockAuth = {
    auth: {
      accessToken: "mock-token",
      userId: "user-123",
    },
  };

  const mockNearbyListings = [
    {
      id: "1",
      title: "Test Chair",
      description: "A nice chair",
      photoUrls: ["https://example.com/chair.jpg"],
      createdAt: new Date().toISOString(),
      categoryPath: "fr",
      publicCenter: "43.6532,-79.3832",
      ownerId: "owner-1",
      status: "available",
      condition: "good",
      expiresAt: null,
      attributes: {},
      preciseLocation: null,
    },
    {
      id: "2",
      title: "Test Laptop",
      description: "Working laptop",
      photoUrls: ["https://example.com/laptop.jpg"],
      createdAt: new Date().toISOString(),
      categoryPath: "el",
      publicCenter: "43.6532,-79.3832",
      ownerId: "owner-2",
      status: "available",
      condition: "excellent",
      expiresAt: null,
      attributes: {},
      preciseLocation: null,
    },
  ];

  const mockRecentListings = [
    {
      id: "3",
      title: "Recent Desk",
      description: "Just posted",
      photoUrls: ["https://example.com/desk.jpg"],
      createdAt: new Date().toISOString(),
      categoryPath: "fr",
      publicCenter: "43.6532,-79.3832",
      ownerId: "owner-3",
      status: "available",
      condition: "fair",
      expiresAt: null,
      attributes: {},
      preciseLocation: null,
    },
  ];

  const mockOwnerData = {
    "owner-3": {
      id: "owner-3",
      displayName: "John Doe",
      photoUrl: "https://example.com/avatar.jpg",
      ratingAvg: 4.5,
      ratingCount: 10,
      city: "Toronto",
      role: "user",
      createdAt: new Date().toISOString(),
      publicCenter: "43.6532,-79.3832",
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue(mockAuth);
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes("/listings/nearby/")) {
        return Promise.resolve({
          ok: true,
          json: async () => mockNearbyListings,
        });
      }
      if (url.includes("/listings/recent/")) {
        return Promise.resolve({
          ok: true,
          json: async () => mockRecentListings,
        });
      }
      if (url.includes("/users/")) {
        const userId = url.split("/users/")[1];
        return Promise.resolve({
          ok: true,
          json: async () => mockOwnerData[userId] || {},
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => [],
      });
    });

    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: { access_token: "mock-token" } },
    });

    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue(
      {
        status: "granted",
      }
    );

    (Location.getCurrentPositionAsync as jest.Mock).mockResolvedValue({
      coords: {
        latitude: 43.6532,
        longitude: -79.3832,
      },
    });

    const { useSearchListings } = require("../hooks/use-search-listings");
    (useSearchListings as jest.Mock).mockReturnValue(
      jest.fn().mockResolvedValue(mockNearbyListings)
    );
  });

  describe("Rendering", () => {
    it("should render the homepage with header", async () => {
      const { getByTestId, getByText } = render(<Index />);

      await waitFor(() => {
        expect(getByTestId("header")).toBeTruthy();
        expect(getByText("Up4Grabs")).toBeTruthy();
      });
    });

    it("should render search bar", async () => {
      const { getByTestId } = render(<Index />);

      await waitFor(() => {
        expect(getByTestId("search-bar")).toBeTruthy();
      });
    });

    it("should render filter chips with correct categories", async () => {
      const { getByTestId, getByText } = render(<Index />);

      await waitFor(() => {
        expect(getByTestId("filter-chip-row")).toBeTruthy();
        expect(getByText("All")).toBeTruthy();
        expect(getByText("Furniture")).toBeTruthy();
        expect(getByText("Electronics")).toBeTruthy();
        expect(getByText("Clothing")).toBeTruthy();
      });
    });

    it("should render section headers", async () => {
      const { getByText } = render(<Index />);

      await waitFor(() => {
        expect(getByText("Free items near you")).toBeTruthy();
        expect(getByText("Recently posted")).toBeTruthy();
      });
    });
  });

  describe("Authentication", () => {
    it("should redirect to login when no session exists", async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });

      render(<Index />);

      await waitFor(() => {
        expect(mockRouter.replace).toHaveBeenCalledWith("/login");
      });
    });

    it("should not redirect when session exists", async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: { access_token: "mock-token" } },
      });

      render(<Index />);

      await waitFor(() => {
        expect(mockRouter.replace).not.toHaveBeenCalled();
      });
    });
  });

  describe("Data Fetching", () => {
    it("should fetch and display nearby listings", async () => {
      const { getByTestId, getByText } = render(<Index />);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining("/listings/nearby/"),
          expect.objectContaining({
            headers: expect.objectContaining({
              Authorization: "Bearer mock-token",
            }),
          })
        );
        expect(getByTestId("card-Test Chair")).toBeTruthy();
        expect(getByTestId("card-Test Laptop")).toBeTruthy();
      });
    });

    it("should fetch and display recent listings", async () => {
      const { getByTestId } = render(<Index />);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining("/listings/recent/"),
          expect.objectContaining({
            headers: expect.objectContaining({
              Authorization: "Bearer mock-token",
            }),
          })
        );
        expect(getByTestId("horizontal-card-Recent Desk")).toBeTruthy();
      });
    });

    it("should fetch owner data for recent listings", async () => {
      const { getByText } = render(<Index />);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining("/users/owner-3"),
          expect.any(Object)
        );
        expect(getByText("John Doe")).toBeTruthy();
      });
    });

    it("should show loading state initially", () => {
      const { getAllByText } = render(<Index />);
      const loadingElements = getAllByText("Loading...");
      // Should have at least one loading element (for nearby or recent listings)
      expect(loadingElements.length).toBeGreaterThan(0);
    });

    it("should handle empty nearby listings", async () => {
      (global.fetch as jest.Mock).mockImplementation((url: string) => {
        if (url.includes("/listings/nearby/")) {
          return Promise.resolve({
            ok: true,
            json: async () => [],
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => [],
        });
      });

      const { getByText } = render(<Index />);

      await waitFor(() => {
        expect(getByText("No nearby listings available")).toBeTruthy();
      });
    });

    it("should handle empty recent listings", async () => {
      (global.fetch as jest.Mock).mockImplementation((url: string) => {
        if (url.includes("/listings/recent/")) {
          return Promise.resolve({
            ok: true,
            json: async () => [],
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => mockNearbyListings,
        });
      });

      const { getByText } = render(<Index />);

      await waitFor(() => {
        expect(getByText("No recent listings available")).toBeTruthy();
      });
    });
  });

  describe("User Interactions", () => {
    it("should navigate to post screen when + icon is pressed", async () => {
      const { getByTestId } = render(<Index />);

      await waitFor(() => {
        const iconButton = getByTestId("header-icon-button");
        fireEvent.press(iconButton);
        expect(mockRouter.push).toHaveBeenCalledWith("/post/post-screen-one");
      });
    });

    it("should filter listings when filter chip is pressed", async () => {
      const { useSearchListings } = require("../hooks/use-search-listings");
      const mockSearch = jest.fn().mockResolvedValue([mockNearbyListings[0]]);
      (useSearchListings as jest.Mock).mockReturnValue(mockSearch);

      const { getByTestId } = render(<Index />);

      await waitFor(() => {
        const furnitureChip = getByTestId("filter-chip-fr");
        fireEvent.press(furnitureChip);
      });

      await waitFor(() => {
        expect(mockSearch).toHaveBeenCalledWith({
          category_path: "fr",
          q: "",
        });
      });
    });

    it("should navigate to listing detail when card is pressed", async () => {
      const { getByTestId } = render(<Index />);

      await waitFor(() => {
        const card = getByTestId("card-Test Chair");
        fireEvent.press(card);
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.objectContaining({
            pathname: "/listing/1",
          })
        );
      });
    });

    it("should handle favorite press on nearby listings", async () => {
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();
      const { getByTestId } = render(<Index />);

      await waitFor(() => {
        const favoriteButton = getByTestId("favorite-Test Chair");
        fireEvent.press(favoriteButton);
        expect(consoleSpy).toHaveBeenCalledWith("favorite now", "1", true);
      });

      consoleSpy.mockRestore();
    });

    it("should navigate to listing detail from horizontal card", async () => {
      const { getByTestId } = render(<Index />);

      await waitFor(() => {
        const card = getByTestId("horizontal-card-Recent Desk");
        fireEvent.press(card);
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.objectContaining({
            pathname: "/listing/3",
          })
        );
      });
    });
  });

  describe("Location Handling", () => {
    it("should request location permissions", async () => {
      render(<Index />);

      await waitFor(() => {
        expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalled();
      });
    });

    it("should get current location when permission granted", async () => {
      render(<Index />);

      await waitFor(() => {
        expect(Location.getCurrentPositionAsync).toHaveBeenCalled();
      });
    });

    it("should handle location permission denial", async () => {
      (
        Location.requestForegroundPermissionsAsync as jest.Mock
      ).mockResolvedValue({
        status: "denied",
      });

      render(<Index />);

      await waitFor(() => {
        expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
      });
    });
  });

  describe("Error Handling", () => {
    it("should handle fetch errors for nearby listings", async () => {
      (global.fetch as jest.Mock).mockImplementation((url: string) => {
        if (url.includes("/listings/nearby/")) {
          return Promise.reject(new Error("Network error"));
        }
        return Promise.resolve({
          ok: true,
          json: async () => [],
        });
      });

      const { getByText } = render(<Index />);

      await waitFor(() => {
        expect(getByText("No nearby listings available")).toBeTruthy();
      });
    });

    it("should handle fetch errors for recent listings", async () => {
      (global.fetch as jest.Mock).mockImplementation((url: string) => {
        if (url.includes("/listings/recent/")) {
          return Promise.reject(new Error("Network error"));
        }
        return Promise.resolve({
          ok: true,
          json: async () => mockNearbyListings,
        });
      });

      const { getByText } = render(<Index />);

      await waitFor(() => {
        expect(getByText("No recent listings available")).toBeTruthy();
      });
    });

    it("should handle non-array response for nearby listings", async () => {
      (global.fetch as jest.Mock).mockImplementation((url: string) => {
        if (url.includes("/listings/nearby/")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ error: "Invalid data" }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => [],
        });
      });

      const { getByText } = render(<Index />);

      await waitFor(() => {
        expect(getByText("No nearby listings available")).toBeTruthy();
      });
    });
  });

  describe("Pull to Refresh", () => {
    it("should support pull-to-refresh functionality", async () => {
      const { getByTestId, UNSAFE_getByType } = render(<Index />);

      await waitFor(() => {
        expect(getByTestId("card-Test Chair")).toBeTruthy();
      });

      // Get ScrollView and trigger refresh
      const scrollView = UNSAFE_getByType(require("react-native").ScrollView);
      const refreshControl = scrollView.props.refreshControl;

      expect(refreshControl).toBeDefined();
      expect(typeof refreshControl.props.onRefresh).toBe("function");
    });
  });
});
