export interface StateCityData {
  state: string;
  cities: string[];
}

export const INDIAN_STATES_AND_CITIES: StateCityData[] = [
  {
    state: "Maharashtra",
    cities: ["Mumbai", "Pune", "Nagpur", "Thane", "Navi Mumbai", "Nashik"],
  },
  {
    state: "Karnataka",
    cities: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"],
  },
  {
    state: "Delhi NCR",
    cities: ["New Delhi", "Gurugram", "Noida", "Ghaziabad", "Faridabad"],
  },
  {
    state: "Tamil Nadu",
    cities: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli"],
  },
  { state: "Telangana", cities: ["Hyderabad", "Warangal", "Nizamabad"] },
  { state: "Gujarat", cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"] },
  { state: "West Bengal", cities: ["Kolkata", "Howrah", "Siliguri"] },
  { state: "Rajasthan", cities: ["Jaipur", "Udaipur", "Jodhpur"] },
];
