export const categoryItems = [
  {
    category: 'Appetizer', 
    imgSrc: 'https://images.unsplash.com/photo-1613135373494-d1f6a77d159b?q=80&w=2672&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    subcategories: [
      {
        name: 'Snacks', 
        count: 4, // Count for the subcategory
        items: [
          { id: 1, name: 'Spring Rolls', imgSrc: 'https://images.unsplash.com/photo-1613135373494-d1f6a77d159b?q=80&w=2672&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 2, name: 'Garlic Bread', imgSrc: 'https://images.unsplash.com/photo-1558679582-7fe9071024c9?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 26, name: 'Chicken Corn', imgSrc: 'https://images.unsplash.com/photo-1588923930957-81c81fd6262b?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 27, name: 'Bruschetta', imgSrc: 'https://images.unsplash.com/photo-1720636615079-1841bcaaec84?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      },
      {
        name: 'Soups',
        imgSrc: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=2671&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        count: 3, // Count for the subcategory
        items: [
          { id: 3, name: 'Tomato Soup', imgSrc: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=2671&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 4, name: 'Mushroom Soup', imgSrc: 'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?q=80&w=2000&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 25, name: 'Chicken Soup', imgSrc: 'https://images.unsplash.com/photo-1621174438159-6a9a82405498?q=80&w=2729&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      }
    ]
  },
  {
    category: 'Main Dish', 
    imgSrc: 'https://images.unsplash.com/photo-1508737027454-e6454ef45afd?q=80&w=2572&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    subcategories: [
      {
        name: 'Burgers',
        count: 4, // Count for the subcategory
        items: [
          { id: 5, name: 'Cheese Burger', imgSrc: 'https://images.unsplash.com/photo-1508737027454-e6454ef45afd?q=80&w=2572&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 6, name: 'Veggie Burger', imgSrc: 'https://images.unsplash.com/photo-1546441471-c81f0586d0a9?q=80&w=2672&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 23, name: 'Bacon Burger', imgSrc: 'https://images.unsplash.com/photo-1534790566855-4cb788d389ec?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 24, name: 'Chicken Burger', imgSrc: 'https://images.unsplash.com/photo-1603197095324-7ecbc1a05689?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      },
      {
        name: 'Pizzas', 
        count: 6, // Count for the subcategory
        items: [
          { id: 28, name: 'Margherita Pizza', imgSrc: 'https://images.unsplash.com/photo-1600028068383-ea11a7a101f3?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 29, name: 'Pepperoni Pizza', imgSrc: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?q=80&w=2676&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 30, name: 'Quattro Pizza', imgSrc: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 31, name: 'Special Pizza', imgSrc: 'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 32, name: 'Mexicano Pizza', imgSrc: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=2581&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 33, name: 'Mushroom Pizza', imgSrc: 'https://images.unsplash.com/photo-1530632789071-8543f47edb34?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      },
      {
        name: 'Pastas', 
        count: 6, // Count for the subcategory
        items: [
          { id: 34, name: 'Arrabiata Pasta', imgSrc: 'https://images.unsplash.com/photo-1516100882582-96c3a05fe590?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 35, name: 'Alfredo Pasta', imgSrc: 'https://images.unsplash.com/photo-1662197480393-2a82030b7b83?q=80&w=2576&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 36, name: 'Vegan Pasta', imgSrc: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?q=80&w=2594&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 37, name: 'Napoliten Pasta', imgSrc: 'https://images.unsplash.com/photo-1515516969-d4008cc6241a?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 38, name: 'Pesto Pasta', imgSrc: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 39, name: 'Spaghetti', imgSrc: 'https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?q=80&w=2564&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      },
      {
        name: 'Salads', 
        count: 4, // Count for the subcategory
        items: [
          { id: 40, name: "Ceaser's Salad", imgSrc: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 41, name: 'Cheese Salad', imgSrc: 'https://images.unsplash.com/photo-1570197571499-166b36435e9f?q=80&w=1906&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 42, name: 'Chicken Salad', imgSrc: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?q=80&w=2570&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 43, name: 'Special Salad', imgSrc: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=2568&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      }
    ]
  },
  {
    category: 'Dessert', 
    imgSrc: 'https://images.unsplash.com/photo-1582577829927-897c60e62d52?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    subcategories: [
      {
        name: 'Cakes',
        count: 4, // Count for the subcategory
        items: [
          { id: 9, name: 'Chocolate Cake', imgSrc: 'https://images.unsplash.com/photo-1582577829927-897c60e62d52?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 10, name: 'Carrot Cake', imgSrc: 'https://images.unsplash.com/photo-1576618148332-a18871379090?q=80&w=2698&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 17, name: 'Lava Cake', imgSrc: 'https://images.unsplash.com/photo-1617305855058-336d24456869?q=80&w=2680&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 18, name: 'Orange Cake', imgSrc: 'https://images.unsplash.com/photo-1668887461930-44237b5eb558?q=80&w=2638&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      },
      {
        name: 'Ice Cream', 
        count: 2, // Count for the subcategory
        items: [
          { id: 11, name: 'Vanilla Ice Cream', imgSrc: 'https://images.unsplash.com/photo-1662192511709-e75d67367638?q=80&w=2674&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 12, name: 'Strawberry Ice Cream', imgSrc: 'https://images.unsplash.com/photo-1673646960378-e8352cbea00b?q=80&w=2766&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' }
        ]
      },
      {
        name: 'Milk Shakes', 
        count: 3, // Count for the subcategory
        items: [
          { id: 44, name: 'Chocolate Milk Shake', imgSrc: 'https://images.unsplash.com/photo-1620878440854-699c3380231b?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 45, name: 'Banana Milk Shake', imgSrc: 'https://images.unsplash.com/photo-1542444592-0d5997f202eb?q=80&w=2594&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 46, name: 'Cookie Milk Shake', imgSrc: 'https://images.unsplash.com/photo-1528740096961-3798add19cb7?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      }
    ]
  },
  {
    category: 'Drinks',
    imgSrc: 'https://images.unsplash.com/photo-1730390772308-0ae7f139d042?q=80&w=2564&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    subcategories: [
      {
        name: 'Cocktails',
        count: 2, // Count for the subcategory
        items: [
          { id: 13, name: 'Mojito', imgSrc: 'https://images.unsplash.com/photo-1730390772308-0ae7f139d042?q=80&w=2564&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 14, name: 'Pina Colada', imgSrc: 'https://images.unsplash.com/photo-1607446045710-d5a8fd9bc1db?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' }
        ]
      },
      {
        name: 'Beers',
        count: 4, // Count for the subcategory
        items: [
          { id: 48, name: 'Heineken 50CL', imgSrc: 'https://images.unsplash.com/photo-1618885472179-5e474019f2a9?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 49, name: 'Bud 50CL', imgSrc: 'https://images.unsplash.com/photo-1642647237318-3e30ff181a3c?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 50, name: 'Corona 33CL', imgSrc: 'https://images.unsplash.com/photo-1600213903598-25be92abde40?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 51, name: 'Glass 100CL', imgSrc: 'https://images.unsplash.com/photo-1640346060816-8e90d7df91b2?q=80&w=2570&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      },
      {
        name: 'Soft Drinks',
        count: 3, // Count for the subcategory
        items: [
          { id: 15, name: 'Lemonade', imgSrc: 'https://images.unsplash.com/photo-1507281549113-040fcfef650e?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 16, name: 'Cola', imgSrc: 'https://images.unsplash.com/photo-1592232583482-ec6367cfb786?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
          { id: 47, name: 'Fanta', imgSrc: 'https://images.unsplash.com/photo-1632818924360-68d4994cfdb2?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        ]
      }
    ]
  }
];

export const categories = [
  { name: "Snacks", imgSrc: "https://images.unsplash.com/photo-1720636615079-1841bcaaec84?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Soups", imgSrc: "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=2671&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Burgers", imgSrc: "https://images.unsplash.com/photo-1508737027454-e6454ef45afd?q=80&w=2572&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Pizzas", imgSrc: "https://images.unsplash.com/photo-1600028068383-ea11a7a101f3?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Pastas", imgSrc: "https://images.unsplash.com/photo-1516100882582-96c3a05fe590?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Salads", imgSrc: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Cakes", imgSrc: "https://images.unsplash.com/photo-1582577829927-897c60e62d52?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Ice Cream", imgSrc: "https://images.unsplash.com/photo-1662192511709-e75d67367638?q=80&w=2674&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Milk Shakes", imgSrc: "https://images.unsplash.com/photo-1620878440854-699c3380231b?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Cocktails", imgSrc: "https://images.unsplash.com/photo-1730390772308-0ae7f139d042?q=80&w=2564&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Beers", imgSrc: "https://images.unsplash.com/photo-1618885472179-5e474019f2a9?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { name: "Soft Drinks", imgSrc: "https://images.unsplash.com/photo-1507281549113-040fcfef650e?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" }
]


export const menuItems = [
  { id: 1, name: 'Spring Rolls', imgSrc: 'https://images.unsplash.com/photo-1613135373494-d1f6a77d159b?q=80&w=2672&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.99, calories: 150 },
  { id: 2, name: 'Garlic Bread', imgSrc: 'https://images.unsplash.com/photo-1558679582-7fe9071024c9?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 4.49, calories: 180 },
  { id: 26, name: 'Chicken Corn', imgSrc: 'https://images.unsplash.com/photo-1588923930957-81c81fd6262b?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 6.99, calories: 220 },
  { id: 27, name: 'Bruschetta', imgSrc: 'https://images.unsplash.com/photo-1720636615079-1841bcaaec84?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.49, calories: 120 },
  { id: 3, name: 'Tomato Soup', imgSrc: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=2671&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 4.99, calories: 180 },
  { id: 4, name: 'Mushroom Soup', imgSrc: 'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?q=80&w=2000&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.49, calories: 220 },
  { id: 25, name: 'Chicken Soup', imgSrc: 'https://images.unsplash.com/photo-1621174438159-6a9a82405498?q=80&w=2729&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 6.49, calories: 250 },
  { id: 5, name: 'Cheese Burger', imgSrc: 'https://images.unsplash.com/photo-1508737027454-e6454ef45afd?q=80&w=2572&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 8.99, calories: 550 },
  { id: 6, name: 'Veggie Burger', imgSrc: 'https://images.unsplash.com/photo-1546441471-c81f0586d0a9?q=80&w=2672&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 7.49, calories: 450 },
  { id: 23, name: 'Bacon Burger', imgSrc: 'https://images.unsplash.com/photo-1534790566855-4cb788d389ec?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 9.99, calories: 650 },
  { id: 24, name: 'Chicken Burger', imgSrc: 'https://images.unsplash.com/photo-1603197095324-7ecbc1a05689?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 8.49, calories: 580 },
  { id: 28, name: 'Margherita Pizza', imgSrc: 'https://images.unsplash.com/photo-1600028068383-ea11a7a101f3?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 12.99, calories: 350 },
  { id: 29, name: 'Pepperoni Pizza', imgSrc: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?q=80&w=2676&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 13.99, calories: 400 },
  { id: 30, name: 'Quattro Pizza', imgSrc: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 14.49, calories: 450 },
  { id: 31, name: 'Special Pizza', imgSrc: 'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 15.99, calories: 500 },
  { id: 32, name: 'Mexicano Pizza', imgSrc: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=2581&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 14.49, calories: 470 },
  { id: 33, name: 'Mushroom Pizza', imgSrc: 'https://images.unsplash.com/photo-1530632789071-8543f47edb34?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 13.49, calories: 420 },
  { id: 34, name: 'Arrabiata Pasta', imgSrc: 'https://images.unsplash.com/photo-1516100882582-96c3a05fe590?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 11.49, calories: 320},
  { id: 35, name: 'Alfredo Pasta', imgSrc: 'https://images.unsplash.com/photo-1662197480393-2a82030b7b83?q=80&w=2576&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 12.49, calories: 380},
  { id: 36, name: 'Vegan Pasta', imgSrc: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?q=80&w=2594&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 15.49, calories: 460 },
  { id: 37, name: 'Napoliten Pasta', imgSrc: 'https://images.unsplash.com/photo-1515516969-d4008cc6241a?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 10.49, calories: 490 },
  { id: 38, name: 'Pesto Pasta', imgSrc: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 9.49, calories: 470},
  { id: 39, name: 'Spaghetti', imgSrc: 'https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?q=80&w=2564&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 14.49, calories: 420 },
  { id: 40, name: "Ceaser's Salad", imgSrc: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 7.99, calories: 320 },
  { id: 41, name: 'Cheese Salad', imgSrc: 'https://images.unsplash.com/photo-1570197571499-166b36435e9f?q=80&w=1906&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 6.99, calories: 270 },
  { id: 42, name: 'Chicken Salad', imgSrc: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?q=80&w=2570&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 8.49, calories: 380 },
  { id: 43, name: 'Special Salad', imgSrc: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=2568&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 9.49, calories: 420 },
  { id: 9, name: 'Chocolate Cake', imgSrc: 'https://images.unsplash.com/photo-1582577829927-897c60e62d52?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.99, calories: 350 },
  { id: 10, name: 'Carrot Cake', imgSrc: 'https://images.unsplash.com/photo-1576618148332-a18871379090?q=80&w=2698&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.49, calories: 300 },
  { id: 17, name: 'Lava Cake', imgSrc: 'https://images.unsplash.com/photo-1617305855058-336d24456869?q=80&w=2680&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 6.99, calories: 400 },
  { id: 18, name: 'Orange Cake', imgSrc: 'https://images.unsplash.com/photo-1668887461930-44237b5eb558?q=80&w=2638&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 6.49, calories: 330 },
  { id: 11, name: 'Vanilla Ice Cream', imgSrc: 'https://images.unsplash.com/photo-1662192511709-e75d67367638?q=80&w=2674&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 3.99, calories: 200 },
  { id: 12, name: 'Strawberry Ice Cream', imgSrc: 'https://images.unsplash.com/photo-1673646960378-e8352cbea00b?q=80&w=2766&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 3.99, calories: 210 },
  { id: 44, name: 'Chocolate Milk Shake', imgSrc: 'https://images.unsplash.com/photo-1620878440854-699c3380231b?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.49, calories: 450 },
  { id: 45, name: 'Banana Milk Shake', imgSrc: 'https://images.unsplash.com/photo-1542444592-0d5997f202eb?q=80&w=2594&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.49, calories: 430 },
  { id: 46, name: 'Cookie Milk Shake', imgSrc: 'https://images.unsplash.com/photo-1528740096961-3798add19cb7?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.99, calories: 460 },
  { id: 13, name: 'Mojito', imgSrc: 'https://images.unsplash.com/photo-1730390772308-0ae7f139d042?q=80&w=2564&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 7.49, calories: 180 },
  { id: 14, name: 'Pina Colada', imgSrc: 'https://images.unsplash.com/photo-1607446045710-d5a8fd9bc1db?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 7.99, calories: 220 },
  { id: 48, name: 'Heineken 50CL', imgSrc: 'https://images.unsplash.com/photo-1618885472179-5e474019f2a9?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 4.99, calories: 150 },
  { id: 49, name: 'Bud 50CL', imgSrc: 'https://images.unsplash.com/photo-1642647237318-3e30ff181a3c?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 4.49, calories: 140 },
  { id: 50, name: 'Corona 33CL', imgSrc: 'https://images.unsplash.com/photo-1600213903598-25be92abde40?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 4.79, calories: 160 },
  { id: 51, name: 'Glass 100CL', imgSrc: 'https://images.unsplash.com/photo-1640346060816-8e90d7df91b2?q=80&w=2570&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 5.99, calories: 170 },
  { id: 15, name: 'Lemonade', imgSrc: 'https://images.unsplash.com/photo-1507281549113-040fcfef650e?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 2.99, calories: 120 },
  { id: 16, name: 'Cola', imgSrc: 'https://images.unsplash.com/photo-1592232583482-ec6367cfb786?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 2.49, calories: 150 },
  { id: 47, name: 'Fanta', imgSrc: 'https://images.unsplash.com/photo-1632818924360-68d4994cfdb2?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 2.79, calories: 140 }
];