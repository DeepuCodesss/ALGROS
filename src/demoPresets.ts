import restaurantPhoto from "./demo-assets/restaurant.jpg";
import cafePhoto from "./demo-assets/cafe.jpg";
import barPhoto from "./demo-assets/bar.jpg";
import hotelPhoto from "./demo-assets/hotel.jpg";
import rentalPhoto from "./demo-assets/rental.jpg";
import charterPhoto from "./demo-assets/charter.jpg";
import beachPhoto from "./demo-assets/beach.jpg";
import { cafe } from "./demoConfig";

export const demoTypes = ["restaurant", "cafe", "bar", "hotel", "rental", "charter", "beach"] as const;
export type DemoType = (typeof demoTypes)[number];
export type ButtonStyle = "glass" | "dark" | "solid" | "outline" | "brand";
export type ButtonRadius = "square" | "slight" | "rounded" | "pill";
export type GuestAction = { id: string; label: string; icon: string };
export type MenuItem = { name: string; description: string; price: number; category: string };
export type DemoPreset = {
  type: DemoType;
  label: string;
  name: string;
  category: string;
  accent: string;
  image: string;
  focalPoint: string;
  mark: "bowl" | "cup" | "monogram" | "arch" | "window" | "sail" | "palm";
  description: string;
  hint: string;
  guestCopy: string;
  reviewProvider: "Google" | "Airbnb";
  defaultStyle: ButtonStyle;
  defaultRadius: ButtonRadius;
  actions: GuestAction[];
  more: GuestAction[];
  menu: MenuItem[];
};

const cafeMenu: MenuItem[] = cafe.products.map(([category, name, description, price]) => ({ name, description, price, category }));
const restaurantMenu: MenuItem[] = [
  { name: "Crisp Papad & Chutneys", description: "Roasted papad with mint, tamarind and tomato chutneys", price: 90, category: "To begin" },
  { name: "Tandoori Paneer Tikka", description: "Charred paneer, peppers and house mint chutney", price: 280, category: "To begin" },
  { name: "Mitti Kitchen Thali", description: "Seasonal sabzi, dal, rice, two rotis and a little sweet", price: 420, category: "From the kitchen" },
  { name: "Slow Cooked Dal Tadka", description: "Black lentils finished with cumin, garlic and ghee", price: 260, category: "From the kitchen" },
  { name: "Paneer Lababdar", description: "Paneer in a tomato and cashew gravy with fresh herbs", price: 340, category: "From the kitchen" },
  { name: "Clay Pot Chicken Curry", description: "Gently spiced chicken curry with ginger and coriander", price: 390, category: "From the kitchen" },
  { name: "Jeera Rice", description: "Steamed basmati with toasted cumin", price: 150, category: "On the side" },
  { name: "Tandoori Roti", description: "Whole wheat roti from the clay oven", price: 45, category: "On the side" },
  { name: "Gulab Jamun", description: "Warm milk dumplings with cardamom syrup", price: 120, category: "Something sweet" },
  { name: "Masala Chai", description: "Black tea simmered with ginger and warming spices", price: 80, category: "Something to drink" },
];
const drinkMenu: MenuItem[] = [
  { name: "Velvet Negroni", description: "Gin, bitter orange, sweet vermouth", price: 540, category: "Signatures" },
  { name: "Smoked Old Fashioned", description: "Bourbon, jaggery, orange, oak smoke", price: 620, category: "Signatures" },
  { name: "Ruby Hour", description: "Vodka, hibiscus, lime, a little fizz", price: 480, category: "Signatures" },
  { name: "Espresso Martini", description: "Vodka, fresh espresso, coffee liqueur", price: 560, category: "Classics" },
  { name: "Paloma", description: "Blanco tequila, pink grapefruit, soda", price: 520, category: "Classics" },
  { name: "Zero Proof Spritz", description: "Blood orange, rosemary, sparkling water", price: 340, category: "Zero proof" },
  { name: "Chilli Pineapple Cooler", description: "Pineapple, lime, a gentle chilli edge", price: 320, category: "Zero proof" },
  { name: "Truffle Parmesan Fries", description: "Shoestring fries, parmesan, herbs", price: 360, category: "Small plates" },
];
const sharedMore: GuestAction[] = [
  { id: "hours", label: "Hours & location", icon: "clock" },
  { id: "share", label: "Share this page", icon: "share" },
  { id: "faq", label: "Frequently asked questions", icon: "help" },
];
const restaurantMore = [
  { id: "private-dining", label: "Private dining", icon: "calendar" },
  { id: "gallery", label: "A look around", icon: "image" },
  { id: "directions", label: "Find us", icon: "pin" },
  ...sharedMore,
];

export const demoPresets: Record<DemoType, DemoPreset> = {
  restaurant: {
    type: "restaurant", label: "Restaurant", name: "Mitti Kitchen", category: "INDIAN KITCHEN · MATHURA", accent: "#b8754b", image: restaurantPhoto, focalPoint: "51% 48%", mark: "bowl",
    description: "Put a tap point on each table. Guests can open the menu before they order and leave a review after dinner.",
    hint: "Try the menu, open a dish and add it to the sample order.", guestCopy: "A good meal has a way of bringing everyone together.", defaultStyle: "glass", defaultRadius: "pill",
    reviewProvider: "Google",
    actions: [{ id: "menu", label: "View menu", icon: "menu" }, { id: "review", label: "Review on Google", icon: "google" }, { id: "instagram", label: "Instagram", icon: "instagram" }, { id: "feedback", label: "Private feedback", icon: "message" }],
    more: restaurantMore, menu: restaurantMenu,
  },
  cafe: {
    type: "cafe", label: "Café", name: "Brew & Bloom", category: "CAFÉ · MATHURA", accent: "#b68d58", image: cafePhoto, focalPoint: "50% 45%", mark: "cup",
    description: "A small loyalty card, a changing menu and your café details, ready to share with one tap.",
    hint: "Tap My rewards and add a sample stamp to Brew & Bloom’s card.", guestCopy: "Come in for a coffee. Stay until you’re ready to go.", defaultStyle: "glass", defaultRadius: "rounded",
    reviewProvider: "Google",
    actions: [{ id: "menu", label: "Explore menu", icon: "menu" }, { id: "rewards", label: "My rewards", icon: "gift" }, { id: "review", label: "Review on Google", icon: "google" }, { id: "feedback", label: "Private feedback", icon: "message" }],
    more: [{ id: "instagram", label: "Instagram", icon: "instagram" }, { id: "offers", label: "Offers & little extras", icon: "tag" }, { id: "reserve", label: "Reserve a table", icon: "calendar" }, { id: "birthday", label: "Birthday enquiries", icon: "gift" }, { id: "gallery", label: "Photo gallery", icon: "image" }, { id: "wifi", label: "Guest Wi-Fi", icon: "wifi" }, { id: "parking", label: "Parking & facilities", icon: "pin" }, { id: "assistant", label: "Ask Brew Assistant", icon: "help" }, { id: "contact", label: "Contact details", icon: "message" }, ...sharedMore], menu: cafeMenu,
  },
  bar: {
    type: "bar", label: "Bar", name: "The Velvet Hour", category: "COCKTAIL BAR · MATHURA", accent: "#9d4552", image: barPhoto, focalPoint: "50% 48%", mark: "monogram",
    description: "A night out has its own rhythm. Give guests the drinks list, tonight’s plans and a way to reach you.",
    hint: "Open Drinks menu, browse a signature and try the sample basket.", guestCopy: "The first round is only the beginning.", defaultStyle: "brand", defaultRadius: "pill",
    reviewProvider: "Google",
    actions: [{ id: "menu", label: "Drinks menu", icon: "menu" }, { id: "events", label: "What’s on", icon: "calendar" }, { id: "review", label: "Review on Google", icon: "google" }, { id: "feedback", label: "Private feedback", icon: "message" }],
    more: [{ id: "reserve", label: "Book a table", icon: "calendar" }, { id: "instagram", label: "Instagram", icon: "instagram" }, { id: "gallery", label: "Inside the bar", icon: "image" }, ...sharedMore], menu: drinkMenu,
  },
  hotel: {
    type: "hotel", label: "Hotel", name: "Neem House", category: "BOUTIQUE STAY · JAIPUR", accent: "#47785d", image: hotelPhoto, focalPoint: "50% 43%", mark: "arch",
    description: "One scan in the room gives guests breakfast timings, Wi-Fi details and a direct line to reception.",
    hint: "Open Guest guide, then try Wi-Fi or a reception request.", guestCopy: "Make yourself at home. We’re right here if you need us.", defaultStyle: "dark", defaultRadius: "slight",
    reviewProvider: "Google",
    actions: [{ id: "guide", label: "Guest guide", icon: "book" }, { id: "reception", label: "Contact reception", icon: "message" }, { id: "review", label: "Review on Google", icon: "google" }, { id: "feedback", label: "Private feedback", icon: "message" }],
    more: [{ id: "wifi", label: "Wi-Fi details", icon: "wifi" }, { id: "dining", label: "Dining & breakfast", icon: "menu" }, { id: "gallery", label: "Look around Neem House", icon: "image" }, { id: "directions", label: "Getting here", icon: "pin" }, ...sharedMore], menu: [],
  },
  rental: {
    type: "rental", label: "Holiday rental", name: "Casa Gulmohar", category: "PRIVATE VILLA · GOA", accent: "#c46d52", image: rentalPhoto, focalPoint: "51% 46%", mark: "window",
    description: "Make arrival easy. Keep check-in, house notes and Wi-Fi in one simple guest page.",
    hint: "Open the arrival guide and copy the sample Wi-Fi password.", guestCopy: "Drop your bags. The rest can wait until morning.", defaultStyle: "solid", defaultRadius: "rounded",
    reviewProvider: "Airbnb",
    actions: [{ id: "guide", label: "Check-in guide", icon: "book" }, { id: "wifi", label: "Wi-Fi", icon: "wifi" }, { id: "review", label: "Review on Airbnb", icon: "star" }, { id: "feedback", label: "Private feedback", icon: "message" }],
    more: [{ id: "house", label: "Around the house", icon: "home" }, { id: "gallery", label: "Photo gallery", icon: "image" }, { id: "directions", label: "Getting here", icon: "pin" }, ...sharedMore], menu: [],
  },
  charter: {
    type: "charter", label: "Yacht charter", name: "Bluewake", category: "PRIVATE SAILING · GOA", accent: "#6491a2", image: charterPhoto, focalPoint: "50% 46%", mark: "sail",
    description: "Before the lines come off, guests can see the plan, timings and how to reach the crew.",
    hint: "Open Trip details and take a look at the sample departure plan.", guestCopy: "Sea air, open water, and nowhere else to be.", defaultStyle: "outline", defaultRadius: "square",
    reviewProvider: "Google",
    actions: [{ id: "trip", label: "Trip details", icon: "book" }, { id: "crew-contact", label: "Contact crew", icon: "message" }, { id: "review", label: "Review on Google", icon: "google" }, { id: "feedback", label: "Private feedback", icon: "message" }],
    more: [{ id: "itinerary", label: "Departure itinerary", icon: "calendar" }, { id: "gallery", label: "On the water", icon: "image" }, { id: "crew", label: "Meet the crew", icon: "pin" }, ...sharedMore], menu: [],
  },
  beach: {
    type: "beach", label: "Beach club", name: "Palm & Tide", category: "BEACH CLUB · GOA", accent: "#d47c68", image: beachPhoto, focalPoint: "52% 52%", mark: "palm",
    description: "Put day passes, cabana enquiries and the day’s details where guests can find them.",
    hint: "Open Day passes, then send a sample cabana enquiry.", guestCopy: "Bare feet, something cold, and a whole afternoon.", defaultStyle: "solid", defaultRadius: "pill",
    reviewProvider: "Google",
    actions: [{ id: "passes", label: "Day passes", icon: "ticket" }, { id: "cabana", label: "Reserve a cabana", icon: "calendar" }, { id: "instagram", label: "Instagram", icon: "instagram" }, { id: "feedback", label: "Private feedback", icon: "message" }],
    more: [{ id: "review", label: "Review on Google", icon: "google" }, { id: "events", label: "What’s on", icon: "calendar" }, { id: "gallery", label: "Photo gallery", icon: "image" }, ...sharedMore], menu: [],
  },
};
