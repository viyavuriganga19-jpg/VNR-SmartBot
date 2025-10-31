export interface Vegetable {
  id: string;
  name: string;
  price: number;
}

export interface CartItem extends Vegetable {
  quantity: number;
  total: number;
}

export const QUANTITIES = [
  { label: "5 కిలోలు", value: 5 },
  { label: "4 కిలోలు", value: 4 },
  { label: "3 కిలోలు", value: 3 },
  { label: "2 కిలోలు", value: 2 },
  { label: "1 కిలో", value: 1 },
  { label: "½ కిలో", value: 0.5 },
  { label: "¼ కిలో", value: 0.25 },
];

export const DEFAULT_VEGETABLES: Vegetable[] = [
  { id: "1", name: "బెండకాయ", price: 55 },
  { id: "2", name: "వంకాయ", price: 45 },
  { id: "3", name: "దొండ", price: 60 },
  { id: "4", name: "దోసకాయ", price: 25 },
  { id: "5", name: "టమాట", price: 30 },
  { id: "6", name: "మిర్చి", price: 80 },
  { id: "7", name: "బంగాళదుంప", price: 35 },
  { id: "8", name: "క్యాబేజీ", price: 30 },
  { id: "9", name: "ఉల్లిపాయ", price: 40 },
  { id: "10", name: "సొరకాయ", price: 25 },
  { id: "11", name: "బీరకాయ", price: 40 },
  { id: "12", name: "క్యారెట్", price: 60 },
  { id: "13", name: "బీన్స్", price: 50 },
  { id: "14", name: "కాప్సికం", price: 70 },
  { id: "15", name: "బీట్‌రూట్", price: 50 },
  { id: "16", name: "చామదుంప", price: 40 },
  { id: "17", name: "చిలకడదుంప", price: 45 },
  { id: "18", name: "గొరుచిక్కుడు", price: 55 },
];
