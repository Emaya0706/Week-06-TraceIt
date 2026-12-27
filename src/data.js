export const demoUsers = [
  {
    id: "priya",
    username: "priya",
    name: "Priya Kumar",
    email: "priya@example.com",
    city: "Chennai",
  },
  {
    id: "arjun",
    username: "arjun",
    name: "Arjun Raj",
    email: "arjun@example.com",
    city: "Chennai",
  },
];

export const categories = [
  "Electronics",
  "Wallets",
  "Keys",
  "Bags",
  "Accessories",
  "Clothing",
  "Documents",
  "Books",
  "Other",
];
export const categoryImages = {
  Electronics: "headphones",
  Wallets: "wallet",
  Keys: "keys",
  Bags: "bag",
  Accessories: "watch",
  Clothing: "umbrella",
  Documents: "notebook",
  Books: "notebook",
  Other: "notebook",
};

export function recentDate(days = 0) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function formatDate(value) {
  return new Date(value + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Starter reports are fictional examples, assigned to demo accounts.
export function initialReports() {
  const examples = [
    [
      "wallet",
      "Black leather wallet",
      "Found",
      "Wallets",
      "Chennai Central",
      "priya",
      "Found near the main ticket counters. Describe the contents and a distinctive detail to verify ownership.",
    ],
    [
      "headphones",
      "Wireless headphones",
      "Lost",
      "Electronics",
      "Anna Nagar Tower Park",
      "arjun",
      "Black over-ear headphones left near the park benches. The case has a small scratch.",
    ],
    [
      "keys",
      "Set of house keys",
      "Found",
      "Keys",
      "Adyar bus depot",
      "arjun",
      "A set of brass keys attached to a metal ring was found in the waiting area.",
    ],
    [
      "bag",
      "Navy blue backpack",
      "Lost",
      "Bags",
      "Marina Beach",
      "priya",
      "A navy blue backpack with a notebook inside, last seen near the lighthouse.",
    ],
    [
      "watch",
      "Leather strap watch",
      "Found",
      "Accessories",
      "Guindy Metro",
      "priya",
      "A silver watch with a brown strap, found near the platform entrance.",
    ],
    [
      "glasses",
      "Reading glasses",
      "Lost",
      "Accessories",
      "T. Nagar",
      "arjun",
      "Black round frames in a dark case, possibly left at a café.",
    ],
    [
      "umbrella",
      "Burgundy umbrella",
      "Found",
      "Other",
      "Besant Nagar",
      "arjun",
      "A folded burgundy umbrella left beside the entrance to a shop.",
    ],
    [
      "notebook",
      "Red notebook",
      "Lost",
      "Books",
      "Anna University",
      "priya",
      "Red cloth-covered notebook left on a library desk.",
    ],
  ];
  return examples.map(([id, title, type, category, location, ownerId, description], index) => ({
    id,
    title,
    type,
    category,
    location,
    ownerId,
    description,
    date: recentDate(Math.floor(index / 2)),
    image: id,
    status: "Open",
    claims: [],
  }));
}
