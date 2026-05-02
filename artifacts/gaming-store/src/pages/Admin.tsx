import { useState } from "react";
import { 
  useHealthCheck,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useCreateCategory,
  useListProducts,
  useListCategories
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Plus, Edit, Trash, LayoutGrid } from "lucide-react";

export function Admin() {
  const { data: health } = useHealthCheck();
  const { toast } = useToast();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const createCategory = useCreateCategory();

  const { data: products } = useListProducts({ limit: 10 } as any);
  const { data: categories } = useListCategories();

  const [newCatName, setNewCatName] = useState("");
  const [newCatSlug, setNewCatSlug] = useState("");

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    createCategory.mutate({
      data: {
        name: newCatName,
        slug: newCatSlug,
        description: "Yeni kategori açıklaması",
      }
    }, {
      onSuccess: () => {
        toast({ title: "Kategori Oluşturuldu" });
        setNewCatName("");
        setNewCatSlug("");
      }
    });
  };

  const handleCreateDemoProduct = () => {
    createProduct.mutate({
      data: {
        name: "Demo Ürün " + Math.floor(Math.random() * 1000),
        slug: "demo-urun-" + Math.floor(Math.random() * 1000),
        price: 999.99,
        imageUrl: "/images/mouse.png",
        categoryId: categories?.[0]?.id || 1,
        brand: "DemoBrand",
        stock: 10,
        description: "Bu bir demo ürünüdür",
      }
    }, {
      onSuccess: () => toast({ title: "Demo Ürün Oluşturuldu" })
    });
  };

  const handleUpdateProduct = (id: number) => {
    updateProduct.mutate({
      id,
      data: {
        name: "Güncellenmiş Ürün",
        slug: "guncellenmis-urun",
        price: 1999.99,
        imageUrl: "/images/mouse.png",
        categoryId: categories?.[0]?.id || 1,
        brand: "DemoBrand",
        stock: 5,
      }
    }, {
      onSuccess: () => toast({ title: "Ürün Güncellendi" })
    });
  };

  const handleDeleteProduct = (id: number) => {
    deleteProduct.mutate({ id }, {
      onSuccess: () => toast({ title: "Ürün Silindi" })
    });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-mono font-bold">ADMİN PANELİ</h1>
        <div className="flex items-center space-x-2 bg-card px-4 py-2 rounded-full border border-border">
          <Activity className={`w-4 h-4 ${health?.status === "ok" ? "text-primary" : "text-destructive"}`} />
          <span className="text-sm font-mono">{health?.status === "ok" ? "API Çevrimiçi" : "API Bağlantı Hatası"}</span>
        </div>
      </div>

      <Tabs defaultValue="products">
        <TabsList className="mb-6">
          <TabsTrigger value="products">Ürün Yönetimi</TabsTrigger>
          <TabsTrigger value="categories">Kategori Yönetimi</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>Ürünler</span>
                <Button onClick={handleCreateDemoProduct} disabled={createProduct.isPending} size="sm">
                  <Plus className="w-4 h-4 mr-2" /> Hızlı Demo Ürün Ekle
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {products?.products.map(product => (
                  <div key={product.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border border-border/50">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-black/50 rounded flex items-center justify-center p-1">
                        <img src={product.imageUrl} alt={product.name} className="max-w-full max-h-full object-contain" />
                      </div>
                      <div>
                        <p className="font-bold">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.price} ₺ • Stok: {product.stock}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="icon" onClick={() => handleUpdateProduct(product.id)} disabled={updateProduct.isPending}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDeleteProduct(product.id)} disabled={deleteProduct.isPending}>
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>Yeni Kategori Ekle</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCategory} className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="catName">Kategori Adı</Label>
                  <Input 
                    id="catName" 
                    value={newCatName} 
                    onChange={e => setNewCatName(e.target.value)} 
                    placeholder="Örn: Mouse Padler" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="catSlug">Slug</Label>
                  <Input 
                    id="catSlug" 
                    value={newCatSlug} 
                    onChange={e => setNewCatSlug(e.target.value)} 
                    placeholder="orn-mouse-padler" 
                    required 
                  />
                </div>
                <Button type="submit" disabled={createCategory.isPending}>
                  <LayoutGrid className="w-4 h-4 mr-2" /> Kategori Oluştur
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
