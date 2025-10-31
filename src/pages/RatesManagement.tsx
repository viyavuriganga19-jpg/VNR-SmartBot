import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit, Save, X, Plus } from "lucide-react";
import { Vegetable } from "@/types/vegetable";
import { getVegetables, addVegetable, updateVegetablePrice } from "@/utils/vegetableStorage";
import { toast } from "sonner";

export default function RatesManagement() {
  const [vegetables, setVegetables] = useState<Vegetable[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [newVeggie, setNewVeggie] = useState({ name: "", price: "" });
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    setVegetables(getVegetables());
  }, []);

  const startEdit = (veggie: Vegetable) => {
    setEditingId(veggie.id);
    setEditPrice(veggie.price);
  };

  const saveEdit = (veggieId: string) => {
    if (editPrice <= 0) {
      toast.error("ధర 0 కంటే ఎక్కువ ఉండాలి");
      return;
    }

    updateVegetablePrice(veggieId, editPrice);
    setVegetables(getVegetables());
    setEditingId(null);
    toast.success("ధర నవీకరించబడింది");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditPrice(0);
  };

  const addNewVegetable = () => {
    if (!newVeggie.name || !newVeggie.price) {
      toast.error("దయచేసి అన్ని ఫీల్డ్‌లను పూరించండి");
      return;
    }

    const price = parseFloat(newVeggie.price);
    if (price <= 0) {
      toast.error("ధర 0 కంటే ఎక్కువ ఉండాలి");
      return;
    }

    addVegetable(newVeggie.name, price);
    setVegetables(getVegetables());
    setNewVeggie({ name: "", price: "" });
    setShowAddForm(false);
    toast.success("కొత్త కూరగాయ జోడించబడింది");
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">ధరల పట్టిక</h2>
            <Button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-gradient-to-r from-primary to-success"
            >
              <Plus className="mr-2 h-5 w-5" />
              కొత్త కూరగాయ
            </Button>
          </div>

          {/* Add New Vegetable Form */}
          {showAddForm && (
            <Card className="p-4 mb-6 bg-muted/30">
              <h3 className="font-bold mb-4">కొత్త కూరగాయ జోడించండి</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>కూరగాయ పేరు</Label>
                  <Input
                    value={newVeggie.name}
                    onChange={(e) =>
                      setNewVeggie({ ...newVeggie, name: e.target.value })
                    }
                    placeholder="ఉదా: టమాట"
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
              </div>
              <div className="flex gap-2 mt-4">
                <Button onClick={addNewVegetable}>జోడించు</Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddForm(false);
                    setNewVeggie({ name: "", price: "" });
                  }}
                >
                  రద్దు
                </Button>
              </div>
            </Card>
          )}

          {/* Vegetables List */}
          <div className="space-y-3">
            {vegetables.map((veggie) => (
              <Card
                key={veggie.id}
                className="p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{veggie.name}</h3>
                  </div>

                  {editingId === veggie.id ? (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">₹</span>
                        <Input
                          type="number"
                          value={editPrice}
                          onChange={(e) =>
                            setEditPrice(parseFloat(e.target.value) || 0)
                          }
                          className="w-24 h-9"
                        />
                        <span className="text-sm text-muted-foreground">
                          /కిలో
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          onClick={() => saveEdit(veggie.id)}
                        >
                          <Save className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={cancelEdit}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-primary">
                        ₹{veggie.price}
                        <span className="text-sm text-muted-foreground">
                          /కిలో
                        </span>
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(veggie)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </Card>
      </div>
    </Layout>
  );
}
