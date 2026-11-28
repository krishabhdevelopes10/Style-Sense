const products = [
  {
    id: "linen-shirt",
    name: "Relaxed linen shirt",
    brand: "Common Thread",
    category: "Clothing",
    price: 1899,
    oldPrice: 2499,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85",
    description: "An easy, airy layer in breathable linen. Wear it open over a tee or buttoned up for a polished everyday look.",
    sizes: ["XS", "S", "M", "L", "XL"],
    tags: ["minimal", "summer", "casual", "classic"],
    popularity: 96
  },
  {
    id: "everyday-sneakers",
    name: "Everyday leather sneakers",
    brand: "North Studio",
    category: "Shoes",
    price: 3299,
    oldPrice: 3999,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    description: "A clean, versatile low-top with a cushioned sole, made for long days and even longer weekends.",
    sizes: ["6", "7", "8", "9", "10", "11"],
    tags: ["minimal", "casual", "sporty", "classic"],
    popularity: 89
  },
  {
    id: "cotton-midi-dress",
    name: "Cotton poplin midi dress",
    brand: "Sunday Edit",
    category: "Clothing",
    price: 2799,
    oldPrice: 3499,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85",
    description: "A breezy, easy-to-style midi dress with a flattering waist and pockets for the little things.",
    sizes: ["XS", "S", "M", "L", "XL"],
    tags: ["bohemian", "summer", "occasion", "casual"],
    popularity: 94
  },
  {
    id: "structured-tote",
    name: "The weekday tote",
    brand: "Atelier Lane",
    category: "Accessories",
    price: 2199,
    oldPrice: 2799,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85",
    description: "A roomy, structured carryall that keeps your daily essentials close and your look pulled together.",
    sizes: ["One size"],
    tags: ["minimal", "workwear", "classic"],
    popularity: 86
  },
  {
    id: "wide-leg-trousers",
    name: "Tailored wide-leg trousers",
    brand: "Common Thread",
    category: "Clothing",
    price: 2599,
    oldPrice: 3199,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85",
    description: "A fluid, high-rise trouser with a relaxed leg. A thoughtful staple for workdays and everything after.",
    sizes: ["XS", "S", "M", "L", "XL"],
    tags: ["minimal", "workwear", "classic"],
    popularity: 91
  },
  {
    id: "denim-jacket",
    name: "The lived-in denim jacket",
    brand: "North Studio",
    category: "Clothing",
    price: 3599,
    oldPrice: 4299,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=85",
    description: "A soft, easy-fitting denim layer that only gets better with time. Made for repeat wears.",
    sizes: ["S", "M", "L", "XL"],
    tags: ["streetwear", "casual", "classic"],
    popularity: 88
  },
  {
    id: "gold-hoops",
    name: "Everyday gold hoops",
    brand: "Sunday Edit",
    category: "Accessories",
    price: 999,
    oldPrice: 1299,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85",
    description: "Lightweight, polished hoops designed to feel just right from your morning coffee to your last plan.",
    sizes: ["One size"],
    tags: ["minimal", "occasion", "classic"],
    popularity: 83
  },
  {
    id: "running-jacket",
    name: "Pace light running jacket",
    brand: "North Studio",
    category: "Clothing",
    price: 2899,
    oldPrice: 3599,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85",
    description: "A lightweight, packable layer for early starts, cool evenings, and everywhere in between.",
    sizes: ["S", "M", "L", "XL"],
    tags: ["sporty", "streetwear", "casual"],
    popularity: 80
  }
];

const stylePreferences = [
  "minimal",
  "classic",
  "casual",
  "streetwear",
  "bohemian",
  "workwear",
  "sporty",
  "summer",
  "occasion"
];

module.exports = { products, stylePreferences };
