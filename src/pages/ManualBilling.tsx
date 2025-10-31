import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ShoppingCart, Plus, Minus, Trash2, PlusCircle } from "lucide-react";
import { QUANTITIES, CartItem } from "@/types/vegetable";
import { getVegetables, addVegetable } from "@/utils/vegetableStorage";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function ManualBilling() {
  const navigate = useNavigate();
  const [vegetables, setVegetables] = useState(getVegetables());
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedVeggie, setSelectedVeggie] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newVeggie, setNewVeggie] = useState({ name: "", price: "" });

  useEffect(() => {
    setVegetables(getVegetables());
  }, []);

  const addToCart = (veggieId: string, quantity: number) => {
    const vegetable = vegetables.find((v) => v.id === veggieId);
    if (!vegetable) return;

    const existingItem = cart.find((item) => item.id === veggieId);
    
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === veggieId
            ? {
                ...item,
                quantity: item.quantity + quantity,
                total: (item.quantity + quantity) * item.price,
              }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          ...vegetable,
          quantity,
          total: quantity * vegetable.price,
        },
      ]);
    }

    setSelectedVeggie(null);
    toast.success(`${vegetable.name} కార్ట్‌కు జోడించబడింది`);
  };

  const updateQuantity = (veggieId: string, delta: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.id === veggieId) {
            const newQuantity = Math.max(0, item.quantity + delta);
            return {
              ...item,
              quantity: newQuantity,
              total: newQuantity * item.price,
            };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const updatePrice = (veggieId: string, delta: number) => {
    setCart(
      cart.map((item) => {
        if (item.id === veggieId) {
          const newTotal = Math.max(0, item.total + delta);
          return {
            ...item,
            total: newTotal,
          };
        }
        return item;
      })
    );
  };

  const handleAddNewVegetable = () => {
    if (!newVeggie.name || !newVeggie.price) {
      toast.error("దయచేసి అన్ని ఫీల్డ్‌లను పూరించండి");
      return;
    }

    const price = parseFloat(newVeggie.price);
    if (price <= 0) {
      toast.error("ధర 0 కంటే ఎక్కువ ఉండాలి");
      return;
    }

    const added = addVegetable(newVeggie.name, price);
    setVegetables(getVegetables());
    setNewVeggie({ name: "", price: "" });
    setShowAddDialog(false);
    toast.success(`${added.name} జోడించబడింది`);
  };

  const removeFromCart = (veggieId: string) => {
    setCart(cart.filter((item) => item.id !== veggieId));
    toast.success("ఐటెమ్ తొలగించబడింది");
  };

  const clearCart = () => {
    setCart([]);
    toast.success("కార్ట్ క్లియర్ చేయబడింది");
  };

  const proceedToBill = () => {
    if (cart.length === 0) {
      toast.error("దయచేసి ఐటెమ్‌లను జోడించండి");
      return;
    }
    localStorage.setItem("currentBill", JSON.stringify(cart));
    navigate("/bill");
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Layout cartCount={cart.length}>
      <div className="max-w-7xl mx-auto">
        {/* Add New Vegetable Button */}
        <div className="mb-4">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-accent to-secondary">
                <PlusCircle className="mr-2 h-5 w-5" />
                కొత్త కూరగాయ జోడించండి
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>కొత్త కూరగాయ జోడించండి</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>కూరగాయ పేరు (తెలుగు లేదా English)</Label>
                  <Input
                    value={newVeggie.name}
                    onChange={(e) =>
                      setNewVeggie({ ...newVeggie, name: e.target.value })
                    }
                    placeholder="ఉదా: Tomato లేదా టమాట"
                  />
                </div>
                <div>
                  <Label>ధర (₹/కిలో)</Label>
                  <Input
                    type="number"
                    value={newVeggie.price}
                    onChange={(e) =>
                      setNewVeggie({ ...newVeggie, price: e.target.value })
                    }
                    placeholder="ఉదా: 30"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleAddNewVegetable} className="flex-1">
                    జోడించు
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddDialog(false);
                      setNewVeggie({ name: "", price: "" });
                    }}
                  >
                    రద్దు
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        {/* Cart Summary - Sticky */}
        {cart.length > 0 && (
          <Card className="sticky top-20 z-40 mb-6 bg-gradient-to-r from-primary to-success text-white shadow-lg">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="h-6 w-6" />
                  <div>
                    <p className="text-sm opacity-90">మొత్తం ఐటెమ్‌లు</p>
                    <p className="text-2xl font-bold">{totalItems} కిలోలు</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-90">మొత్తం మొత్తం</p>
                  <p className="text-3xl font-bold">₹{totalAmount}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button
                  onClick={proceedToBill}
                  className="flex-1 bg-white text-primary hover:bg-white/90 font-bold"
                  size="lg"
                >
                  బిల్లు చూడండి
                </Button>
                <Button
                  onClick={clearCart}
                  variant="outline"
                  className="bg-white/20 border-white text-white hover:bg-white/30"
                  size="lg"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Vegetables Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vegetables.map((veggie) => {
            const inCart = cart.find((item) => item.id === veggie.id);
            const isSelected = selectedVeggie === veggie.id;

            return (
              <Card
                key={veggie.id}
                className={`veggie-card ${inCart ? "veggie-card-selected" : ""} ${
                  isSelected ? "ring-2 ring-primary" : ""
                }`}
                onClick={() =>
                  setSelectedVeggie(isSelected ? null : veggie.id)
                }
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-foreground">
                      {veggie.name}
                    </h3>
                    <p className="text-2xl font-bold text-primary">
                      ₹{veggie.price}
                      <span className="text-sm text-muted-foreground">
                        /కిలో
                      </span>
                    </p>
                  </div>
                  {inCart && (
                    <Badge className="bg-success">
                      {inCart.quantity} కిలో
                    </Badge>
                  )}
                </div>

                {/* Quantity Selection */}
                {isSelected && (
                  <div className="space-y-3 mt-4 pt-4 border-t">
                    <p className="text-sm font-semibold text-center text-muted-foreground">
                      పరిమాణం ఎంచుకోండి
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {QUANTITIES.map((q) => (
                        <button
                          key={q.value}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(veggie.id, q.value);
                          }}
                          className="quantity-button text-sm"
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cart Controls */}
                {inCart && !isSelected && (
                  <div className="space-y-2 mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{inCart.quantity} కిలో × ₹{inCart.price}</span>
                      <span className="font-bold text-lg text-primary">
                        ₹{inCart.total.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          updatePrice(veggie.id, -1);
                        }}
                        className="flex-1"
                      >
                        <Minus className="h-4 w-4 mr-1" />
                        ₹1
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          updatePrice(veggie.id, 1);
                        }}
                        className="flex-1"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        ₹1
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromCart(veggie.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Empty State */}
        {cart.length === 0 && (
          <Card className="mt-8 p-12 text-center">
            <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">కార్ట్ ఖాళీగా ఉంది</h3>
            <p className="text-muted-foreground">
              కూరగాయలను ఎంచుకోండి మరియు పరిమాణం జోడించండి
            </p>
          </Card>
        )}
      </div>
    </Layout>
  );
}
