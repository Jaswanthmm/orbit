import MockAdapter from 'axios-mock-adapter';
import apiClient from './client';

export function setupMockBackend() {
  const mock = new MockAdapter(apiClient, { delayResponse: 500 });

  const mockUser = {
    id: "uuid-1234",
    alias: "Neon Tiger #991",
    role: "USER",
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString()
  };

  // --- AUTH MOCKS ---
  mock.onGet('/auth/check').reply(200, { exists: false });
  mock.onPost('/auth/setup-password').reply(200, {
    token: "mock_jwt_token_123",
    user: mockUser
  });
  mock.onGet('/auth/me').reply((config) => {
    // If token exists, return user, else 401
    if (config.headers?.Authorization) {
      return [200, mockUser];
    }
    return [401, { error: "Unauthorized" }];
  });

  // --- POST MOCKS ---
  const baseMockPosts = [
    {
      id: "post-1",
      content: "Anyone seeing those weird lights over the skyline right now?",
      userAlias: "Silver Falcon #102",
      categoryName: "LOCAL",
      upvotes: 12,
      downvotes: 1,
      commentsCount: 3,
      distance: 350.5,
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString()
    },
    {
      id: "post-2",
      content: "Free bagels in the lobby of the tech building!",
      userAlias: "Crimson Wolf #554",
      categoryName: "FOOD",
      upvotes: 45,
      downvotes: 0,
      commentsCount: 8,
      distance: 120.2,
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
    },
    {
      id: "post-3",
      content: "Just launched my first app! It's an anonymous local network.",
      userAlias: "Jade Panda #881",
      categoryName: "TECH",
      upvotes: 89,
      downvotes: 4,
      commentsCount: 12,
      distance: 2500.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString()
    },
    {
      id: "post-premium-1",
      content: "Looking for a spontaneous +1 to the rooftop gala tonight! 🥂",
      userAlias: "Golden Lion #101",
      categoryName: "VIP",
      upvotes: 156,
      downvotes: 2,
      commentsCount: 24,
      distance: 800.5,
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString()
    },
    {
      id: "post-premium-2",
      content: "Secret underground warehouse party starting at midnight. DM for pin.",
      userAlias: "Midnight Owl #444",
      categoryName: "PARTY",
      upvotes: 412,
      downvotes: 12,
      commentsCount: 89,
      distance: 1200.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
    },
    {
      id: "post-premium-3",
      content: "Dinner at Dorsia. Reservation for two. Anyone free?",
      userAlias: "Ruby Fox #777",
      categoryName: "DATE",
      upvotes: 34,
      downvotes: 0,
      commentsCount: 5,
      distance: 300.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString()
    },
    {
      id: "post-4",
      content: "Power cut in Tower B? Anyone else experiencing this?",
      userAlias: "Neon Bear #332",
      categoryName: "LOCAL",
      upvotes: 24,
      downvotes: 2,
      commentsCount: 15,
      distance: 400.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 2).toISOString()
    },
    {
      id: "post-5",
      content: "New coffee shop down the street has amazing cold brew.",
      userAlias: "Azure Fox #771",
      categoryName: "FOOD",
      upvotes: 56,
      downvotes: 1,
      commentsCount: 4,
      distance: 900.5,
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
    },
    {
      id: "post-6",
      content: "Anyone up for badminton today at 6 PM?",
      userAlias: "Silent Owl #110",
      categoryName: "LOCAL",
      upvotes: 8,
      downvotes: 0,
      commentsCount: 2,
      distance: 250.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString()
    },
    {
      id: "post-7",
      content: "Lost my keys near the central park entrance. Let me know if found!",
      userAlias: "Golden Tiger #909",
      categoryName: "LOCAL",
      upvotes: 110,
      downvotes: 0,
      commentsCount: 6,
      distance: 600.3,
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString()
    },
    {
      id: "post-8",
      content: "Is the main router down again? Can't connect to the local network.",
      userAlias: "Cyber Punk #404",
      categoryName: "TECH",
      upvotes: 34,
      downvotes: 5,
      commentsCount: 20,
      distance: 50.1,
      createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString()
    },
    {
      id: "post-9",
      content: "Pop-up food truck serving tacos at the corner!",
      userAlias: "Spicy Dragon #222",
      categoryName: "FOOD",
      upvotes: 77,
      downvotes: 0,
      commentsCount: 9,
      distance: 300.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString()
    },
    {
      id: "post-10",
      content: "Need recommendations for a good local mechanic.",
      userAlias: "Rusty Nail #505",
      categoryName: "LOCAL",
      upvotes: 5,
      downvotes: 1,
      commentsCount: 1,
      distance: 1200.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString()
    },
    {
      id: "post-11",
      content: "Who left their umbrella at the lobby reception?",
      userAlias: "Rain Maker #888",
      categoryName: "LOCAL",
      upvotes: 12,
      downvotes: 0,
      commentsCount: 0,
      distance: 80.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString()
    },
    {
      id: "post-12",
      content: "Looking for a study partner for the upcoming AWS certification.",
      userAlias: "Cloud Strife #777",
      categoryName: "TECH",
      upvotes: 22,
      downvotes: 0,
      commentsCount: 5,
      distance: 450.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString()
    },
    {
      id: "post-13",
      content: "Does anyone have a spare phone charger I could borrow for an hour?",
      userAlias: "Battery Low #101",
      categoryName: "TECH",
      upvotes: 3,
      downvotes: 2,
      commentsCount: 4,
      distance: 15.0,
      createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString()
    }
  ];

  const categories = ["LOCAL", "FOOD", "TECH", "SOCIAL", "DATE", "PARTY", "VIP", "TRAFFIC", "LOST", "HELP", "TRAVEL"];
  const adjectives = ["Neon", "Cyber", "Silent", "Crimson", "Jade", "Golden", "Midnight", "Ruby", "Azure"];
  const animals = ["Tiger", "Wolf", "Panda", "Lion", "Owl", "Fox", "Bear", "Falcon", "Punk"];
  const contents = [
    "Anyone want to grab coffee later?",
    "Lost my wallet near the subway, please help!",
    "Looking for a tennis partner for this weekend.",
    "The new sushi place downtown is amazing. 10/10.",
    "Can anyone recommend a good mechanic nearby?",
    "My internet is down again... is it just me?",
    "Check out my new indie game I just released!",
    "Spontaneous drinks at the rooftop bar tonight?",
    "Need a +1 for the tech conference tomorrow.",
    "Selling my old bike, DM for details.",
    "Huge traffic jam on the main bridge, avoid it!",
    "Secret pop-up art gallery opening at midnight.",
    "Dinner plans fell through, anyone free?",
    "Found a stray cat, looking for the owner."
  ];

  const generatedPosts = Array.from({ length: 50 }).map((_, i) => {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const animal = animals[Math.floor(Math.random() * animals.length)];
    const content = contents[Math.floor(Math.random() * contents.length)];
    return {
      id: `generated-post-${i}`,
      content: `${content} #${i}`,
      userAlias: `${adjective} ${animal} #${Math.floor(Math.random() * 1000)}`,
      categoryName: category,
      upvotes: Math.floor(Math.random() * 100),
      downvotes: Math.floor(Math.random() * 10),
      commentsCount: Math.floor(Math.random() * 20),
      distance: Math.floor(Math.random() * 9500) + 100, // up to 10km approx
      createdAt: new Date(Date.now() - Math.floor(Math.random() * 4 * 60 * 60 * 1000)).toISOString(), // up to 4 hours old
      lifespanHours: 5 + Math.floor(Math.random() * 24) // 5 to 29 hours
    };
  });

  const mockPosts = [...baseMockPosts, ...generatedPosts];

  mock.onGet('/posts/nearby').reply(200, mockPosts);
  
  // Dynamic mock for single post
  mock.onGet(/\/posts\/post-\d+/).reply((config) => {
    const id = config.url?.split('/').pop();
    const post = mockPosts.find(p => p.id === id) || mockPosts[0];
    return [200, post];
  });

  // --- COMMENT MOCKS ---
  const mockComments = [
    {
      id: "comment-1",
      content: "Yeah I saw them too! Looked like drones maybe?",
      userAlias: "Amber Viper #212",
      createdAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
      replies: [
        {
          id: "comment-2",
          content: "Definitely not drones, they were moving way too fast.",
          userAlias: "Cobalt Hawk #111",
          createdAt: new Date(Date.now() - 1000 * 60 * 1).toISOString(),
          replies: []
        }
      ]
    }
  ];

  mock.onGet(/\/posts\/post-\d+\/comments/).reply(200, mockComments);
  mock.onPost(/\/posts\/post-\d+\/comments/).reply(200, { success: true });

  console.log("🛠️ Mock Backend Initialized (Development Mode)");
}
