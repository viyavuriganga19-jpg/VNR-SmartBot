import { Vegetable, DEFAULT_VEGETABLES } from "@/types/vegetable";

const STORAGE_KEY = "vegetables_list";

export const getVegetables = (): Vegetable[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return DEFAULT_VEGETABLES;
    }
  }
  return DEFAULT_VEGETABLES;
};

export const saveVegetables = (vegetables: Vegetable[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vegetables));
};

export const addVegetable = (name: string, price: number): Vegetable => {
  const vegetables = getVegetables();
  const newId = Date.now().toString();
  const newVeggie: Vegetable = { id: newId, name, price };
  vegetables.push(newVeggie);
  saveVegetables(vegetables);
  return newVeggie;
};

export const updateVegetablePrice = (id: string, price: number) => {
  const vegetables = getVegetables();
  const updated = vegetables.map((v) =>
    v.id === id ? { ...v, price } : v
  );
  saveVegetables(updated);
};
