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

  mock.onGet('/auth/check').reply(200, { exists: false });
  mock.onPost('/auth/setup-password').reply(200, {
    token: "mock_jwt_token_123",
    user: mockUser
  });
  mock.onGet('/auth/me').reply((config) => {
    if (config.headers?.Authorization) {
      return [200, mockUser];
    }
    return [401, { error: "Unauthorized" }];
  });

  const mockPosts = [
  {
    "id": "post-56",
    "content": "Does anyone still play Pokemon Go?",
    "userAlias": "Neon Lion #956",
    "categoryName": "OTHERS",
    "upvotes": 0,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Lion #314",
        "text": "Yes! Add me"
      },
      {
        "author": "Midnight Fox #149",
        "text": "There's a raid at the park"
      }
    ],
    "distance": 6808,
    "createdAt": "2026-06-23T01:45:48.607Z",
    "lifespanHours": 23,
    "isPromoted": false
  },
  {
    "id": "post-167",
    "content": "Anyone know why traffic is stopped on the highway?",
    "userAlias": "Ruby Lion #982",
    "categoryName": "TRAFFIC",
    "upvotes": 44,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Tiger #713",
        "text": "Debris on the road"
      },
      {
        "author": "Midnight Bear #141",
        "text": "Looks like a breakdown"
      }
    ],
    "distance": 6000,
    "createdAt": "2026-06-23T01:43:15.633Z",
    "lifespanHours": 17,
    "isPromoted": false
  },
  {
    "id": "post-112",
    "content": "Local cafe needs a barista. Experience preferred.",
    "userAlias": "Midnight Punk #295",
    "categoryName": "JOBS",
    "upvotes": 119,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Tiger #146",
        "text": "What are the hours?"
      },
      {
        "author": "Golden Wolf #146",
        "text": "I'll drop off my application"
      }
    ],
    "distance": 347,
    "createdAt": "2026-06-23T02:36:17.062Z",
    "lifespanHours": 7,
    "isPromoted": false
  },
  {
    "id": "post-138",
    "content": "Need a +1 for a wedding next month. Serious inquiries only.",
    "userAlias": "Cyber Fox #946",
    "categoryName": "SOCIAL",
    "upvotes": 78,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Tiger #409",
        "text": "Lol I'll do it"
      },
      {
        "author": "Silent Panda #21",
        "text": "Free food?"
      }
    ],
    "distance": 9255,
    "createdAt": "2026-06-23T03:55:21.439Z",
    "lifespanHours": 21,
    "isPromoted": false
  },
  {
    "id": "post-164",
    "content": "Spontaneous drinks at the rooftop bar tonight?",
    "userAlias": "Azure Lion #988",
    "categoryName": "SOCIAL",
    "upvotes": 137,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Punk #890",
        "text": "I'm in"
      },
      {
        "author": "Silent Bear #342",
        "text": "See you there"
      }
    ],
    "distance": 8720,
    "createdAt": "2026-06-23T04:24:44.861Z",
    "lifespanHours": 28,
    "isPromoted": false
  },
  {
    "id": "post-122",
    "content": "Just landed! Looking for the best local spots.",
    "userAlias": "Azure Panda #136",
    "categoryName": "TRAVEL",
    "upvotes": 141,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Tiger #807",
        "text": "Welcome! Try the taco truck"
      },
      {
        "author": "Azure Lion #898",
        "text": "Check out the museum"
      }
    ],
    "distance": 5308,
    "createdAt": "2026-06-23T04:18:02.538Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-187",
    "content": "The DJ at Club Neon is insane tonight.",
    "userAlias": "Midnight Lion #514",
    "categoryName": "PARTY",
    "upvotes": 124,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Punk #902",
        "text": "I'm in line right now"
      },
      {
        "author": "Midnight Owl #673",
        "text": "Is it packed?"
      }
    ],
    "distance": 3462,
    "createdAt": "2026-06-23T03:46:33.093Z",
    "lifespanHours": 17,
    "isPromoted": true
  },
  {
    "id": "post-116",
    "content": "Tech startup looking for a marketing intern.",
    "userAlias": "Azure Panda #710",
    "categoryName": "JOBS",
    "upvotes": 153,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Bear #223",
        "text": "Is it paid?"
      },
      {
        "author": "Cyber Bear #626",
        "text": "I'm a marketing major!"
      }
    ],
    "distance": 2466,
    "createdAt": "2026-06-23T04:43:10.126Z",
    "lifespanHours": 15,
    "isPromoted": false
  },
  {
    "id": "post-202",
    "content": "Anyone up for badminton today at 6 PM?",
    "userAlias": "Silent Owl #230",
    "categoryName": "SOCIAL",
    "upvotes": 190,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Wolf #841",
        "text": "I'm down!"
      },
      {
        "author": "Silent Owl #63",
        "text": "Where at?"
      }
    ],
    "distance": 2416,
    "createdAt": "2026-06-23T03:48:27.226Z",
    "lifespanHours": 15,
    "isPromoted": false
  },
  {
    "id": "post-136",
    "content": "Local bookstore hiring part-time cashier.",
    "userAlias": "Jade Bear #698",
    "categoryName": "JOBS",
    "upvotes": 156,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Panda #792",
        "text": "Dream job"
      },
      {
        "author": "Ruby Owl #179",
        "text": "I applied yesterday"
      }
    ],
    "distance": 118,
    "createdAt": "2026-06-23T04:59:52.018Z",
    "lifespanHours": 20,
    "isPromoted": false
  },
  {
    "id": "post-166",
    "content": "Photography walk this weekend around the bay.",
    "userAlias": "Silent Panda #118",
    "categoryName": "SOCIAL",
    "upvotes": 98,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Bear #985",
        "text": "I'll bring my film camera"
      },
      {
        "author": "Cyber Punk #774",
        "text": "What time?"
      }
    ],
    "distance": 4287,
    "createdAt": "2026-06-23T04:32:56.890Z",
    "lifespanHours": 26,
    "isPromoted": true
  },
  {
    "id": "post-151",
    "content": "Cooking class for two, but I'm flying solo. Join me?",
    "userAlias": "Azure Tiger #526",
    "categoryName": "DATE",
    "upvotes": 55,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Panda #638",
        "text": "What are we making?"
      },
      {
        "author": "Midnight Bear #848",
        "text": "Sounds fun!"
      }
    ],
    "distance": 4497,
    "createdAt": "2026-06-23T02:36:01.288Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-201",
    "content": "I'm convinced birds aren't real.",
    "userAlias": "Azure Lion #756",
    "categoryName": "OTHERS",
    "upvotes": 73,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Fox #647",
        "text": "They're government drones"
      },
      {
        "author": "Ruby Panda #909",
        "text": "Shh they're listening"
      }
    ],
    "distance": 1572,
    "createdAt": "2026-06-23T01:53:02.829Z",
    "lifespanHours": 17,
    "isPromoted": false
  },
  {
    "id": "post-185",
    "content": "Half price apps at the pub tonight!",
    "userAlias": "Golden Wolf #246",
    "categoryName": "FOOD",
    "upvotes": 186,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Bear #104",
        "text": "Count me in"
      },
      {
        "author": "Neon Panda #128",
        "text": "Their wings are the best"
      }
    ],
    "distance": 3762,
    "createdAt": "2026-06-23T01:53:34.666Z",
    "lifespanHours": 17,
    "isPromoted": false
  },
  {
    "id": "post-125",
    "content": "Beautiful sunset over the bay right now 🌇",
    "userAlias": "Silent Panda #404",
    "categoryName": "LOCAL",
    "upvotes": 138,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Falcon #555",
        "text": "Just took a picture!"
      },
      {
        "author": "Crimson Panda #687",
        "text": "Stunning colors"
      }
    ],
    "distance": 870,
    "createdAt": "2026-06-23T04:34:38.195Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-148",
    "content": "Looking for a plumber to join our growing company.",
    "userAlias": "Cyber Falcon #137",
    "categoryName": "JOBS",
    "upvotes": 79,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Panda #273",
        "text": "I have 5 years experience"
      },
      {
        "author": "Cyber Punk #973",
        "text": "Union?"
      }
    ],
    "distance": 5411,
    "createdAt": "2026-06-23T01:23:36.671Z",
    "lifespanHours": 23,
    "isPromoted": false
  },
  {
    "id": "post-193",
    "content": "Just saw the weirdest cloud formation.",
    "userAlias": "Cyber Tiger #357",
    "categoryName": "OTHERS",
    "upvotes": 125,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Panda #270",
        "text": "Looks like a UFO"
      },
      {
        "author": "Crimson Punk #154",
        "text": "I got a picture of it!"
      }
    ],
    "distance": 9294,
    "createdAt": "2026-06-23T04:09:05.494Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-175",
    "content": "Just learned how to knit!",
    "userAlias": "Silent Panda #96",
    "categoryName": "OTHERS",
    "upvotes": 176,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Wolf #366",
        "text": "Make me a sweater"
      },
      {
        "author": "Azure Bear #106",
        "text": "That's awesome"
      }
    ],
    "distance": 4884,
    "createdAt": "2026-06-23T03:26:20.664Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-203",
    "content": "Is the subway running late again?",
    "userAlias": "Golden Panda #521",
    "categoryName": "TRAFFIC",
    "upvotes": 70,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Wolf #885",
        "text": "Signal issues"
      },
      {
        "author": "Neon Owl #442",
        "text": "Yep, stuck at the station"
      }
    ],
    "distance": 9369,
    "createdAt": "2026-06-23T01:34:09.138Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-119",
    "content": "Local bookstore hiring part-time cashier.",
    "userAlias": "Jade Wolf #250",
    "categoryName": "JOBS",
    "upvotes": 145,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Wolf #691",
        "text": "Dream job"
      },
      {
        "author": "Azure Owl #391",
        "text": "I applied yesterday"
      }
    ],
    "distance": 1362,
    "createdAt": "2026-06-23T04:43:06.210Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-137",
    "content": "Half price apps at the pub tonight!",
    "userAlias": "Azure Bear #867",
    "categoryName": "FOOD",
    "upvotes": 8,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Fox #669",
        "text": "Count me in"
      },
      {
        "author": "Cyber Owl #31",
        "text": "Their wings are the best"
      }
    ],
    "distance": 9398,
    "createdAt": "2026-06-23T02:39:51.781Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-170",
    "content": "Hackathon this weekend at the university!",
    "userAlias": "Silent Fox #82",
    "categoryName": "TECH",
    "upvotes": 186,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Fox #134",
        "text": "I'm looking for a team"
      },
      {
        "author": "Silent Punk #987",
        "text": "What's the prize?"
      }
    ],
    "distance": 6199,
    "createdAt": "2026-06-23T04:12:57.345Z",
    "lifespanHours": 10,
    "isPromoted": false
  },
  {
    "id": "post-118",
    "content": "Offering freelance copywriting services.",
    "userAlias": "Crimson Falcon #413",
    "categoryName": "JOBS",
    "upvotes": 2,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Wolf #860",
        "text": "Do you write SEO content?"
      },
      {
        "author": "Golden Panda #969",
        "text": "I need help with my website"
      }
    ],
    "distance": 5498,
    "createdAt": "2026-06-23T05:09:58.876Z",
    "lifespanHours": 24,
    "isPromoted": false
  },
  {
    "id": "post-211",
    "content": "Construction crew needs extra hands for a project this week.",
    "userAlias": "Jade Fox #110",
    "categoryName": "JOBS",
    "upvotes": 82,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Lion #570",
        "text": "What's the pay?"
      },
      {
        "author": "Crimson Bear #834",
        "text": "I have experience"
      }
    ],
    "distance": 6946,
    "createdAt": "2026-06-23T04:19:51.730Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-61",
    "content": "Looking for a spontaneous +1 to the rooftop gala tonight! 🥂",
    "userAlias": "Silent Bear #156",
    "categoryName": "DATE",
    "upvotes": 167,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Wolf #82",
        "text": "I'm free!"
      },
      {
        "author": "Silent Bear #164",
        "text": "Sounds fancy"
      }
    ],
    "distance": 3038,
    "createdAt": "2026-06-23T03:44:31.182Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-30",
    "content": "Anyone else going to the cyber sec conference?",
    "userAlias": "Midnight Tiger #859",
    "categoryName": "TECH",
    "upvotes": 175,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Bear #642",
        "text": "Yes! Let's grab lunch"
      },
      {
        "author": "Crimson Punk #583",
        "text": "I couldn't get tickets"
      }
    ],
    "distance": 2655,
    "createdAt": "2026-06-23T02:30:29.702Z",
    "lifespanHours": 21,
    "isPromoted": false
  },
  {
    "id": "post-100",
    "content": "Lost my mind. If found, please return.",
    "userAlias": "Neon Tiger #578",
    "categoryName": "LOST",
    "upvotes": 33,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Lion #588",
        "text": "Can't help you there"
      },
      {
        "author": "Neon Owl #2",
        "text": "Same"
      }
    ],
    "distance": 9258,
    "createdAt": "2026-06-23T02:19:41.280Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-39",
    "content": "Spontaneous drinks at the rooftop bar tonight?",
    "userAlias": "Silent Fox #849",
    "categoryName": "SOCIAL",
    "upvotes": 75,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Owl #242",
        "text": "I'm in"
      },
      {
        "author": "Midnight Punk #791",
        "text": "See you there"
      }
    ],
    "distance": 6277,
    "createdAt": "2026-06-23T02:50:56.598Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-31",
    "content": "Anyone up for badminton today at 6 PM?",
    "userAlias": "Neon Owl #957",
    "categoryName": "SOCIAL",
    "upvotes": 124,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Fox #210",
        "text": "I'm down!"
      },
      {
        "author": "Jade Panda #86",
        "text": "Where at?"
      }
    ],
    "distance": 8953,
    "createdAt": "2026-06-23T04:59:40.302Z",
    "lifespanHours": 7,
    "isPromoted": false
  },
  {
    "id": "post-70",
    "content": "Picnic in the park. I brought too much cheese.",
    "userAlias": "Ruby Owl #643",
    "categoryName": "DATE",
    "upvotes": 99,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Falcon #353",
        "text": "There's no such thing"
      },
      {
        "author": "Cyber Fox #610",
        "text": "On my way"
      }
    ],
    "distance": 1126,
    "createdAt": "2026-06-23T03:42:27.226Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-162",
    "content": "Street sweeping tomorrow on 5th Ave!",
    "userAlias": "Azure Lion #605",
    "categoryName": "LOCAL",
    "upvotes": 26,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Lion #60",
        "text": "Thanks for the heads up"
      },
      {
        "author": "Ruby Falcon #798",
        "text": "Ugh I always forget"
      }
    ],
    "distance": 5586,
    "createdAt": "2026-06-23T02:12:31.721Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-8",
    "content": "Loud sirens downtown, anyone know why?",
    "userAlias": "Crimson Tiger #830",
    "categoryName": "LOCAL",
    "upvotes": 175,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Punk #447",
        "text": "Fire trucks heading west"
      },
      {
        "author": "Jade Owl #162",
        "text": "Hope everyone is okay"
      }
    ],
    "distance": 1154,
    "createdAt": "2026-06-23T01:58:40.999Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-126",
    "content": "Just got back from backpacking across Europe!",
    "userAlias": "Neon Wolf #352",
    "categoryName": "TRAVEL",
    "upvotes": 166,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Fox #889",
        "text": "Share some pics!"
      },
      {
        "author": "Cyber Lion #869",
        "text": "How was it?"
      }
    ],
    "distance": 1615,
    "createdAt": "2026-06-23T01:47:33.869Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-72",
    "content": "House party at 4th and Elm! Bring your own beverages.",
    "userAlias": "Silent Bear #246",
    "categoryName": "PARTY",
    "upvotes": 164,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Lion #393",
        "text": "We're pulling up"
      },
      {
        "author": "Crimson Punk #677",
        "text": "Is there parking?"
      }
    ],
    "distance": 885,
    "createdAt": "2026-06-23T03:58:30.287Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-24",
    "content": "Does anyone have a spare USB-C charger?",
    "userAlias": "Azure Wolf #532",
    "categoryName": "TECH",
    "upvotes": 10,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Falcon #597",
        "text": "I have one at desk 4B"
      },
      {
        "author": "Azure Owl #273",
        "text": "Thanks!"
      }
    ],
    "distance": 3588,
    "createdAt": "2026-06-23T02:06:35.258Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-41",
    "content": "Car broke down on I-95, need a tow.",
    "userAlias": "Jade Punk #243",
    "categoryName": "HELP",
    "upvotes": 41,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Falcon #308",
        "text": "Call Joe's Towing"
      },
      {
        "author": "Ruby Tiger #125",
        "text": "Are you in a safe spot?"
      }
    ],
    "distance": 2680,
    "createdAt": "2026-06-23T03:50:18.121Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-16",
    "content": "Any good vegan spots around here?",
    "userAlias": "Jade Tiger #946",
    "categoryName": "FOOD",
    "upvotes": 168,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Punk #221",
        "text": "Green Kitchen is top tier"
      },
      {
        "author": "Azure Panda #630",
        "text": "There's a new vegan burger joint"
      }
    ],
    "distance": 7461,
    "createdAt": "2026-06-23T02:07:43.098Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-7",
    "content": "Farmer's market is back this weekend!",
    "userAlias": "Midnight Lion #990",
    "categoryName": "LOCAL",
    "upvotes": 114,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Fox #28",
        "text": "Can't wait for the fresh strawberries"
      },
      {
        "author": "Silent Wolf #444",
        "text": "I'm going Saturday"
      }
    ],
    "distance": 2225,
    "createdAt": "2026-06-23T03:17:10.316Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-189",
    "content": "City council meeting tonight about the new park.",
    "userAlias": "Neon Falcon #451",
    "categoryName": "LOCAL",
    "upvotes": 164,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Owl #946",
        "text": "I'll be there"
      },
      {
        "author": "Azure Panda #945",
        "text": "Hope they approve the budget"
      }
    ],
    "distance": 2795,
    "createdAt": "2026-06-23T04:16:51.361Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-32",
    "content": "Board game night at the cafe on 3rd.",
    "userAlias": "Cyber Panda #635",
    "categoryName": "SOCIAL",
    "upvotes": 29,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Tiger #381",
        "text": "What are we playing?"
      },
      {
        "author": "Crimson Owl #235",
        "text": "I'll bring Catan"
      }
    ],
    "distance": 3211,
    "createdAt": "2026-06-23T02:44:37.678Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-15",
    "content": "Just had the best croissant of my life at the new bakery.",
    "userAlias": "Silent Falcon #183",
    "categoryName": "FOOD",
    "upvotes": 60,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Tiger #988",
        "text": "The almond one?"
      },
      {
        "author": "Azure Punk #258",
        "text": "I need to try it"
      }
    ],
    "distance": 3855,
    "createdAt": "2026-06-23T05:22:49.398Z",
    "lifespanHours": 22,
    "isPromoted": false
  },
  {
    "id": "post-81",
    "content": "Huge traffic jam on the main bridge, avoid it!",
    "userAlias": "Crimson Lion #136",
    "categoryName": "TRAFFIC",
    "upvotes": 123,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Falcon #149",
        "text": "Thanks for the warning"
      },
      {
        "author": "Silent Fox #838",
        "text": "Been stuck here for 30 mins"
      }
    ],
    "distance": 7110,
    "createdAt": "2026-06-23T02:38:48.015Z",
    "lifespanHours": 23,
    "isPromoted": false
  },
  {
    "id": "post-106",
    "content": "Best hotels in the downtown area?",
    "userAlias": "Midnight Lion #686",
    "categoryName": "TRAVEL",
    "upvotes": 126,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Panda #975",
        "text": "The Grand is pricey but worth it"
      },
      {
        "author": "Neon Lion #251",
        "text": "Check out the boutique inn"
      }
    ],
    "distance": 5061,
    "createdAt": "2026-06-23T03:16:37.117Z",
    "lifespanHours": 7,
    "isPromoted": false
  },
  {
    "id": "post-178",
    "content": "Help! Need a last minute babysitter for tonight.",
    "userAlias": "Jade Lion #895",
    "categoryName": "HELP",
    "upvotes": 26,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Punk #468",
        "text": "I'm available"
      },
      {
        "author": "Cyber Falcon #943",
        "text": "Check the local FB group"
      }
    ],
    "distance": 1187,
    "createdAt": "2026-06-23T01:34:15.111Z",
    "lifespanHours": 24,
    "isPromoted": false
  },
  {
    "id": "post-198",
    "content": "Half price apps at the pub tonight!",
    "userAlias": "Jade Lion #925",
    "categoryName": "FOOD",
    "upvotes": 110,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Lion #622",
        "text": "Count me in"
      },
      {
        "author": "Crimson Bear #210",
        "text": "Their wings are the best"
      }
    ],
    "distance": 4194,
    "createdAt": "2026-06-23T04:48:20.779Z",
    "lifespanHours": 17,
    "isPromoted": true
  },
  {
    "id": "post-197",
    "content": "Accident on I-95 South, two lanes closed.",
    "userAlias": "Golden Wolf #952",
    "categoryName": "TRAFFIC",
    "upvotes": 144,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Bear #713",
        "text": "Hope everyone is okay"
      },
      {
        "author": "Midnight Bear #900",
        "text": "Traffic is backed up for miles"
      }
    ],
    "distance": 8691,
    "createdAt": "2026-06-23T02:14:01.989Z",
    "lifespanHours": 11,
    "isPromoted": false
  },
  {
    "id": "post-73",
    "content": "Afterparty at my place, who's in?",
    "userAlias": "Ruby Owl #306",
    "categoryName": "PARTY",
    "upvotes": 132,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Fox #22",
        "text": "Send addy"
      },
      {
        "author": "Crimson Panda #757",
        "text": "Let's gooo"
      }
    ],
    "distance": 4548,
    "createdAt": "2026-06-23T04:06:17.392Z",
    "lifespanHours": 11,
    "isPromoted": false
  },
  {
    "id": "post-74",
    "content": "The DJ at Club Neon is insane tonight.",
    "userAlias": "Crimson Panda #923",
    "categoryName": "PARTY",
    "upvotes": 190,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Punk #26",
        "text": "I'm in line right now"
      },
      {
        "author": "Crimson Bear #749",
        "text": "Is it packed?"
      }
    ],
    "distance": 6560,
    "createdAt": "2026-06-23T03:57:00.055Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-183",
    "content": "Freelance graphic designer looking for new projects.",
    "userAlias": "Midnight Lion #927",
    "categoryName": "JOBS",
    "upvotes": 73,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Panda #775",
        "text": "Do you do logos?"
      },
      {
        "author": "Azure Fox #215",
        "text": "Check your DMs"
      }
    ],
    "distance": 6716,
    "createdAt": "2026-06-23T03:19:50.507Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-6",
    "content": "City council meeting tonight about the new park.",
    "userAlias": "Cyber Falcon #641",
    "categoryName": "LOCAL",
    "upvotes": 144,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Bear #5",
        "text": "I'll be there"
      },
      {
        "author": "Ruby Bear #994",
        "text": "Hope they approve the budget"
      }
    ],
    "distance": 2994,
    "createdAt": "2026-06-23T02:19:01.251Z",
    "lifespanHours": 28,
    "isPromoted": false
  },
  {
    "id": "post-3",
    "content": "Power outage in the North District. Anyone else?",
    "userAlias": "Jade Tiger #943",
    "categoryName": "LOCAL",
    "upvotes": 198,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Tiger #977",
        "text": "Yes, totally dark here"
      },
      {
        "author": "Azure Fox #961",
        "text": "My fridge is going to melt"
      }
    ],
    "distance": 2934,
    "createdAt": "2026-06-23T02:18:30.140Z",
    "lifespanHours": 21,
    "isPromoted": false
  },
  {
    "id": "post-204",
    "content": "We are hiring! Looking for a senior frontend developer.",
    "userAlias": "Ruby Punk #311",
    "categoryName": "JOBS",
    "upvotes": 173,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Bear #890",
        "text": "React or Angular?"
      },
      {
        "author": "Silent Panda #656",
        "text": "Sending my resume"
      }
    ],
    "distance": 621,
    "createdAt": "2026-06-23T02:29:55.152Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-49",
    "content": "Looking for a math tutor for my high schooler.",
    "userAlias": "Azure Fox #306",
    "categoryName": "HELP",
    "upvotes": 48,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Lion #41",
        "text": "I tutor calculus"
      },
      {
        "author": "Cyber Falcon #56",
        "text": "Try the university board"
      }
    ],
    "distance": 9511,
    "createdAt": "2026-06-23T01:58:12.101Z",
    "lifespanHours": 12,
    "isPromoted": false
  },
  {
    "id": "post-132",
    "content": "Looking for a plumber to join our growing company.",
    "userAlias": "Cyber Punk #778",
    "categoryName": "JOBS",
    "upvotes": 25,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Bear #886",
        "text": "I have 5 years experience"
      },
      {
        "author": "Golden Punk #365",
        "text": "Union?"
      }
    ],
    "distance": 9349,
    "createdAt": "2026-06-23T04:18:26.829Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-190",
    "content": "Pop-up taco truck on 8th st!",
    "userAlias": "Silent Bear #936",
    "categoryName": "FOOD",
    "upvotes": 107,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Bear #60",
        "text": "Their al pastor is amazing"
      },
      {
        "author": "Jade Bear #726",
        "text": "Heading there now"
      }
    ],
    "distance": 1400,
    "createdAt": "2026-06-23T01:27:01.784Z",
    "lifespanHours": 26,
    "isPromoted": true
  },
  {
    "id": "post-9",
    "content": "The mural on 4th ave is finally finished.",
    "userAlias": "Midnight Fox #104",
    "categoryName": "LOCAL",
    "upvotes": 34,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Fox #155",
        "text": "Looks incredible"
      },
      {
        "author": "Crimson Bear #552",
        "text": "I saw the artist working yesterday"
      }
    ],
    "distance": 560,
    "createdAt": "2026-06-23T05:06:50.564Z",
    "lifespanHours": 19,
    "isPromoted": false
  },
  {
    "id": "post-215",
    "content": "The moon looks huge tonight.",
    "userAlias": "Azure Panda #902",
    "categoryName": "OTHERS",
    "upvotes": 50,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Panda #422",
        "text": "It's a supermoon!"
      },
      {
        "author": "Golden Lion #40",
        "text": "So pretty"
      }
    ],
    "distance": 4582,
    "createdAt": "2026-06-23T02:39:58.558Z",
    "lifespanHours": 22,
    "isPromoted": false
  },
  {
    "id": "post-180",
    "content": "Local cafe needs a barista. Experience preferred.",
    "userAlias": "Crimson Fox #646",
    "categoryName": "JOBS",
    "upvotes": 48,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Bear #188",
        "text": "What are the hours?"
      },
      {
        "author": "Azure Panda #151",
        "text": "I'll drop off my application"
      }
    ],
    "distance": 1080,
    "createdAt": "2026-06-23T04:09:52.795Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-79",
    "content": "Yacht party on the bay. Limited spots left.",
    "userAlias": "Silent Punk #331",
    "categoryName": "PARTY",
    "upvotes": 130,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Bear #754",
        "text": "How much?"
      },
      {
        "author": "Ruby Fox #224",
        "text": "I get seasick"
      }
    ],
    "distance": 3053,
    "createdAt": "2026-06-23T01:41:54.315Z",
    "lifespanHours": 20,
    "isPromoted": false
  },
  {
    "id": "post-43",
    "content": "Lost my dog, golden retriever named Max.",
    "userAlias": "Jade Panda #478",
    "categoryName": "HELP",
    "upvotes": 51,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Owl #845",
        "text": "I'll keep an eye out"
      },
      {
        "author": "Silent Lion #281",
        "text": "Did you check the shelter?"
      }
    ],
    "distance": 6947,
    "createdAt": "2026-06-23T04:23:09.900Z",
    "lifespanHours": 23,
    "isPromoted": false
  },
  {
    "id": "post-75",
    "content": "Pool party tomorrow! DM for details.",
    "userAlias": "Azure Wolf #851",
    "categoryName": "PARTY",
    "upvotes": 36,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Falcon #855",
        "text": "Bringing my flamingo float"
      },
      {
        "author": "Cyber Owl #267",
        "text": "Can't wait"
      }
    ],
    "distance": 373,
    "createdAt": "2026-06-23T03:23:50.878Z",
    "lifespanHours": 17,
    "isPromoted": false
  },
  {
    "id": "post-53",
    "content": "What's the meaning of life?",
    "userAlias": "Midnight Owl #256",
    "categoryName": "OTHERS",
    "upvotes": 32,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Lion #105",
        "text": "42"
      },
      {
        "author": "Jade Fox #594",
        "text": "Tacos"
      }
    ],
    "distance": 1747,
    "createdAt": "2026-06-23T01:27:34.066Z",
    "lifespanHours": 28,
    "isPromoted": false
  },
  {
    "id": "post-97",
    "content": "Lost my drone in the woods near the lake.",
    "userAlias": "Silent Bear #403",
    "categoryName": "LOST",
    "upvotes": 76,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Falcon #67",
        "text": "It's probably up in a tree"
      },
      {
        "author": "Midnight Lion #51",
        "text": "I have a ladder"
      }
    ],
    "distance": 667,
    "createdAt": "2026-06-23T02:08:05.736Z",
    "lifespanHours": 22,
    "isPromoted": false
  },
  {
    "id": "post-139",
    "content": "Dinner at Dorsia. Reservation for two. Anyone free?",
    "userAlias": "Cyber Bear #197",
    "categoryName": "DATE",
    "upvotes": 87,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Owl #802",
        "text": "Great sea urchin ceviche"
      },
      {
        "author": "Jade Panda #419",
        "text": "I'd love to go"
      }
    ],
    "distance": 1992,
    "createdAt": "2026-06-23T03:48:47.258Z",
    "lifespanHours": 23,
    "isPromoted": false
  },
  {
    "id": "post-59",
    "content": "Is water wet?",
    "userAlias": "Ruby Falcon #98",
    "categoryName": "OTHERS",
    "upvotes": 196,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Wolf #732",
        "text": "No, things that touch water are wet"
      },
      {
        "author": "Neon Lion #394",
        "text": "Not this again"
      }
    ],
    "distance": 3121,
    "createdAt": "2026-06-23T01:53:08.232Z",
    "lifespanHours": 19,
    "isPromoted": true
  },
  {
    "id": "post-165",
    "content": "Need someone to water my plants next week.",
    "userAlias": "Neon Falcon #147",
    "categoryName": "HELP",
    "upvotes": 38,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Bear #363",
        "text": "I live next door, I can do it"
      },
      {
        "author": "Neon Falcon #607",
        "text": "Thanks!"
      }
    ],
    "distance": 1620,
    "createdAt": "2026-06-23T04:04:12.160Z",
    "lifespanHours": 11,
    "isPromoted": false
  },
  {
    "id": "post-163",
    "content": "Is the subway running late again?",
    "userAlias": "Crimson Fox #393",
    "categoryName": "TRAFFIC",
    "upvotes": 128,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Bear #846",
        "text": "Signal issues"
      },
      {
        "author": "Golden Owl #452",
        "text": "Yep, stuck at the station"
      }
    ],
    "distance": 7333,
    "createdAt": "2026-06-23T03:30:25.803Z",
    "lifespanHours": 21,
    "isPromoted": false
  },
  {
    "id": "post-21",
    "content": "Is the main fiber line down again?",
    "userAlias": "Jade Fox #465",
    "categoryName": "TECH",
    "upvotes": 174,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Fox #89",
        "text": "Yeah, my ping is 500ms"
      },
      {
        "author": "Cyber Lion #960",
        "text": "I called the ISP, they're working on it"
      }
    ],
    "distance": 3917,
    "createdAt": "2026-06-23T01:27:29.121Z",
    "lifespanHours": 22,
    "isPromoted": true
  },
  {
    "id": "post-120",
    "content": "Looking for a plumber to join our growing company.",
    "userAlias": "Ruby Bear #987",
    "categoryName": "JOBS",
    "upvotes": 151,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Fox #280",
        "text": "I have 5 years experience"
      },
      {
        "author": "Crimson Falcon #717",
        "text": "Union?"
      }
    ],
    "distance": 4804,
    "createdAt": "2026-06-23T04:34:44.823Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-172",
    "content": "Car broke down on I-95, need a tow.",
    "userAlias": "Silent Owl #753",
    "categoryName": "HELP",
    "upvotes": 189,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Bear #363",
        "text": "Call Joe's Towing"
      },
      {
        "author": "Neon Owl #520",
        "text": "Are you in a safe spot?"
      }
    ],
    "distance": 8993,
    "createdAt": "2026-06-23T03:47:07.138Z",
    "lifespanHours": 12,
    "isPromoted": false
  },
  {
    "id": "post-62",
    "content": "Dinner at Dorsia. Reservation for two. Anyone free?",
    "userAlias": "Golden Panda #816",
    "categoryName": "DATE",
    "upvotes": 182,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Punk #560",
        "text": "Great sea urchin ceviche"
      },
      {
        "author": "Silent Fox #132",
        "text": "I'd love to go"
      }
    ],
    "distance": 2147,
    "createdAt": "2026-06-23T04:03:34.782Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-22",
    "content": "Just launched my first app! It's a local network.",
    "userAlias": "Crimson Falcon #629",
    "categoryName": "TECH",
    "upvotes": 92,
    "downvotes": 4,
    "commentsCount": 3,
    "comments": [
      {
        "author": "Crimson Lion #375",
        "text": "Congrats!"
      },
      {
        "author": "Neon Tiger #663",
        "text": "Link?"
      },
      {
        "author": "Jade Lion #788",
        "text": "Looks awesome"
      }
    ],
    "distance": 2451,
    "createdAt": "2026-06-23T05:09:27.691Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-209",
    "content": "Can someone help me move a couch this weekend?",
    "userAlias": "Midnight Panda #539",
    "categoryName": "HELP",
    "upvotes": 148,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Falcon #674",
        "text": "I have a truck"
      },
      {
        "author": "Ruby Punk #903",
        "text": "I can help Sunday"
      }
    ],
    "distance": 3815,
    "createdAt": "2026-06-23T04:16:35.655Z",
    "lifespanHours": 14,
    "isPromoted": false
  },
  {
    "id": "post-20",
    "content": "Free bagels in the lobby of the tech building!",
    "userAlias": "Crimson Falcon #164",
    "categoryName": "FOOD",
    "upvotes": 128,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Fox #595",
        "text": "On my way!"
      },
      {
        "author": "Azure Bear #148",
        "text": "Are there any left?"
      }
    ],
    "distance": 819,
    "createdAt": "2026-06-23T03:21:15.135Z",
    "lifespanHours": 10,
    "isPromoted": false
  },
  {
    "id": "post-124",
    "content": "What's the meaning of life?",
    "userAlias": "Neon Punk #120",
    "categoryName": "OTHERS",
    "upvotes": 122,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Lion #376",
        "text": "42"
      },
      {
        "author": "Neon Fox #999",
        "text": "Tacos"
      }
    ],
    "distance": 2500,
    "createdAt": "2026-06-23T04:50:51.898Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-38",
    "content": "Movie night in the park. Bring blankets!",
    "userAlias": "Ruby Fox #480",
    "categoryName": "SOCIAL",
    "upvotes": 38,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Falcon #349",
        "text": "What movie?"
      },
      {
        "author": "Cyber Falcon #670",
        "text": "Is there popcorn?"
      }
    ],
    "distance": 6804,
    "createdAt": "2026-06-23T03:48:53.363Z",
    "lifespanHours": 11,
    "isPromoted": false
  },
  {
    "id": "post-184",
    "content": "Who's throwing down for Halloween this year?",
    "userAlias": "Golden Fox #88",
    "categoryName": "PARTY",
    "upvotes": 65,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Bear #783",
        "text": "I'm hosting a monster bash"
      },
      {
        "author": "Crimson Panda #724",
        "text": "Still looking for plans"
      }
    ],
    "distance": 7437,
    "createdAt": "2026-06-23T04:30:24.401Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-77",
    "content": "Looking for tickets to the sold-out rave.",
    "userAlias": "Cyber Bear #933",
    "categoryName": "PARTY",
    "upvotes": 138,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Bear #978",
        "text": "I have 2 extra"
      },
      {
        "author": "Jade Wolf #597",
        "text": "Be careful of scammers"
      }
    ],
    "distance": 5047,
    "createdAt": "2026-06-23T01:57:00.132Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-19",
    "content": "The new steakhouse is overrated.",
    "userAlias": "Jade Lion #779",
    "categoryName": "FOOD",
    "upvotes": 185,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Owl #583",
        "text": "Agreed, way too expensive"
      },
      {
        "author": "Neon Bear #486",
        "text": "Really? I loved it"
      }
    ],
    "distance": 1702,
    "createdAt": "2026-06-23T03:48:14.981Z",
    "lifespanHours": 12,
    "isPromoted": true
  },
  {
    "id": "post-146",
    "content": "New in town! Best way to meet people?",
    "userAlias": "Neon Panda #346",
    "categoryName": "SOCIAL",
    "upvotes": 147,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Wolf #430",
        "text": "Come to the meetup tomorrow"
      },
      {
        "author": "Cyber Owl #742",
        "text": "Join a sports league"
      }
    ],
    "distance": 8763,
    "createdAt": "2026-06-23T05:11:29.913Z",
    "lifespanHours": 21,
    "isPromoted": false
  },
  {
    "id": "post-208",
    "content": "City council meeting tonight about the new park.",
    "userAlias": "Jade Punk #193",
    "categoryName": "LOCAL",
    "upvotes": 6,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Wolf #93",
        "text": "I'll be there"
      },
      {
        "author": "Jade Owl #869",
        "text": "Hope they approve the budget"
      }
    ],
    "distance": 1267,
    "createdAt": "2026-06-23T05:02:18.586Z",
    "lifespanHours": 28,
    "isPromoted": false
  },
  {
    "id": "post-104",
    "content": "Is the train to the city running on time?",
    "userAlias": "Azure Falcon #876",
    "categoryName": "TRAVEL",
    "upvotes": 33,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Fox #45",
        "text": "Yes, just boarded"
      },
      {
        "author": "Cyber Wolf #814",
        "text": "Running 10 mins late"
      }
    ],
    "distance": 3331,
    "createdAt": "2026-06-23T02:54:44.922Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-194",
    "content": "Anyone recommend a good local plumber?",
    "userAlias": "Neon Panda #986",
    "categoryName": "LOCAL",
    "upvotes": 80,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Tiger #492",
        "text": "Joe's Plumbing is great"
      },
      {
        "author": "Golden Fox #561",
        "text": "Avoid the big chains, they overcharge"
      }
    ],
    "distance": 1620,
    "createdAt": "2026-06-23T04:24:16.405Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-123",
    "content": "Did anyone find a black umbrella at the cafe?",
    "userAlias": "Cyber Falcon #542",
    "categoryName": "LOST",
    "upvotes": 2,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Lion #304",
        "text": "I think the barista kept it"
      },
      {
        "author": "Ruby Lion #552",
        "text": "Check the lost and found"
      }
    ],
    "distance": 369,
    "createdAt": "2026-06-23T03:53:01.149Z",
    "lifespanHours": 23,
    "isPromoted": true
  },
  {
    "id": "post-200",
    "content": "Just launched my first app! It's a local network.",
    "userAlias": "Golden Lion #655",
    "categoryName": "TECH",
    "upvotes": 88,
    "downvotes": 4,
    "commentsCount": 3,
    "comments": [
      {
        "author": "Golden Bear #692",
        "text": "Congrats!"
      },
      {
        "author": "Golden Fox #145",
        "text": "Link?"
      },
      {
        "author": "Golden Owl #426",
        "text": "Looks awesome"
      }
    ],
    "distance": 896,
    "createdAt": "2026-06-23T01:33:36.783Z",
    "lifespanHours": 14,
    "isPromoted": false
  },
  {
    "id": "post-37",
    "content": "Photography walk this weekend around the bay.",
    "userAlias": "Midnight Bear #219",
    "categoryName": "SOCIAL",
    "upvotes": 192,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Falcon #455",
        "text": "I'll bring my film camera"
      },
      {
        "author": "Cyber Wolf #907",
        "text": "What time?"
      }
    ],
    "distance": 970,
    "createdAt": "2026-06-23T01:59:14.210Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-17",
    "content": "Half price apps at the pub tonight!",
    "userAlias": "Midnight Owl #295",
    "categoryName": "FOOD",
    "upvotes": 9,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Wolf #437",
        "text": "Count me in"
      },
      {
        "author": "Silent Lion #646",
        "text": "Their wings are the best"
      }
    ],
    "distance": 842,
    "createdAt": "2026-06-23T05:23:15.958Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-147",
    "content": "Looking for a math tutor for my high schooler.",
    "userAlias": "Golden Wolf #446",
    "categoryName": "HELP",
    "upvotes": 97,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Falcon #325",
        "text": "I tutor calculus"
      },
      {
        "author": "Golden Wolf #889",
        "text": "Try the university board"
      }
    ],
    "distance": 6351,
    "createdAt": "2026-06-23T04:41:59.160Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-83",
    "content": "Construction on 5th Ave is a nightmare today.",
    "userAlias": "Crimson Tiger #728",
    "categoryName": "TRAFFIC",
    "upvotes": 144,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Owl #752",
        "text": "When will they finish?"
      },
      {
        "author": "Ruby Wolf #71",
        "text": "Take 6th instead"
      }
    ],
    "distance": 8242,
    "createdAt": "2026-06-23T03:51:49.461Z",
    "lifespanHours": 20,
    "isPromoted": false
  },
  {
    "id": "post-161",
    "content": "Two tickets to the ballet tonight, my date bailed.",
    "userAlias": "Azure Owl #969",
    "categoryName": "DATE",
    "upvotes": 150,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Bear #907",
        "text": "I'll go!"
      },
      {
        "author": "Golden Tiger #279",
        "text": "Oh no, their loss"
      }
    ],
    "distance": 2073,
    "createdAt": "2026-06-23T01:28:45.193Z",
    "lifespanHours": 15,
    "isPromoted": false
  },
  {
    "id": "post-192",
    "content": "Is the train to the city running on time?",
    "userAlias": "Cyber Panda #635",
    "categoryName": "TRAVEL",
    "upvotes": 49,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Falcon #564",
        "text": "Yes, just boarded"
      },
      {
        "author": "Neon Owl #122",
        "text": "Running 10 mins late"
      }
    ],
    "distance": 6678,
    "createdAt": "2026-06-23T03:28:52.297Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-69",
    "content": "Salsa dancing tonight. Need a partner who knows the basics.",
    "userAlias": "Neon Punk #800",
    "categoryName": "DATE",
    "upvotes": 159,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Punk #592",
        "text": "I have two left feet"
      },
      {
        "author": "Ruby Bear #211",
        "text": "I've been dancing for years"
      }
    ],
    "distance": 5383,
    "createdAt": "2026-06-23T01:57:51.817Z",
    "lifespanHours": 10,
    "isPromoted": false
  },
  {
    "id": "post-176",
    "content": "Looking for a study partner for the AWS cert.",
    "userAlias": "Silent Falcon #80",
    "categoryName": "TECH",
    "upvotes": 77,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Owl #289",
        "text": "I'm taking it next month!"
      },
      {
        "author": "Jade Wolf #378",
        "text": "DM me"
      }
    ],
    "distance": 5957,
    "createdAt": "2026-06-23T05:03:43.993Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-207",
    "content": "Looking for a math tutor for my high schooler.",
    "userAlias": "Ruby Fox #707",
    "categoryName": "HELP",
    "upvotes": 171,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Panda #722",
        "text": "I tutor calculus"
      },
      {
        "author": "Silent Bear #181",
        "text": "Try the university board"
      }
    ],
    "distance": 105,
    "createdAt": "2026-06-23T02:44:26.454Z",
    "lifespanHours": 17,
    "isPromoted": false
  },
  {
    "id": "post-89",
    "content": "Clear skies and no traffic on the morning commute!",
    "userAlias": "Neon Punk #43",
    "categoryName": "TRAFFIC",
    "upvotes": 24,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Falcon #612",
        "text": "A rare blessing"
      },
      {
        "author": "Midnight Lion #108",
        "text": "Don't jinx it"
      }
    ],
    "distance": 6359,
    "createdAt": "2026-06-23T05:03:10.276Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-13",
    "content": "Who has the best cold brew in town?",
    "userAlias": "Azure Tiger #377",
    "categoryName": "FOOD",
    "upvotes": 118,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Bear #287",
        "text": "Daily Grind, hands down"
      },
      {
        "author": "Ruby Punk #689",
        "text": "I prefer the roastery on Main"
      }
    ],
    "distance": 3463,
    "createdAt": "2026-06-23T04:25:34.806Z",
    "lifespanHours": 20,
    "isPromoted": false
  },
  {
    "id": "post-149",
    "content": "Avoid the stadium area, game just ended.",
    "userAlias": "Golden Panda #984",
    "categoryName": "TRAFFIC",
    "upvotes": 36,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Lion #260",
        "text": "Gridlock everywhere"
      },
      {
        "author": "Silent Bear #455",
        "text": "Taking the long way home"
      }
    ],
    "distance": 9301,
    "createdAt": "2026-06-23T03:46:04.243Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-28",
    "content": "Can anyone help me debug this React component?",
    "userAlias": "Jade Lion #780",
    "categoryName": "TECH",
    "upvotes": 170,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Panda #921",
        "text": "Paste the snippet"
      },
      {
        "author": "Crimson Owl #984",
        "text": "What's the error?"
      }
    ],
    "distance": 3640,
    "createdAt": "2026-06-23T03:32:15.140Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-188",
    "content": "Free bagels in the lobby of the tech building!",
    "userAlias": "Ruby Punk #887",
    "categoryName": "FOOD",
    "upvotes": 184,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Punk #747",
        "text": "On my way!"
      },
      {
        "author": "Golden Falcon #351",
        "text": "Are there any left?"
      }
    ],
    "distance": 7191,
    "createdAt": "2026-06-23T03:57:20.303Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-195",
    "content": "Anyone know how to fix a leaky faucet?",
    "userAlias": "Jade Owl #172",
    "categoryName": "HELP",
    "upvotes": 76,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Falcon #277",
        "text": "It's usually just a washer"
      },
      {
        "author": "Crimson Tiger #539",
        "text": "YouTube has good tutorials"
      }
    ],
    "distance": 4035,
    "createdAt": "2026-06-23T02:49:06.098Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-171",
    "content": "Missing cat, orange tabby, answers to 'Garfield'.",
    "userAlias": "Golden Wolf #425",
    "categoryName": "LOST",
    "upvotes": 79,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Punk #819",
        "text": "I saw him near the alley"
      },
      {
        "author": "Jade Falcon #737",
        "text": "Hope you find him"
      }
    ],
    "distance": 1992,
    "createdAt": "2026-06-23T02:06:36.201Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-216",
    "content": "Does anyone have a spare suitcase I can borrow?",
    "userAlias": "Jade Lion #798",
    "categoryName": "TRAVEL",
    "upvotes": 108,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Tiger #649",
        "text": "I have a carry-on"
      },
      {
        "author": "Golden Wolf #516",
        "text": "You can borrow mine"
      }
    ],
    "distance": 8798,
    "createdAt": "2026-06-23T02:08:18.462Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-29",
    "content": "The new Macbook pros are ridiculously fast.",
    "userAlias": "Crimson Lion #58",
    "categoryName": "TECH",
    "upvotes": 107,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Fox #222",
        "text": "I'm waiting for the next gen"
      },
      {
        "author": "Golden Lion #675",
        "text": "I just got one, it's amazing"
      }
    ],
    "distance": 4952,
    "createdAt": "2026-06-23T02:44:52.539Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-93",
    "content": "Missing cat, orange tabby, answers to 'Garfield'.",
    "userAlias": "Midnight Wolf #314",
    "categoryName": "LOST",
    "upvotes": 42,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Falcon #279",
        "text": "I saw him near the alley"
      },
      {
        "author": "Jade Tiger #460",
        "text": "Hope you find him"
      }
    ],
    "distance": 9468,
    "createdAt": "2026-06-23T02:18:56.304Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-179",
    "content": "Who has the best cold brew in town?",
    "userAlias": "Jade Falcon #778",
    "categoryName": "FOOD",
    "upvotes": 142,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Bear #467",
        "text": "Daily Grind, hands down"
      },
      {
        "author": "Azure Panda #880",
        "text": "I prefer the roastery on Main"
      }
    ],
    "distance": 6656,
    "createdAt": "2026-06-23T01:52:16.484Z",
    "lifespanHours": 12,
    "isPromoted": false
  },
  {
    "id": "post-156",
    "content": "Found an iPhone with a cracked screen in the park.",
    "userAlias": "Midnight Wolf #3",
    "categoryName": "LOST",
    "upvotes": 164,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Punk #754",
        "text": "Take it to the Apple store"
      },
      {
        "author": "Azure Owl #162",
        "text": "Is there an emergency contact?"
      }
    ],
    "distance": 4065,
    "createdAt": "2026-06-23T02:23:19.882Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-95",
    "content": "Found an iPhone with a cracked screen in the park.",
    "userAlias": "Crimson Tiger #762",
    "categoryName": "LOST",
    "upvotes": 111,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Tiger #146",
        "text": "Take it to the Apple store"
      },
      {
        "author": "Crimson Lion #526",
        "text": "Is there an emergency contact?"
      }
    ],
    "distance": 8817,
    "createdAt": "2026-06-23T03:03:26.459Z",
    "lifespanHours": 24,
    "isPromoted": false
  },
  {
    "id": "post-206",
    "content": "Road flooded on River Drive.",
    "userAlias": "Neon Wolf #290",
    "categoryName": "TRAFFIC",
    "upvotes": 126,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Lion #426",
        "text": "Don't drive through it"
      },
      {
        "author": "Neon Panda #739",
        "text": "My car is basically a boat now"
      }
    ],
    "distance": 2238,
    "createdAt": "2026-06-23T02:16:41.764Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-65",
    "content": "Looking for someone to explore the art museum with.",
    "userAlias": "Neon Bear #672",
    "categoryName": "DATE",
    "upvotes": 72,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Panda #539",
        "text": "I love modern art"
      },
      {
        "author": "Ruby Owl #523",
        "text": "Let's do it"
      }
    ],
    "distance": 1923,
    "createdAt": "2026-06-23T05:12:14.739Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-96",
    "content": "Did anyone find a black umbrella at the cafe?",
    "userAlias": "Silent Lion #892",
    "categoryName": "LOST",
    "upvotes": 98,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Lion #553",
        "text": "I think the barista kept it"
      },
      {
        "author": "Golden Bear #662",
        "text": "Check the lost and found"
      }
    ],
    "distance": 622,
    "createdAt": "2026-06-23T03:52:24.599Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-57",
    "content": "I'm convinced birds aren't real.",
    "userAlias": "Golden Bear #165",
    "categoryName": "OTHERS",
    "upvotes": 37,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Owl #714",
        "text": "They're government drones"
      },
      {
        "author": "Crimson Falcon #470",
        "text": "Shh they're listening"
      }
    ],
    "distance": 5231,
    "createdAt": "2026-06-23T03:29:59.320Z",
    "lifespanHours": 15,
    "isPromoted": false
  },
  {
    "id": "post-135",
    "content": "Avoid the pizza place by the station today.",
    "userAlias": "Crimson Owl #825",
    "categoryName": "FOOD",
    "upvotes": 165,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Lion #291",
        "text": "Why? Food poisoning?"
      },
      {
        "author": "Silent Punk #695",
        "text": "Line is out the door"
      }
    ],
    "distance": 3068,
    "createdAt": "2026-06-23T02:59:50.577Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-181",
    "content": "Need someone to water my plants next week.",
    "userAlias": "Cyber Wolf #411",
    "categoryName": "HELP",
    "upvotes": 14,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Wolf #462",
        "text": "I live next door, I can do it"
      },
      {
        "author": "Ruby Punk #810",
        "text": "Thanks!"
      }
    ],
    "distance": 8871,
    "createdAt": "2026-06-23T01:34:28.749Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-92",
    "content": "Found a set of keys on a blue lanyard.",
    "userAlias": "Midnight Fox #376",
    "categoryName": "LOST",
    "upvotes": 169,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Wolf #46",
        "text": "Those are mine!!"
      },
      {
        "author": "Neon Owl #294",
        "text": "Dropped them this morning"
      }
    ],
    "distance": 3981,
    "createdAt": "2026-06-23T02:05:33.209Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-33",
    "content": "Looking for people to join a local rec soccer league.",
    "userAlias": "Azure Tiger #201",
    "categoryName": "SOCIAL",
    "upvotes": 121,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Tiger #183",
        "text": "I play defense"
      },
      {
        "author": "Ruby Wolf #776",
        "text": "Is it co-ed?"
      }
    ],
    "distance": 9288,
    "createdAt": "2026-06-23T03:44:48.745Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-2",
    "content": "Anyone know what they're building next to the library?",
    "userAlias": "Azure Owl #233",
    "categoryName": "LOCAL",
    "upvotes": 13,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Lion #500",
        "text": "A new community center!"
      },
      {
        "author": "Ruby Fox #471",
        "text": "I heard it's a coffee shop"
      }
    ],
    "distance": 8779,
    "createdAt": "2026-06-23T02:34:51.757Z",
    "lifespanHours": 11,
    "isPromoted": false
  },
  {
    "id": "post-214",
    "content": "Photography walk this weekend around the bay.",
    "userAlias": "Azure Tiger #473",
    "categoryName": "SOCIAL",
    "upvotes": 173,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Lion #794",
        "text": "I'll bring my film camera"
      },
      {
        "author": "Midnight Tiger #375",
        "text": "What time?"
      }
    ],
    "distance": 1231,
    "createdAt": "2026-06-23T03:13:23.552Z",
    "lifespanHours": 28,
    "isPromoted": false
  },
  {
    "id": "post-88",
    "content": "Anyone know why traffic is stopped on the highway?",
    "userAlias": "Neon Owl #222",
    "categoryName": "TRAFFIC",
    "upvotes": 44,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Panda #3",
        "text": "Debris on the road"
      },
      {
        "author": "Azure Panda #850",
        "text": "Looks like a breakdown"
      }
    ],
    "distance": 4844,
    "createdAt": "2026-06-23T02:21:28.956Z",
    "lifespanHours": 15,
    "isPromoted": true
  },
  {
    "id": "post-107",
    "content": "Does anyone have a spare suitcase I can borrow?",
    "userAlias": "Ruby Bear #170",
    "categoryName": "TRAVEL",
    "upvotes": 126,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Bear #14",
        "text": "I have a carry-on"
      },
      {
        "author": "Azure Bear #873",
        "text": "You can borrow mine"
      }
    ],
    "distance": 3602,
    "createdAt": "2026-06-23T03:06:13.693Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-110",
    "content": "Need advice on renewing my passport quickly.",
    "userAlias": "Ruby Falcon #986",
    "categoryName": "TRAVEL",
    "upvotes": 178,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Punk #437",
        "text": "You can expedite it online"
      },
      {
        "author": "Golden Fox #901",
        "text": "Go to the regional agency"
      }
    ],
    "distance": 3841,
    "createdAt": "2026-06-23T02:44:02.253Z",
    "lifespanHours": 10,
    "isPromoted": true
  },
  {
    "id": "post-91",
    "content": "Lost my wallet near the subway, please help!",
    "userAlias": "Cyber Falcon #431",
    "categoryName": "LOST",
    "upvotes": 109,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Wolf #160",
        "text": "Did you check with the station agent?"
      },
      {
        "author": "Crimson Bear #340",
        "text": "Cancel your cards!"
      }
    ],
    "distance": 8361,
    "createdAt": "2026-06-23T03:27:53.168Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-18",
    "content": "Craving late night Thai food. Recommendations?",
    "userAlias": "Neon Fox #727",
    "categoryName": "FOOD",
    "upvotes": 176,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Panda #474",
        "text": "Thai Palace is open till 2"
      },
      {
        "author": "Silent Falcon #132",
        "text": "Try the Pad See Ew"
      }
    ],
    "distance": 157,
    "createdAt": "2026-06-23T01:53:18.782Z",
    "lifespanHours": 28,
    "isPromoted": false
  },
  {
    "id": "post-12",
    "content": "Pop-up taco truck on 8th st!",
    "userAlias": "Neon Panda #822",
    "categoryName": "FOOD",
    "upvotes": 196,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Owl #619",
        "text": "Their al pastor is amazing"
      },
      {
        "author": "Silent Lion #697",
        "text": "Heading there now"
      }
    ],
    "distance": 4158,
    "createdAt": "2026-06-23T03:00:54.979Z",
    "lifespanHours": 11,
    "isPromoted": false
  },
  {
    "id": "post-90",
    "content": "Avoid the stadium area, game just ended.",
    "userAlias": "Jade Bear #151",
    "categoryName": "TRAFFIC",
    "upvotes": 162,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Lion #839",
        "text": "Gridlock everywhere"
      },
      {
        "author": "Ruby Punk #825",
        "text": "Taking the long way home"
      }
    ],
    "distance": 4993,
    "createdAt": "2026-06-23T02:19:59.708Z",
    "lifespanHours": 24,
    "isPromoted": false
  },
  {
    "id": "post-52",
    "content": "Anyone else feel that tiny earthquake?",
    "userAlias": "Silent Tiger #359",
    "categoryName": "OTHERS",
    "upvotes": 161,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Tiger #48",
        "text": "Yes! My desk shook"
      },
      {
        "author": "Jade Fox #17",
        "text": "I thought it was a truck"
      }
    ],
    "distance": 8397,
    "createdAt": "2026-06-23T03:58:18.371Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-157",
    "content": "Anyone know how to fix a leaky faucet?",
    "userAlias": "Neon Tiger #383",
    "categoryName": "HELP",
    "upvotes": 188,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Falcon #739",
        "text": "It's usually just a washer"
      },
      {
        "author": "Golden Punk #832",
        "text": "YouTube has good tutorials"
      }
    ],
    "distance": 3891,
    "createdAt": "2026-06-23T01:42:11.111Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-76",
    "content": "Pre-game at the local pub before the concert.",
    "userAlias": "Crimson Punk #854",
    "categoryName": "PARTY",
    "upvotes": 110,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Lion #432",
        "text": "See you there"
      },
      {
        "author": "Ruby Falcon #62",
        "text": "Save us a table"
      }
    ],
    "distance": 4194,
    "createdAt": "2026-06-23T03:51:41.124Z",
    "lifespanHours": 22,
    "isPromoted": false
  },
  {
    "id": "post-86",
    "content": "Road flooded on River Drive.",
    "userAlias": "Silent Lion #331",
    "categoryName": "TRAFFIC",
    "upvotes": 61,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Bear #976",
        "text": "Don't drive through it"
      },
      {
        "author": "Jade Wolf #643",
        "text": "My car is basically a boat now"
      }
    ],
    "distance": 7229,
    "createdAt": "2026-06-23T04:07:18.285Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-1",
    "content": "Street sweeping tomorrow on 5th Ave!",
    "userAlias": "Jade Tiger #80",
    "categoryName": "LOCAL",
    "upvotes": 152,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Panda #668",
        "text": "Thanks for the heads up"
      },
      {
        "author": "Ruby Punk #995",
        "text": "Ugh I always forget"
      }
    ],
    "distance": 8221,
    "createdAt": "2026-06-23T02:47:15.354Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-210",
    "content": "Lost my drone in the woods near the lake.",
    "userAlias": "Midnight Wolf #595",
    "categoryName": "LOST",
    "upvotes": 65,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Fox #181",
        "text": "It's probably up in a tree"
      },
      {
        "author": "Cyber Falcon #758",
        "text": "I have a ladder"
      }
    ],
    "distance": 3473,
    "createdAt": "2026-06-23T05:02:26.355Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-154",
    "content": "Construction on 5th Ave is a nightmare today.",
    "userAlias": "Golden Lion #18",
    "categoryName": "TRAFFIC",
    "upvotes": 48,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Falcon #288",
        "text": "When will they finish?"
      },
      {
        "author": "Cyber Punk #551",
        "text": "Take 6th instead"
      }
    ],
    "distance": 3395,
    "createdAt": "2026-06-23T04:27:29.537Z",
    "lifespanHours": 19,
    "isPromoted": false
  },
  {
    "id": "post-217",
    "content": "Did anyone find a black umbrella at the cafe?",
    "userAlias": "Neon Fox #99",
    "categoryName": "LOST",
    "upvotes": 13,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Owl #112",
        "text": "I think the barista kept it"
      },
      {
        "author": "Silent Punk #695",
        "text": "Check the lost and found"
      }
    ],
    "distance": 5351,
    "createdAt": "2026-06-23T02:59:20.973Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-4",
    "content": "Found a set of keys by the park entrance",
    "userAlias": "Jade Wolf #335",
    "categoryName": "LOCAL",
    "upvotes": 121,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Wolf #870",
        "text": "Take them to the front desk"
      },
      {
        "author": "Crimson Lion #139",
        "text": "Hope they find the owner"
      }
    ],
    "distance": 7581,
    "createdAt": "2026-06-23T02:16:19.404Z",
    "lifespanHours": 15,
    "isPromoted": false
  },
  {
    "id": "post-80",
    "content": "Karaoke night! I'm destroying 'Bohemian Rhapsody'.",
    "userAlias": "Jade Tiger #456",
    "categoryName": "PARTY",
    "upvotes": 71,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Lion #432",
        "text": "I gotta see this"
      },
      {
        "author": "Jade Punk #166",
        "text": "RIP our ears"
      }
    ],
    "distance": 3477,
    "createdAt": "2026-06-23T03:54:47.904Z",
    "lifespanHours": 10,
    "isPromoted": false
  },
  {
    "id": "post-174",
    "content": "Locked out of my apartment. Locksmith recommendations?",
    "userAlias": "Ruby Wolf #548",
    "categoryName": "HELP",
    "upvotes": 178,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Lion #69",
        "text": "Call QuickLock"
      },
      {
        "author": "Azure Tiger #746",
        "text": "Can your landlord let you in?"
      }
    ],
    "distance": 4745,
    "createdAt": "2026-06-23T04:23:38.669Z",
    "lifespanHours": 8,
    "isPromoted": true
  },
  {
    "id": "post-177",
    "content": "Missing parrot! He says 'Hello'.",
    "userAlias": "Jade Panda #892",
    "categoryName": "LOST",
    "upvotes": 168,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Owl #346",
        "text": "I thought I heard someone say hello in the tree"
      },
      {
        "author": "Neon Lion #161",
        "text": "Good luck!"
      }
    ],
    "distance": 1169,
    "createdAt": "2026-06-23T04:56:54.194Z",
    "lifespanHours": 17,
    "isPromoted": false
  },
  {
    "id": "post-133",
    "content": "The mural on 4th ave is finally finished.",
    "userAlias": "Golden Falcon #460",
    "categoryName": "LOCAL",
    "upvotes": 187,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Fox #165",
        "text": "Looks incredible"
      },
      {
        "author": "Jade Tiger #567",
        "text": "I saw the artist working yesterday"
      }
    ],
    "distance": 2981,
    "createdAt": "2026-06-23T03:52:29.512Z",
    "lifespanHours": 12,
    "isPromoted": false
  },
  {
    "id": "post-101",
    "content": "Just landed! Looking for the best local spots.",
    "userAlias": "Ruby Wolf #705",
    "categoryName": "TRAVEL",
    "upvotes": 182,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Bear #821",
        "text": "Welcome! Try the taco truck"
      },
      {
        "author": "Silent Tiger #367",
        "text": "Check out the museum"
      }
    ],
    "distance": 5142,
    "createdAt": "2026-06-23T05:03:29.218Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-36",
    "content": "Anyone want to split an Uber to the concert?",
    "userAlias": "Jade Falcon #872",
    "categoryName": "SOCIAL",
    "upvotes": 130,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Punk #787",
        "text": "I'm going! Where are you located?"
      },
      {
        "author": "Neon Bear #289",
        "text": "DM me"
      }
    ],
    "distance": 3231,
    "createdAt": "2026-06-23T02:13:44.826Z",
    "lifespanHours": 7,
    "isPromoted": false
  },
  {
    "id": "post-85",
    "content": "Watch out for a speed trap near the high school.",
    "userAlias": "Ruby Panda #17",
    "categoryName": "TRAFFIC",
    "upvotes": 84,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Wolf #834",
        "text": "Good looking out"
      },
      {
        "author": "Golden Tiger #267",
        "text": "Slow down anyway!"
      }
    ],
    "distance": 5938,
    "createdAt": "2026-06-23T02:55:02.931Z",
    "lifespanHours": 17,
    "isPromoted": false
  },
  {
    "id": "post-34",
    "content": "New in town! Best way to meet people?",
    "userAlias": "Neon Panda #197",
    "categoryName": "SOCIAL",
    "upvotes": 185,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Punk #379",
        "text": "Come to the meetup tomorrow"
      },
      {
        "author": "Golden Fox #712",
        "text": "Join a sports league"
      }
    ],
    "distance": 6630,
    "createdAt": "2026-06-23T02:04:01.052Z",
    "lifespanHours": 22,
    "isPromoted": false
  },
  {
    "id": "post-71",
    "content": "Secret underground warehouse party starting at midnight. DM for pin.",
    "userAlias": "Silent Lion #984",
    "categoryName": "PARTY",
    "upvotes": 74,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Panda #947",
        "text": "Is there a cover?"
      },
      {
        "author": "Jade Owl #506",
        "text": "Sending DM"
      }
    ],
    "distance": 5577,
    "createdAt": "2026-06-23T05:22:03.670Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-87",
    "content": "Traffic lights are out at Main and Broad.",
    "userAlias": "Azure Falcon #552",
    "categoryName": "TRAFFIC",
    "upvotes": 28,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Owl #823",
        "text": "It's a 4-way stop now"
      },
      {
        "author": "Ruby Fox #836",
        "text": "Total chaos"
      }
    ],
    "distance": 9505,
    "createdAt": "2026-06-23T04:49:40.102Z",
    "lifespanHours": 15,
    "isPromoted": false
  },
  {
    "id": "post-213",
    "content": "Found a set of keys by the park entrance",
    "userAlias": "Midnight Owl #434",
    "categoryName": "LOCAL",
    "upvotes": 96,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Punk #428",
        "text": "Take them to the front desk"
      },
      {
        "author": "Golden Panda #627",
        "text": "Hope they find the owner"
      }
    ],
    "distance": 5430,
    "createdAt": "2026-06-23T04:29:15.036Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-220",
    "content": "Power outage in the North District. Anyone else?",
    "userAlias": "Cyber Panda #928",
    "categoryName": "LOCAL",
    "upvotes": 95,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Punk #632",
        "text": "Yes, totally dark here"
      },
      {
        "author": "Azure Bear #30",
        "text": "My fridge is going to melt"
      }
    ],
    "distance": 9539,
    "createdAt": "2026-06-23T04:33:13.695Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-168",
    "content": "Does anyone still play Pokemon Go?",
    "userAlias": "Neon Lion #338",
    "categoryName": "OTHERS",
    "upvotes": 7,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Tiger #177",
        "text": "Yes! Add me"
      },
      {
        "author": "Midnight Panda #657",
        "text": "There's a raid at the park"
      }
    ],
    "distance": 3257,
    "createdAt": "2026-06-23T04:28:48.258Z",
    "lifespanHours": 10,
    "isPromoted": false
  },
  {
    "id": "post-99",
    "content": "Missing parrot! He says 'Hello'.",
    "userAlias": "Azure Punk #590",
    "categoryName": "LOST",
    "upvotes": 180,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Owl #683",
        "text": "I thought I heard someone say hello in the tree"
      },
      {
        "author": "Golden Owl #813",
        "text": "Good luck!"
      }
    ],
    "distance": 2768,
    "createdAt": "2026-06-23T01:36:00.789Z",
    "lifespanHours": 7,
    "isPromoted": false
  },
  {
    "id": "post-143",
    "content": "New sushi place downtown is 10/10",
    "userAlias": "Azure Tiger #145",
    "categoryName": "FOOD",
    "upvotes": 14,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Punk #308",
        "text": "What's the name?"
      },
      {
        "author": "Cyber Tiger #686",
        "text": "Yes! The spicy tuna is incredible"
      }
    ],
    "distance": 1904,
    "createdAt": "2026-06-23T03:32:20.220Z",
    "lifespanHours": 11,
    "isPromoted": false
  },
  {
    "id": "post-11",
    "content": "New sushi place downtown is 10/10",
    "userAlias": "Azure Bear #97",
    "categoryName": "FOOD",
    "upvotes": 138,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Lion #190",
        "text": "What's the name?"
      },
      {
        "author": "Silent Tiger #614",
        "text": "Yes! The spicy tuna is incredible"
      }
    ],
    "distance": 1254,
    "createdAt": "2026-06-23T03:03:33.834Z",
    "lifespanHours": 18,
    "isPromoted": true
  },
  {
    "id": "post-134",
    "content": "Is the main fiber line down again?",
    "userAlias": "Crimson Punk #605",
    "categoryName": "TECH",
    "upvotes": 111,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Fox #6",
        "text": "Yeah, my ping is 500ms"
      },
      {
        "author": "Neon Wolf #681",
        "text": "I called the ISP, they're working on it"
      }
    ],
    "distance": 294,
    "createdAt": "2026-06-23T02:42:59.281Z",
    "lifespanHours": 24,
    "isPromoted": false
  },
  {
    "id": "post-114",
    "content": "Construction crew needs extra hands for a project this week.",
    "userAlias": "Jade Falcon #726",
    "categoryName": "JOBS",
    "upvotes": 143,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Lion #104",
        "text": "What's the pay?"
      },
      {
        "author": "Cyber Fox #641",
        "text": "I have experience"
      }
    ],
    "distance": 7893,
    "createdAt": "2026-06-23T03:36:30.340Z",
    "lifespanHours": 15,
    "isPromoted": false
  },
  {
    "id": "post-68",
    "content": "Cooking class for two, but I'm flying solo. Join me?",
    "userAlias": "Neon Tiger #625",
    "categoryName": "DATE",
    "upvotes": 57,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Panda #929",
        "text": "What are we making?"
      },
      {
        "author": "Azure Falcon #919",
        "text": "Sounds fun!"
      }
    ],
    "distance": 1826,
    "createdAt": "2026-06-23T04:59:16.709Z",
    "lifespanHours": 24,
    "isPromoted": true
  },
  {
    "id": "post-218",
    "content": "Street sweeping tomorrow on 5th Ave!",
    "userAlias": "Crimson Panda #641",
    "categoryName": "LOCAL",
    "upvotes": 65,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Tiger #896",
        "text": "Thanks for the heads up"
      },
      {
        "author": "Golden Falcon #976",
        "text": "Ugh I always forget"
      }
    ],
    "distance": 6770,
    "createdAt": "2026-06-23T03:25:53.591Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-150",
    "content": "Wine tasting event this weekend. Seeking a partner in crime.",
    "userAlias": "Jade Lion #61",
    "categoryName": "DATE",
    "upvotes": 93,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Lion #422",
        "text": "I'm a sommelier in training"
      },
      {
        "author": "Silent Wolf #814",
        "text": "Count me in"
      }
    ],
    "distance": 635,
    "createdAt": "2026-06-23T05:22:22.969Z",
    "lifespanHours": 24,
    "isPromoted": false
  },
  {
    "id": "post-130",
    "content": "Photography walk this weekend around the bay.",
    "userAlias": "Crimson Lion #590",
    "categoryName": "SOCIAL",
    "upvotes": 180,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Lion #482",
        "text": "I'll bring my film camera"
      },
      {
        "author": "Crimson Bear #379",
        "text": "What time?"
      }
    ],
    "distance": 3849,
    "createdAt": "2026-06-23T02:47:04.650Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-35",
    "content": "Book club meeting this Sunday.",
    "userAlias": "Neon Falcon #72",
    "categoryName": "SOCIAL",
    "upvotes": 178,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Fox #528",
        "text": "Did we finish chapter 5?"
      },
      {
        "author": "Silent Lion #525",
        "text": "I haven't started yet 😅"
      }
    ],
    "distance": 989,
    "createdAt": "2026-06-23T03:14:33.876Z",
    "lifespanHours": 14,
    "isPromoted": false
  },
  {
    "id": "post-155",
    "content": "Is water wet?",
    "userAlias": "Jade Lion #801",
    "categoryName": "OTHERS",
    "upvotes": 17,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Punk #725",
        "text": "No, things that touch water are wet"
      },
      {
        "author": "Crimson Wolf #651",
        "text": "Not this again"
      }
    ],
    "distance": 5578,
    "createdAt": "2026-06-23T04:47:58.183Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-50",
    "content": "Help! Need a last minute babysitter for tonight.",
    "userAlias": "Cyber Owl #631",
    "categoryName": "HELP",
    "upvotes": 188,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Bear #8",
        "text": "I'm available"
      },
      {
        "author": "Cyber Bear #513",
        "text": "Check the local FB group"
      }
    ],
    "distance": 7680,
    "createdAt": "2026-06-23T02:48:06.806Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-94",
    "content": "Lost a silver locket, immense sentimental value. Reward offered.",
    "userAlias": "Azure Punk #207",
    "categoryName": "LOST",
    "upvotes": 142,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Tiger #975",
        "text": "Where did you last have it?"
      },
      {
        "author": "Ruby Tiger #122",
        "text": "I'll keep an eye out"
      }
    ],
    "distance": 1725,
    "createdAt": "2026-06-23T04:38:39.931Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-10",
    "content": "Anyone recommend a good local plumber?",
    "userAlias": "Azure Wolf #6",
    "categoryName": "LOCAL",
    "upvotes": 109,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Wolf #883",
        "text": "Joe's Plumbing is great"
      },
      {
        "author": "Azure Lion #381",
        "text": "Avoid the big chains, they overcharge"
      }
    ],
    "distance": 2725,
    "createdAt": "2026-06-23T04:43:49.381Z",
    "lifespanHours": 5,
    "isPromoted": true
  },
  {
    "id": "post-5",
    "content": "Beautiful sunset over the bay right now 🌇",
    "userAlias": "Jade Fox #523",
    "categoryName": "LOCAL",
    "upvotes": 145,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Bear #654",
        "text": "Just took a picture!"
      },
      {
        "author": "Jade Falcon #625",
        "text": "Stunning colors"
      }
    ],
    "distance": 5031,
    "createdAt": "2026-06-23T01:50:08.888Z",
    "lifespanHours": 23,
    "isPromoted": false
  },
  {
    "id": "post-47",
    "content": "Need someone to water my plants next week.",
    "userAlias": "Jade Owl #213",
    "categoryName": "HELP",
    "upvotes": 193,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Owl #455",
        "text": "I live next door, I can do it"
      },
      {
        "author": "Ruby Tiger #799",
        "text": "Thanks!"
      }
    ],
    "distance": 816,
    "createdAt": "2026-06-23T02:27:15.923Z",
    "lifespanHours": 19,
    "isPromoted": false
  },
  {
    "id": "post-212",
    "content": "Construction crew needs extra hands for a project this week.",
    "userAlias": "Midnight Panda #706",
    "categoryName": "JOBS",
    "upvotes": 5,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Lion #103",
        "text": "What's the pay?"
      },
      {
        "author": "Neon Lion #394",
        "text": "I have experience"
      }
    ],
    "distance": 7986,
    "createdAt": "2026-06-23T02:41:10.109Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-160",
    "content": "Anyone know what they're building next to the library?",
    "userAlias": "Silent Wolf #356",
    "categoryName": "LOCAL",
    "upvotes": 40,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Owl #730",
        "text": "A new community center!"
      },
      {
        "author": "Ruby Wolf #360",
        "text": "I heard it's a coffee shop"
      }
    ],
    "distance": 849,
    "createdAt": "2026-06-23T02:17:31.248Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-58",
    "content": "Just learned how to knit!",
    "userAlias": "Cyber Owl #374",
    "categoryName": "OTHERS",
    "upvotes": 7,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Fox #593",
        "text": "Make me a sweater"
      },
      {
        "author": "Golden Falcon #121",
        "text": "That's awesome"
      }
    ],
    "distance": 6930,
    "createdAt": "2026-06-23T02:31:35.081Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-199",
    "content": "Clear skies and no traffic on the morning commute!",
    "userAlias": "Silent Owl #457",
    "categoryName": "TRAFFIC",
    "upvotes": 24,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Lion #58",
        "text": "A rare blessing"
      },
      {
        "author": "Ruby Falcon #502",
        "text": "Don't jinx it"
      }
    ],
    "distance": 8113,
    "createdAt": "2026-06-23T03:51:33.007Z",
    "lifespanHours": 8,
    "isPromoted": false
  },
  {
    "id": "post-121",
    "content": "Found a set of keys on a blue lanyard.",
    "userAlias": "Cyber Punk #419",
    "categoryName": "LOST",
    "upvotes": 174,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Owl #527",
        "text": "Those are mine!!"
      },
      {
        "author": "Crimson Wolf #724",
        "text": "Dropped them this morning"
      }
    ],
    "distance": 7512,
    "createdAt": "2026-06-23T03:16:56.265Z",
    "lifespanHours": 12,
    "isPromoted": false
  },
  {
    "id": "post-196",
    "content": "Construction crew needs extra hands for a project this week.",
    "userAlias": "Midnight Owl #98",
    "categoryName": "JOBS",
    "upvotes": 57,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Fox #502",
        "text": "What's the pay?"
      },
      {
        "author": "Jade Falcon #173",
        "text": "I have experience"
      }
    ],
    "distance": 146,
    "createdAt": "2026-06-23T02:06:35.468Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-82",
    "content": "Accident on I-95 South, two lanes closed.",
    "userAlias": "Silent Panda #694",
    "categoryName": "TRAFFIC",
    "upvotes": 29,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Wolf #350",
        "text": "Hope everyone is okay"
      },
      {
        "author": "Cyber Fox #643",
        "text": "Traffic is backed up for miles"
      }
    ],
    "distance": 5845,
    "createdAt": "2026-06-23T03:40:04.417Z",
    "lifespanHours": 12,
    "isPromoted": false
  },
  {
    "id": "post-26",
    "content": "Selling a used RTX 3080. DM for details.",
    "userAlias": "Jade Fox #46",
    "categoryName": "TECH",
    "upvotes": 47,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Tiger #444",
        "text": "How much?"
      },
      {
        "author": "Neon Bear #162",
        "text": "Is it still available?"
      }
    ],
    "distance": 2588,
    "createdAt": "2026-06-23T04:20:57.882Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-173",
    "content": "Need a +1 for a wedding next month. Serious inquiries only.",
    "userAlias": "Crimson Lion #402",
    "categoryName": "SOCIAL",
    "upvotes": 138,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Bear #170",
        "text": "Lol I'll do it"
      },
      {
        "author": "Silent Tiger #618",
        "text": "Free food?"
      }
    ],
    "distance": 7247,
    "createdAt": "2026-06-23T01:39:41.590Z",
    "lifespanHours": 24,
    "isPromoted": false
  },
  {
    "id": "post-27",
    "content": "New local AI meetup group starting next week.",
    "userAlias": "Golden Panda #413",
    "categoryName": "TECH",
    "upvotes": 30,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Lion #4",
        "text": "I'm interested"
      },
      {
        "author": "Jade Owl #637",
        "text": "Where are you meeting?"
      }
    ],
    "distance": 182,
    "createdAt": "2026-06-23T03:54:25.355Z",
    "lifespanHours": 21,
    "isPromoted": false
  },
  {
    "id": "post-219",
    "content": "Avoid the pizza place by the station today.",
    "userAlias": "Silent Punk #314",
    "categoryName": "FOOD",
    "upvotes": 43,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Wolf #386",
        "text": "Why? Food poisoning?"
      },
      {
        "author": "Neon Bear #595",
        "text": "Line is out the door"
      }
    ],
    "distance": 5609,
    "createdAt": "2026-06-23T02:54:07.604Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-191",
    "content": "Found a pair of AirPods on the bus.",
    "userAlias": "Cyber Panda #251",
    "categoryName": "LOST",
    "upvotes": 184,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Falcon #924",
        "text": "Which bus line?"
      },
      {
        "author": "Ruby Punk #938",
        "text": "Give them to the driver"
      }
    ],
    "distance": 3646,
    "createdAt": "2026-06-23T04:11:49.406Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-186",
    "content": "Just saw the weirdest cloud formation.",
    "userAlias": "Azure Panda #288",
    "categoryName": "OTHERS",
    "upvotes": 35,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Fox #888",
        "text": "Looks like a UFO"
      },
      {
        "author": "Ruby Punk #63",
        "text": "I got a picture of it!"
      }
    ],
    "distance": 7275,
    "createdAt": "2026-06-23T04:55:42.490Z",
    "lifespanHours": 19,
    "isPromoted": false
  },
  {
    "id": "post-44",
    "content": "Need advice on dealing with a noisy neighbor.",
    "userAlias": "Neon Punk #297",
    "categoryName": "HELP",
    "upvotes": 157,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Panda #642",
        "text": "Talk to them first"
      },
      {
        "author": "Cyber Fox #616",
        "text": "Call the non-emergency line"
      }
    ],
    "distance": 693,
    "createdAt": "2026-06-23T02:38:25.885Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-205",
    "content": "New local AI meetup group starting next week.",
    "userAlias": "Cyber Fox #934",
    "categoryName": "TECH",
    "upvotes": 154,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Lion #75",
        "text": "I'm interested"
      },
      {
        "author": "Jade Lion #561",
        "text": "Where are you meeting?"
      }
    ],
    "distance": 4803,
    "createdAt": "2026-06-23T01:49:29.583Z",
    "lifespanHours": 15,
    "isPromoted": false
  },
  {
    "id": "post-169",
    "content": "Avoid the pizza place by the station today.",
    "userAlias": "Cyber Panda #919",
    "categoryName": "FOOD",
    "upvotes": 83,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Owl #745",
        "text": "Why? Food poisoning?"
      },
      {
        "author": "Azure Panda #308",
        "text": "Line is out the door"
      }
    ],
    "distance": 4065,
    "createdAt": "2026-06-23T02:14:21.645Z",
    "lifespanHours": 12,
    "isPromoted": false
  },
  {
    "id": "post-78",
    "content": "Who's throwing down for Halloween this year?",
    "userAlias": "Silent Fox #565",
    "categoryName": "PARTY",
    "upvotes": 61,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Lion #241",
        "text": "I'm hosting a monster bash"
      },
      {
        "author": "Crimson Falcon #415",
        "text": "Still looking for plans"
      }
    ],
    "distance": 3031,
    "createdAt": "2026-06-23T04:11:40.740Z",
    "lifespanHours": 22,
    "isPromoted": true
  },
  {
    "id": "post-158",
    "content": "Beautiful sunset over the bay right now 🌇",
    "userAlias": "Golden Owl #487",
    "categoryName": "LOCAL",
    "upvotes": 56,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Panda #975",
        "text": "Just took a picture!"
      },
      {
        "author": "Azure Owl #756",
        "text": "Stunning colors"
      }
    ],
    "distance": 5076,
    "createdAt": "2026-06-23T01:53:45.282Z",
    "lifespanHours": 9,
    "isPromoted": true
  },
  {
    "id": "post-145",
    "content": "Any good vegan spots around here?",
    "userAlias": "Jade Panda #816",
    "categoryName": "FOOD",
    "upvotes": 104,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Wolf #176",
        "text": "Green Kitchen is top tier"
      },
      {
        "author": "Cyber Lion #99",
        "text": "There's a new vegan burger joint"
      }
    ],
    "distance": 1117,
    "createdAt": "2026-06-23T02:38:05.687Z",
    "lifespanHours": 23,
    "isPromoted": true
  },
  {
    "id": "post-60",
    "content": "Happy Tuesday everyone!",
    "userAlias": "Midnight Lion #403",
    "categoryName": "OTHERS",
    "upvotes": 64,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Lion #191",
        "text": "Have a great day"
      },
      {
        "author": "Jade Tiger #258",
        "text": "Is it only Tuesday?"
      }
    ],
    "distance": 5035,
    "createdAt": "2026-06-23T02:39:43.855Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-55",
    "content": "The moon looks huge tonight.",
    "userAlias": "Jade Bear #726",
    "categoryName": "OTHERS",
    "upvotes": 142,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Panda #591",
        "text": "It's a supermoon!"
      },
      {
        "author": "Crimson Owl #301",
        "text": "So pretty"
      }
    ],
    "distance": 3024,
    "createdAt": "2026-06-23T03:51:00.270Z",
    "lifespanHours": 23,
    "isPromoted": false
  },
  {
    "id": "post-128",
    "content": "Looking for a study partner for the AWS cert.",
    "userAlias": "Azure Owl #587",
    "categoryName": "TECH",
    "upvotes": 180,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Lion #186",
        "text": "I'm taking it next month!"
      },
      {
        "author": "Golden Punk #770",
        "text": "DM me"
      }
    ],
    "distance": 5375,
    "createdAt": "2026-06-23T04:41:18.748Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-51",
    "content": "Just saw the weirdest cloud formation.",
    "userAlias": "Neon Falcon #124",
    "categoryName": "OTHERS",
    "upvotes": 60,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Owl #621",
        "text": "Looks like a UFO"
      },
      {
        "author": "Cyber Lion #884",
        "text": "I got a picture of it!"
      }
    ],
    "distance": 3566,
    "createdAt": "2026-06-23T01:53:31.627Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-64",
    "content": "Two tickets to the ballet tonight, my date bailed.",
    "userAlias": "Jade Panda #123",
    "categoryName": "DATE",
    "upvotes": 38,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Owl #193",
        "text": "I'll go!"
      },
      {
        "author": "Cyber Tiger #76",
        "text": "Oh no, their loss"
      }
    ],
    "distance": 5651,
    "createdAt": "2026-06-23T01:53:42.827Z",
    "lifespanHours": 28,
    "isPromoted": false
  },
  {
    "id": "post-109",
    "content": "Flight delayed 4 hours. Anyone at the terminal want to grab a drink?",
    "userAlias": "Crimson Owl #154",
    "categoryName": "TRAVEL",
    "upvotes": 87,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Punk #986",
        "text": "I'm at gate 12"
      },
      {
        "author": "Midnight Fox #884",
        "text": "On my way to the lounge"
      }
    ],
    "distance": 361,
    "createdAt": "2026-06-23T03:56:05.019Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-141",
    "content": "Lost my dog, golden retriever named Max.",
    "userAlias": "Crimson Tiger #504",
    "categoryName": "HELP",
    "upvotes": 12,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Fox #862",
        "text": "I'll keep an eye out"
      },
      {
        "author": "Silent Panda #536",
        "text": "Did you check the shelter?"
      }
    ],
    "distance": 4474,
    "createdAt": "2026-06-23T02:32:47.704Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-54",
    "content": "I just woke up from a 4 hour nap and don't know what year it is.",
    "userAlias": "Ruby Tiger #878",
    "categoryName": "OTHERS",
    "upvotes": 198,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Wolf #811",
        "text": "Lol been there"
      },
      {
        "author": "Cyber Lion #463",
        "text": "Drink some water"
      }
    ],
    "distance": 5635,
    "createdAt": "2026-06-23T03:43:54.503Z",
    "lifespanHours": 21,
    "isPromoted": false
  },
  {
    "id": "post-46",
    "content": "Locked out of my apartment. Locksmith recommendations?",
    "userAlias": "Cyber Lion #304",
    "categoryName": "HELP",
    "upvotes": 97,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Bear #127",
        "text": "Call QuickLock"
      },
      {
        "author": "Ruby Owl #140",
        "text": "Can your landlord let you in?"
      }
    ],
    "distance": 4698,
    "createdAt": "2026-06-23T03:22:02.787Z",
    "lifespanHours": 27,
    "isPromoted": false
  },
  {
    "id": "post-23",
    "content": "Looking for a study partner for the AWS cert.",
    "userAlias": "Neon Tiger #917",
    "categoryName": "TECH",
    "upvotes": 165,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Wolf #957",
        "text": "I'm taking it next month!"
      },
      {
        "author": "Silent Wolf #740",
        "text": "DM me"
      }
    ],
    "distance": 900,
    "createdAt": "2026-06-23T02:53:06.650Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-153",
    "content": "The moon looks huge tonight.",
    "userAlias": "Jade Fox #429",
    "categoryName": "OTHERS",
    "upvotes": 71,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Bear #349",
        "text": "It's a supermoon!"
      },
      {
        "author": "Neon Owl #882",
        "text": "So pretty"
      }
    ],
    "distance": 6522,
    "createdAt": "2026-06-23T02:30:46.070Z",
    "lifespanHours": 7,
    "isPromoted": false
  },
  {
    "id": "post-127",
    "content": "Afterparty at my place, who's in?",
    "userAlias": "Cyber Wolf #901",
    "categoryName": "PARTY",
    "upvotes": 20,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Wolf #26",
        "text": "Send addy"
      },
      {
        "author": "Midnight Punk #761",
        "text": "Let's gooo"
      }
    ],
    "distance": 1889,
    "createdAt": "2026-06-23T05:00:51.281Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-14",
    "content": "Avoid the pizza place by the station today.",
    "userAlias": "Cyber Falcon #706",
    "categoryName": "FOOD",
    "upvotes": 148,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Lion #227",
        "text": "Why? Food poisoning?"
      },
      {
        "author": "Azure Panda #680",
        "text": "Line is out the door"
      }
    ],
    "distance": 4772,
    "createdAt": "2026-06-23T04:51:51.254Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-140",
    "content": "Can someone help me move a couch this weekend?",
    "userAlias": "Midnight Fox #837",
    "categoryName": "HELP",
    "upvotes": 150,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Tiger #772",
        "text": "I have a truck"
      },
      {
        "author": "Midnight Lion #544",
        "text": "I can help Sunday"
      }
    ],
    "distance": 3160,
    "createdAt": "2026-06-23T01:44:05.491Z",
    "lifespanHours": 5,
    "isPromoted": false
  },
  {
    "id": "post-111",
    "content": "We are hiring! Looking for a senior frontend developer.",
    "userAlias": "Cyber Owl #325",
    "categoryName": "JOBS",
    "upvotes": 0,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Lion #748",
        "text": "React or Angular?"
      },
      {
        "author": "Jade Tiger #311",
        "text": "Sending my resume"
      }
    ],
    "distance": 6163,
    "createdAt": "2026-06-23T03:13:01.167Z",
    "lifespanHours": 19,
    "isPromoted": false
  },
  {
    "id": "post-25",
    "content": "Hackathon this weekend at the university!",
    "userAlias": "Neon Falcon #337",
    "categoryName": "TECH",
    "upvotes": 160,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Wolf #152",
        "text": "I'm looking for a team"
      },
      {
        "author": "Ruby Lion #135",
        "text": "What's the prize?"
      }
    ],
    "distance": 7603,
    "createdAt": "2026-06-23T01:27:53.354Z",
    "lifespanHours": 13,
    "isPromoted": false
  },
  {
    "id": "post-40",
    "content": "Need a +1 for a wedding next month. Serious inquiries only.",
    "userAlias": "Midnight Bear #179",
    "categoryName": "SOCIAL",
    "upvotes": 88,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Owl #846",
        "text": "Lol I'll do it"
      },
      {
        "author": "Azure Owl #288",
        "text": "Free food?"
      }
    ],
    "distance": 7242,
    "createdAt": "2026-06-23T05:12:23.639Z",
    "lifespanHours": 19,
    "isPromoted": false
  },
  {
    "id": "post-115",
    "content": "Seeking a tutor for high school physics.",
    "userAlias": "Neon Fox #962",
    "categoryName": "JOBS",
    "upvotes": 175,
    "downvotes": 1,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Panda #925",
        "text": "I have a physics degree"
      },
      {
        "author": "Silent Lion #626",
        "text": "I can help via Zoom"
      }
    ],
    "distance": 1370,
    "createdAt": "2026-06-23T03:44:27.643Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-63",
    "content": "Coffee date? I'm at the new roastery.",
    "userAlias": "Crimson Fox #78",
    "categoryName": "DATE",
    "upvotes": 186,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Falcon #463",
        "text": "I'm 5 mins away"
      },
      {
        "author": "Azure Owl #799",
        "text": "Save me a seat"
      }
    ],
    "distance": 5245,
    "createdAt": "2026-06-23T03:51:11.053Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-144",
    "content": "Who's throwing down for Halloween this year?",
    "userAlias": "Ruby Wolf #660",
    "categoryName": "PARTY",
    "upvotes": 100,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Lion #778",
        "text": "I'm hosting a monster bash"
      },
      {
        "author": "Golden Bear #708",
        "text": "Still looking for plans"
      }
    ],
    "distance": 2207,
    "createdAt": "2026-06-23T03:47:55.523Z",
    "lifespanHours": 7,
    "isPromoted": false
  },
  {
    "id": "post-48",
    "content": "Dropped my phone and the screen is shattered.",
    "userAlias": "Golden Owl #645",
    "categoryName": "HELP",
    "upvotes": 132,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Lion #177",
        "text": "The repair shop on 5th is cheap"
      },
      {
        "author": "Jade Wolf #667",
        "text": "RIP"
      }
    ],
    "distance": 2589,
    "createdAt": "2026-06-23T05:23:01.484Z",
    "lifespanHours": 6,
    "isPromoted": false
  },
  {
    "id": "post-182",
    "content": "Clear skies and no traffic on the morning commute!",
    "userAlias": "Jade Tiger #101",
    "categoryName": "TRAFFIC",
    "upvotes": 164,
    "downvotes": 6,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Crimson Bear #918",
        "text": "A rare blessing"
      },
      {
        "author": "Jade Wolf #929",
        "text": "Don't jinx it"
      }
    ],
    "distance": 5510,
    "createdAt": "2026-06-23T03:23:44.962Z",
    "lifespanHours": 25,
    "isPromoted": false
  },
  {
    "id": "post-142",
    "content": "Yacht party on the bay. Limited spots left.",
    "userAlias": "Jade Bear #686",
    "categoryName": "PARTY",
    "upvotes": 85,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Punk #772",
        "text": "How much?"
      },
      {
        "author": "Ruby Wolf #153",
        "text": "I get seasick"
      }
    ],
    "distance": 683,
    "createdAt": "2026-06-23T04:42:03.256Z",
    "lifespanHours": 22,
    "isPromoted": false
  },
  {
    "id": "post-102",
    "content": "Anyone heading to the airport? Want to split a cab?",
    "userAlias": "Ruby Punk #168",
    "categoryName": "TRAVEL",
    "upvotes": 85,
    "downvotes": 8,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Neon Fox #927",
        "text": "What time is your flight?"
      },
      {
        "author": "Midnight Punk #141",
        "text": "I'm heading there at 3"
      }
    ],
    "distance": 8301,
    "createdAt": "2026-06-23T05:16:37.051Z",
    "lifespanHours": 7,
    "isPromoted": false
  },
  {
    "id": "post-42",
    "content": "Can someone help me move a couch this weekend?",
    "userAlias": "Golden Tiger #906",
    "categoryName": "HELP",
    "upvotes": 138,
    "downvotes": 0,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Fox #738",
        "text": "I have a truck"
      },
      {
        "author": "Cyber Falcon #877",
        "text": "I can help Sunday"
      }
    ],
    "distance": 5413,
    "createdAt": "2026-06-23T04:00:43.416Z",
    "lifespanHours": 19,
    "isPromoted": false
  },
  {
    "id": "post-152",
    "content": "The new Macbook pros are ridiculously fast.",
    "userAlias": "Crimson Fox #24",
    "categoryName": "TECH",
    "upvotes": 61,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Bear #98",
        "text": "I'm waiting for the next gen"
      },
      {
        "author": "Crimson Punk #842",
        "text": "I just got one, it's amazing"
      }
    ],
    "distance": 7765,
    "createdAt": "2026-06-23T02:50:55.368Z",
    "lifespanHours": 9,
    "isPromoted": false
  },
  {
    "id": "post-66",
    "content": "Wine tasting event this weekend. Seeking a partner in crime.",
    "userAlias": "Silent Lion #925",
    "categoryName": "DATE",
    "upvotes": 51,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Ruby Falcon #425",
        "text": "I'm a sommelier in training"
      },
      {
        "author": "Silent Fox #563",
        "text": "Count me in"
      }
    ],
    "distance": 3557,
    "createdAt": "2026-06-23T04:24:39.541Z",
    "lifespanHours": 14,
    "isPromoted": false
  },
  {
    "id": "post-98",
    "content": "Found a pair of AirPods on the bus.",
    "userAlias": "Silent Panda #459",
    "categoryName": "LOST",
    "upvotes": 82,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Midnight Wolf #154",
        "text": "Which bus line?"
      },
      {
        "author": "Cyber Panda #472",
        "text": "Give them to the driver"
      }
    ],
    "distance": 6914,
    "createdAt": "2026-06-23T04:06:58.972Z",
    "lifespanHours": 10,
    "isPromoted": false
  },
  {
    "id": "post-67",
    "content": "Anyone up for a romantic stroll on the pier?",
    "userAlias": "Golden Bear #94",
    "categoryName": "DATE",
    "upvotes": 86,
    "downvotes": 9,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Bear #442",
        "text": "Depends, are we getting ice cream?"
      },
      {
        "author": "Cyber Wolf #66",
        "text": "I am!"
      }
    ],
    "distance": 6035,
    "createdAt": "2026-06-23T02:39:42.043Z",
    "lifespanHours": 16,
    "isPromoted": false
  },
  {
    "id": "post-113",
    "content": "Freelance graphic designer looking for new projects.",
    "userAlias": "Midnight Bear #571",
    "categoryName": "JOBS",
    "upvotes": 83,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Falcon #539",
        "text": "Do you do logos?"
      },
      {
        "author": "Jade Bear #432",
        "text": "Check your DMs"
      }
    ],
    "distance": 5870,
    "createdAt": "2026-06-23T04:45:29.567Z",
    "lifespanHours": 14,
    "isPromoted": false
  },
  {
    "id": "post-159",
    "content": "Need a +1 for a wedding next month. Serious inquiries only.",
    "userAlias": "Neon Punk #709",
    "categoryName": "SOCIAL",
    "upvotes": 110,
    "downvotes": 7,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Cyber Tiger #328",
        "text": "Lol I'll do it"
      },
      {
        "author": "Neon Fox #500",
        "text": "Free food?"
      }
    ],
    "distance": 5803,
    "createdAt": "2026-06-23T01:53:29.314Z",
    "lifespanHours": 10,
    "isPromoted": false
  },
  {
    "id": "post-108",
    "content": "Just got back from backpacking across Europe!",
    "userAlias": "Crimson Tiger #533",
    "categoryName": "TRAVEL",
    "upvotes": 49,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Wolf #129",
        "text": "Share some pics!"
      },
      {
        "author": "Neon Owl #848",
        "text": "How was it?"
      }
    ],
    "distance": 737,
    "createdAt": "2026-06-23T05:12:00.507Z",
    "lifespanHours": 10,
    "isPromoted": false
  },
  {
    "id": "post-117",
    "content": "Need a dog walker for my two huskies.",
    "userAlias": "Golden Owl #694",
    "categoryName": "JOBS",
    "upvotes": 90,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Falcon #331",
        "text": "I love huskies!"
      },
      {
        "author": "Ruby Lion #350",
        "text": "What days?"
      }
    ],
    "distance": 8095,
    "createdAt": "2026-06-23T01:43:59.034Z",
    "lifespanHours": 14,
    "isPromoted": false
  },
  {
    "id": "post-84",
    "content": "Is the subway running late again?",
    "userAlias": "Neon Wolf #961",
    "categoryName": "TRAFFIC",
    "upvotes": 101,
    "downvotes": 2,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Azure Punk #128",
        "text": "Signal issues"
      },
      {
        "author": "Ruby Falcon #990",
        "text": "Yep, stuck at the station"
      }
    ],
    "distance": 7656,
    "createdAt": "2026-06-23T04:19:58.553Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-103",
    "content": "Recommendations for a weekend getaway nearby?",
    "userAlias": "Cyber Tiger #208",
    "categoryName": "TRAVEL",
    "upvotes": 182,
    "downvotes": 3,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Golden Owl #783",
        "text": "The cabins by the lake are nice"
      },
      {
        "author": "Jade Owl #963",
        "text": "Go hiking in the national park"
      }
    ],
    "distance": 2633,
    "createdAt": "2026-06-23T05:08:00.905Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-105",
    "content": "Looking for a travel buddy for a road trip down the coast.",
    "userAlias": "Midnight Fox #430",
    "categoryName": "TRAVEL",
    "upvotes": 48,
    "downvotes": 5,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Owl #350",
        "text": "I've got a van"
      },
      {
        "author": "Golden Bear #865",
        "text": "Sounds amazing"
      }
    ],
    "distance": 6828,
    "createdAt": "2026-06-23T04:33:43.153Z",
    "lifespanHours": 12,
    "isPromoted": false
  },
  {
    "id": "post-45",
    "content": "Anyone know how to fix a leaky faucet?",
    "userAlias": "Golden Bear #737",
    "categoryName": "HELP",
    "upvotes": 85,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Owl #807",
        "text": "It's usually just a washer"
      },
      {
        "author": "Azure Tiger #515",
        "text": "YouTube has good tutorials"
      }
    ],
    "distance": 963,
    "createdAt": "2026-06-23T04:02:41.180Z",
    "lifespanHours": 18,
    "isPromoted": false
  },
  {
    "id": "post-131",
    "content": "Locked out of my apartment. Locksmith recommendations?",
    "userAlias": "Neon Lion #260",
    "categoryName": "HELP",
    "upvotes": 28,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Silent Wolf #989",
        "text": "Call QuickLock"
      },
      {
        "author": "Jade Punk #975",
        "text": "Can your landlord let you in?"
      }
    ],
    "distance": 9453,
    "createdAt": "2026-06-23T02:12:57.103Z",
    "lifespanHours": 26,
    "isPromoted": false
  },
  {
    "id": "post-129",
    "content": "Anyone want to split an Uber to the concert?",
    "userAlias": "Crimson Falcon #180",
    "categoryName": "SOCIAL",
    "upvotes": 162,
    "downvotes": 4,
    "commentsCount": 2,
    "comments": [
      {
        "author": "Jade Falcon #79",
        "text": "I'm going! Where are you located?"
      },
      {
        "author": "Neon Falcon #406",
        "text": "DM me"
      }
    ],
    "distance": 3253,
    "createdAt": "2026-06-23T05:16:53.243Z",
    "lifespanHours": 24,
    "isPromoted": false
  }
];

  mock.onGet('/posts/nearby').reply(200, mockPosts);
}
