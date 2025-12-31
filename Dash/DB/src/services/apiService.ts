
// This is a mock API service that simulates communication with a Python backend
// In a real application, you would replace these mock functions with actual API calls

// Simulated data that would come from a Python backend
const mockApiData = [
  { id: 1, name: "Product A", price: 19.99, category: "Electronics" },
  { id: 2, name: "Product B", price: 29.99, category: "Clothing" },
  { id: 3, name: "Product C", price: 9.99, category: "Books" },
  { id: 4, name: "Product D", price: 49.99, category: "Electronics" },
  { id: 5, name: "Product E", price: 39.99, category: "Home" },
];

// Simulate API request delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// GET request simulation
export const fetchProducts = async () => {
  // Simulate network delay
  await delay(800);
  
  // Simulate successful response
  return {
    status: 200,
    data: mockApiData,
  };
};

// POST request simulation
export const createProduct = async (product: { name: string; price: number; category: string }) => {
  // Simulate network delay
  await delay(1000);
  
  // Create a new product with an ID
  const newProduct = {
    id: mockApiData.length + 1,
    ...product,
  };
  
  // In a real app, this would be sent to the backend
  console.log("Product created:", newProduct);
  
  // Simulate successful response
  return {
    status: 201,
    data: newProduct,
  };
};

// This is how you would implement a real API call to a Python backend:
/*
export const fetchProductsFromRealAPI = async () => {
  try {
    const response = await fetch('https://your-python-api.com/products');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return {
      status: response.status,
      data,
    };
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
};
*/
