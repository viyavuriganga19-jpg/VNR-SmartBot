import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Printer, Edit, Trash2, Save, X } from "lucide-react";
import { CartItem } from "@/types/vegetable";
import { toast } from "sonner";

export default function BillView() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuantity, setEditQuantity] = useState<number>(0);

  useEffect(() => {
    const savedBill = localStorage.getItem("currentBill");
    if (savedBill) {
      setCart(JSON.parse(savedBill));
    }
  }, []);

  const startEdit = (item: CartItem) => {
    setEditingId(item.id);
    setEditQuantity(item.quantity);
  };

  const saveEdit = (itemId: string) => {
    if (editQuantity <= 0) {
      toast.error("పరిమాణం 0 కంటే ఎక్కువ ఉండాలి");
      return;
    }

    const updatedCart = cart.map((item) =>
      item.id === itemId
        ? { ...item, quantity: editQuantity, total: editQuantity * item.price }
        : item
    );
    setCart(updatedCart);
    localStorage.setItem("currentBill", JSON.stringify(updatedCart));
    setEditingId(null);
    toast.success("నవీకరించబడింది");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditQuantity(0);
  };

  const removeItem = (itemId: string) => {
    const updatedCart = cart.filter((item) => item.id !== itemId);
    setCart(updatedCart);
    localStorage.setItem("currentBill", JSON.stringify(updatedCart));
    toast.success("ఐటెమ్ తొలగించబడింది");
  };

  const printBill = () => {
    window.print();
    toast.success("బిల్లు ప్రింట్ చేయబడింది");
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);
  const date = new Date().toLocaleDateString("te-IN");

  if (cart.length === 0) {
    return (
      <Layout>
        <Card className="max-w-2xl mx-auto p-12 text-center">
          <h2 className="text-2xl font-bold mb-4">బిల్లు లేదు</h2>
          <p className="text-muted-foreground mb-6">
            దయచేసి మొదట ఐటెమ్‌లను జోడించండి
          </p>
          <Button onClick={() => (window.location.href = "/")}>
            బిల్లింగ్‌కు వెళ్లండి
          </Button>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <Card className="p-8 shadow-2xl print:shadow-none">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
              విఎన్‌ఆర్ స్మార్ట్ వెజీస్
            </h1>
            <p className="text-sm text-muted-foreground">
              ఫోన్: 8008609714
            </p>
            <p className="text-sm text-muted-foreground">
              చిరునామా: నూజివాడు, ఏలూరు జిల్లా
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              తేదీ: {date}
            </p>
          </div>

          <Separator className="my-6" />

          {/* Bill Items */}
          <div className="space-y-1">
            <div className="grid grid-cols-12 gap-2 font-bold text-sm text-muted-foreground mb-3 pb-2 border-b">
              <div className="col-span-4">కూరగాయ</div>
              <div className="col-span-2 text-center">పరిమాణం</div>
              <div className="col-span-2 text-right">ధర</div>
              <div className="col-span-2 text-right">మొత్తం</div>
              <div className="col-span-2 text-right print:hidden">చర్యలు</div>
            </div>

            {cart.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-2 items-center py-3 border-b hover:bg-muted/30 transition-colors"
              >
                <div className="col-span-4 font-semibold">{item.name}</div>

                {editingId === item.id ? (
                  <>
                    <div className="col-span-2">
                      <Input
                        type="number"
                        step="0.25"
                        min="0.25"
                        value={editQuantity}
                        onChange={(e) =>
                          setEditQuantity(parseFloat(e.target.value) || 0)
                        }
                        className="h-8 text-center"
                      />
                    </div>
                    <div className="col-span-2 text-right text-sm">
                      ₹{item.price}
                    </div>
                    <div className="col-span-2 text-right font-bold">
                      ₹{(editQuantity * item.price).toFixed(2)}
                    </div>
                    <div className="col-span-2 flex gap-1 justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => saveEdit(item.id)}
                      >
                        <Save className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={cancelEdit}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="col-span-2 text-center">
                      {item.quantity} కిలో
                    </div>
                    <div className="col-span-2 text-right text-sm text-muted-foreground">
                      ₹{item.price}
                    </div>
                    <div className="col-span-2 text-right font-bold text-primary">
                      ₹{item.total.toFixed(2)}
                    </div>
                    <div className="col-span-2 flex gap-1 justify-end print:hidden">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => startEdit(item)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          <Separator className="my-6" />

          {/* Total */}
          <div className="flex justify-between items-center mb-8">
            <span className="text-2xl font-bold">మొత్తం బిల్లు:</span>
            <span className="text-3xl font-bold text-primary">
              ₹{totalAmount.toFixed(2)}
            </span>
          </div>

          {/* Footer */}
          <div className="text-center">
            <p className="text-lg font-semibold text-muted-foreground">
              ధన్యవాదాలు! మళ్లీ రండి 😊
            </p>
          </div>

          {/* Print Button */}
          <div className="mt-8 print:hidden">
            <Button
              onClick={printBill}
              size="lg"
              className="w-full bg-gradient-to-r from-primary to-success"
            >
              <Printer className="mr-2 h-5 w-5" />
              బిల్లు ప్రింట్ చేయండి
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
