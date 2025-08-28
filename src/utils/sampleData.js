export function generateSampleData() {
  const nodes = [
    {
      id: "alice",
      name: "Alice",
      interests: ["Italian food", "Wine", "Art", "Travel"],
      likedRestaurants: ["Trattoria Bella", "Vino & Pasta", "Artisan Kitchen", "Café Milano"],
      dislikedRestaurants: ["Fast Food Express", "Greasy Spoon"],
      notes: "Loves authentic Italian cuisine and fine dining experiences.",
      color: "#10b981",
      radius: 25
    },
    {
      id: "bob",
      name: "Bob",
      interests: ["BBQ", "Sports", "Beer", "Outdoor activities"],
      likedRestaurants: ["Smokehouse Grill", "Sports Bar & Grill", "Rustic BBQ", "Beer Garden"],
      dislikedRestaurants: ["Vegan Delight", "Sushi Palace"],
      notes: "Prefers hearty, meat-focused meals and casual dining.",
      color: "#f59e0b",
      radius: 22
    },
    {
      id: "carol",
      name: "Carol",
      interests: ["Asian cuisine", "Yoga", "Tea", "Meditation"],
      likedRestaurants: ["Zen Garden", "Thai Spice", "Sushi Master", "Tea House"],
      dislikedRestaurants: ["Meat Lovers", "Heavy BBQ"],
      notes: "Enjoys light, healthy Asian dishes and peaceful dining environments.",
      color: "#8b5cf6",
      radius: 24
    },
    {
      id: "david",
      name: "David",
      interests: ["Mexican food", "Music", "Dancing", "Social events"],
      likedRestaurants: ["El Mariachi", "Taco Fiesta", "Cantina Real", "Salsa Kitchen"],
      dislikedRestaurants: ["Quiet Café", "Fine Dining"],
      notes: "Loves vibrant, flavorful Mexican food and lively atmospheres.",
      color: "#ef4444",
      radius: 23
    },
    {
      id: "emma",
      name: "Emma",
      interests: ["French cuisine", "Literature", "Coffee", "Pastries"],
      likedRestaurants: ["Le Petit Bistro", "Café de Paris", "Patisserie", "Literary Café"],
      dislikedRestaurants: ["Sports Bar", "Fast Food"],
      notes: "Appreciates sophisticated French cuisine and cozy café atmospheres.",
      color: "#06b6d4",
      radius: 26
    },
    {
      id: "frank",
      name: "Frank",
      interests: ["Steak", "Whiskey", "Business", "Networking"],
      likedRestaurants: ["Prime Steakhouse", "Whiskey Bar", "Business Club", "Executive Dining"],
      dislikedRestaurants: ["Casual Diner", "Food Truck"],
      notes: "Prefers upscale steakhouses and business-appropriate dining venues.",
      color: "#84cc16",
      radius: 21
    },
    {
      id: "grace",
      name: "Grace",
      interests: ["Seafood", "Ocean", "Sustainability", "Health food"],
      likedRestaurants: ["Ocean's Bounty", "Sustainable Seafood", "Healthy Harbor", "Coastal Kitchen"],
      dislikedRestaurants: ["Meat Factory", "Greasy Diner"],
      notes: "Passionate about fresh seafood and environmentally conscious dining.",
      color: "#14b8a6",
      radius: 25
    },
    {
      id: "henry",
      name: "Henry",
      interests: ["Burgers", "Comics", "Gaming", "Pop culture"],
      likedRestaurants: ["Burger Joint", "Comic Café", "Gamer's Grill", "Pop Culture Diner"],
      dislikedRestaurants: ["Fine Dining", "Quiet Restaurant"],
      notes: "Enjoys casual dining with fun themes and comfort food.",
      color: "#f97316",
      radius: 20
    }
  ];

  const links = [
    { source: "alice", target: "bob" },
    { source: "alice", target: "carol" },
    { source: "alice", target: "emma" },
    { source: "bob", target: "david" },
    { source: "bob", target: "frank" },
    { source: "carol", target: "david" },
    { source: "carol", target: "grace" },
    { source: "david", target: "emma" },
    { source: "david", target: "henry" },
    { source: "emma", target: "grace" },
    { source: "frank", target: "grace" },
    { source: "frank", target: "henry" },
    { source: "grace", target: "henry" }
  ];

  return { nodes, links };
} 