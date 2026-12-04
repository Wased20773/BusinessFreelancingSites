// Made-up data for the homepage's dashboard preview (MenuMiniInterface).
// Prices are already formatted the way ItemsList shows them, so the preview
// doesn't need any of the real price logic.

export type DemoItem = {
  name: string;
  price: string;
  order: number;
};

export type DemoCategory = {
  name: string;
  order: number;
  description: string;
  isVisible: boolean;
  items: DemoItem[];
  subcategories: DemoCategory[];
};

export const demoBusinessName = "John's Coffee Shop";

export const demoCategory: DemoCategory = {
  name: "Hot Drinks",
  order: 1,
  description: "Espresso drinks made with locally roasted beans.",
  isVisible: true,
  items: [
    { name: "Latte", price: "$4.50 - $5.75", order: 1 },
    { name: "Cappuccino", price: "$4.25", order: 2 },
    { name: "Americano", price: "$3.50", order: 3 },
    { name: "Mocha", price: "$4.75 - $6.00", order: 4 },
    { name: "Flat White", price: "$4.25", order: 5 },
    { name: "Caramel Macchiato", price: "$4.95 - $6.25", order: 6 },
    { name: "Espresso", price: "$2.75 - $3.50", order: 7 },
    { name: "Chai Latte", price: "$4.50 - $5.75", order: 8 },
    { name: "Hot Chocolate", price: "$3.75", order: 9 },
    { name: "Drip Coffee", price: "$2.50 - $3.25", order: 10 },
  ],
  // Left empty on purpose: the preview shows the "no subcategories" state.
  subcategories: [],
};
