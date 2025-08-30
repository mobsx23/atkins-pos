import { useState } from 'react';
import { Plus, Edit, Trash2, AlertTriangle, Package } from 'lucide-react';
import { Button } from '../../src/components/ui/button';
import { Input } from '../../src/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../src/components/ui/card';
import { Badge } from '../../src/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../src/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../src/components/ui/dialog';
import { Label } from '../../src/components/ui/label';
import { Textarea } from '../../src/components/ui/textarea';
import { toast } from '../../src/hooks/use-toast';
import { usePOS } from '../../src/contexts/POSContext';
import Sidebar from '../../src/components/Layout/Sidebar';
import type { Product } from '../../src/contexts/POSContext';

export default function Inventory() {
  const { state, dispatch } = usePOS();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    brand: '',
    category: 'electric',
    price: 0,
    stock: 0,
    minStock: 1,
    description: '',
  });

  const filteredProducts = state.products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const resetForm = () => {
    setFormData({
      name: '',
      brand: '',
      category: 'electric',
      price: 0,
      stock: 0,
      minStock: 1,
      description: '',
    });
    setEditingProduct(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.brand || !formData.price) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (editingProduct) {
      // Update existing product
      const updatedProduct: Product = {
        ...editingProduct,
        ...formData,
        id: editingProduct.id,
      } as Product;
      
      dispatch({ type: 'UPDATE_PRODUCT', payload: updatedProduct });
      toast({
        title: "Product Updated",
        description: `${formData.name} has been updated successfully`,
      });
    } else {
      // Add new product
      const newProduct: Product = {
        ...formData,
        id: `PROD-${Date.now()}`,
      } as Product;
      
      dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
      toast({
        title: "Product Added",
        description: `${formData.name} has been added to inventory`,
      });
    }

    resetForm();
    setIsAddDialogOpen(false);
  };

  const handleEdit = (product: Product) => {
    setFormData(product);
    setEditingProduct(product);
    setIsAddDialogOpen(true);
  };

  const handleDelete = (productId: string) => {
    const product = state.products.find(p => p.id === productId);
    if (product) {
      dispatch({ type: 'DELETE_PRODUCT', payload: productId });
      toast({
        title: "Product Deleted",
        description: `${product.name} has been removed from inventory`,
      });
    }
  };

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'electric', label: 'Electric Guitars' },
    { value: 'acoustic', label: 'Acoustic Guitars' },
    { value: 'bass', label: 'Bass Guitars' },
    { value: 'classical', label: 'Classical Guitars' },
  ];

  const totalProducts = state.products.length;
  const totalValue = state.products.reduce((sum, product) => sum + (product.price * product.stock), 0);
  const lowStockCount = state.products.filter(p => p.stock <= p.minStock).length;
  const outOfStockCount = state.products.filter(p => p.stock === 0).length;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPage="inventory" />
      
      <div className="flex-1 p-6 overflow-auto">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-pos-text-primary">Inventory Management</h1>
            
            <Dialog
  open={isAddDialogOpen}
  onOpenChange={(open: boolean) => {
    setIsAddDialogOpen(open);
    if (!open) resetForm();
  }}
>

              <DialogTrigger asChild>
                <Button className="bg-gradient-primary hover:bg-primary/90 text-primary-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-pos-text-primary">
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name" className="text-pos-text-primary">Product Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g., Fender Stratocaster"
                        className="bg-input border-border text-pos-text-primary"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="brand" className="text-pos-text-primary">Brand *</Label>
                      <Input
                        id="brand"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        placeholder="e.g., Fender"
                        className="bg-input border-border text-pos-text-primary"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="category" className="text-pos-text-primary">Category</Label>
                      <Select 
                        value={formData.category} 
                        onValueChange={(value: any) => setFormData({ ...formData, category: value })}
                      >
                        <SelectTrigger className="bg-input border-border text-pos-text-primary">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="electric">Electric Guitar</SelectItem>
                          <SelectItem value="acoustic">Acoustic Guitar</SelectItem>
                          <SelectItem value="bass">Bass Guitar</SelectItem>
                          <SelectItem value="classical">Classical Guitar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="price" className="text-pos-text-primary">Price (₱) *</Label>
                      <Input
                        id="price"
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                        placeholder="0"
                        className="bg-input border-border text-pos-text-primary"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="stock" className="text-pos-text-primary">Stock Quantity</Label>
                      <Input
                        id="stock"
                        type="number"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                        placeholder="0"
                        className="bg-input border-border text-pos-text-primary"
                      />
                    </div>
                    <div>
                      <Label htmlFor="minStock" className="text-pos-text-primary">Minimum Stock</Label>
                      <Input
                        id="minStock"
                        type="number"
                        value={formData.minStock}
                        onChange={(e) => setFormData({ ...formData, minStock: Number(e.target.value) })}
                        placeholder="1"
                        className="bg-input border-border text-pos-text-primary"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="description" className="text-pos-text-primary">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Product description..."
                      className="bg-input border-border text-pos-text-primary"
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-gradient-primary hover:bg-primary/90 text-primary-foreground">
                      {editingProduct ? 'Update Product' : 'Add Product'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Package className="w-8 h-8 text-primary mr-3" />
                  <div>
                    <p className="text-sm text-pos-text-secondary">Total Products</p>
                    <p className="text-2xl font-bold text-pos-text-primary">{totalProducts}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-success rounded-lg flex items-center justify-center mr-3">
                    <span className="text-success-foreground font-bold">₱</span>
                  </div>
                  <div>
                    <p className="text-sm text-pos-text-secondary">Total Value</p>
                    <p className="text-2xl font-bold text-pos-text-primary">₱{totalValue.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <AlertTriangle className="w-8 h-8 text-warning mr-3" />
                  <div>
                    <p className="text-sm text-pos-text-secondary">Low Stock</p>
                    <p className="text-2xl font-bold text-warning">{lowStockCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-destructive rounded-lg flex items-center justify-center mr-3">
                    <span className="text-destructive-foreground font-bold">!</span>
                  </div>
                  <div>
                    <p className="text-sm text-pos-text-secondary">Out of Stock</p>
                    <p className="text-2xl font-bold text-destructive">{outOfStockCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-input border-border text-pos-text-primary"
            />
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[200px] bg-input border-border text-pos-text-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Products Table */}
        <div className="grid gap-4">
          {filteredProducts.map(product => (
            <Card key={product.id} className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-pos-text-primary">{product.name}</h3>
                          <Badge variant="secondary" className="capitalize">
                            {product.category}
                          </Badge>
                          {product.stock <= product.minStock && (
                            <Badge variant={product.stock === 0 ? "destructive" : "secondary"}>
                              {product.stock === 0 ? "Out of Stock" : "Low Stock"}
                            </Badge>
                          )}
                        </div>
                        <p className="text-pos-text-secondary mb-1">{product.brand}</p>
                        {product.description && (
                          <p className="text-sm text-pos-text-muted mb-3">{product.description}</p>
                        )}
                        <div className="flex items-center space-x-6">
                          <div>
                            <span className="text-sm text-pos-text-secondary">Price: </span>
                            <span className="font-bold text-primary">₱{product.price.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-sm text-pos-text-secondary">Stock: </span>
                            <span className={`font-bold ${product.stock <= product.minStock ? 'text-destructive' : 'text-pos-text-primary'}`}>
                              {product.stock}
                            </span>
                          </div>
                          <div>
                            <span className="text-sm text-pos-text-secondary">Min Stock: </span>
                            <span className="font-bold text-pos-text-primary">{product.minStock}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(product)}
                      className="text-pos-text-secondary hover:text-pos-text-primary"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(product.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-pos-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-pos-text-primary mb-2">No products found</h3>
            <p className="text-pos-text-secondary">
              {searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Start by adding your first product to the inventory'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
}