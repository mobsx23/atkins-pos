import { useState } from 'react';
import { Plus, Minus, ShoppingCart, CreditCard, DollarSign, Trash2 } from 'lucide-react';
import { Button } from '../../src/components/ui/button';
import { Input } from '../../src/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../src/components/ui/card';
import { Badge } from '../../src/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../src/components/ui/select';
import { Separator } from '../../src/components/ui/separator';
import { toast } from '../../src/hooks/use-toast';
import { usePOS } from '../../src/contexts/POSContext';
import  Sidebar  from '../../src/components/Layout/Sidebar';
import type { Product } from '../../src/contexts/POSContext';

export default function POS() {
  const { state, dispatch } = usePOS();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'gcash'>('cash');

  const filteredProducts = state.products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch && product.stock > 0;
  });

  const cartTotal = state.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      toast({
        title: "Out of Stock",
        description: `${product.name} is currently out of stock`,
        variant: "destructive",
      });
      return;
    }

    const cartItem = state.cart.find(item => item.product.id === product.id);
    const currentQuantity = cartItem ? cartItem.quantity : 0;
    
    if (currentQuantity >= product.stock) {
      toast({
        title: "Insufficient Stock",
        description: `Only ${product.stock} units available`,
        variant: "destructive",
      });
      return;
    }

    dispatch({ type: 'ADD_TO_CART', payload: { product, quantity: 1 } });
    toast({
      title: "Added to Cart",
      description: `${product.name} added to cart`,
    });
  };

  const updateCartQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      dispatch({ type: 'REMOVE_FROM_CART', payload: productId });
      return;
    }

    const product = state.products.find(p => p.id === productId);
    if (product && newQuantity > product.stock) {
      toast({
        title: "Insufficient Stock",
        description: `Only ${product.stock} units available`,
        variant: "destructive",
      });
      return;
    }

    dispatch({ type: 'UPDATE_CART_QUANTITY', payload: { productId, quantity: newQuantity } });
  };

  const removeFromCart = (productId: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: productId });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
    toast({
      title: "Cart Cleared",
      description: "All items removed from cart",
    });
  };

  const processTransaction = () => {
    if (state.cart.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to cart before processing",
        variant: "destructive",
      });
      return;
    }

    const transaction = {
      id: `TXN-${Date.now()}`,
      products: state.cart.map(item => ({
        product: item.product,
        quantity: item.quantity,
        subtotal: item.product.price * item.quantity,
      })),
      total: cartTotal,
      paymentMethod,
      timestamp: new Date(),
      receiptNumber: `RCP-${Date.now()}`,
    };

    dispatch({ type: 'COMPLETE_TRANSACTION', payload: transaction });
    
    toast({
      title: "Transaction Complete",
      description: `Receipt #${transaction.receiptNumber} - ₱${cartTotal.toLocaleString()}`,
    });
  };

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'electric', label: 'Electric Guitars' },
    { value: 'acoustic', label: 'Acoustic Guitars' },
    { value: 'bass', label: 'Bass Guitars' },
    { value: 'classical', label: 'Classical Guitars' },
  ];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPage="pos" />
      
      <div className="flex-1 flex">
        {/* Products Section */}
        <div className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-pos-text-primary mb-4">Point of Sale</h1>
            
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

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-6">
            {filteredProducts.map(product => (
              <Card key={product.id} className="bg-gradient-card border-border hover:bg-pos-elevated transition-colors cursor-pointer" onClick={() => addToCart(product)}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg text-pos-text-primary">{product.name}</CardTitle>
                      <p className="text-pos-text-secondary">{product.brand}</p>
                    </div>
                    <Badge variant="secondary" className="capitalize">
                      {product.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-2xl font-bold text-primary">₱{product.price.toLocaleString()}</span>
                    <span className={`text-sm ${product.stock <= product.minStock ? 'text-destructive' : 'text-pos-text-secondary'}`}>
                      Stock: {product.stock}
                    </span>
                  </div>
                  <Button 
                    className="w-full bg-gradient-primary hover:bg-primary/90 text-primary-foreground"
                    disabled={product.stock <= 0}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Cart Section */}
        <div className="w-96 bg-gradient-surface border-l border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-pos-text-primary flex items-center">
              <ShoppingCart className="w-5 h-5 mr-2" />
              Cart ({state.cart.length})
            </h2>
            {state.cart.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCart} className="text-destructive hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Cart Items */}
          <div className="space-y-4 mb-6 max-h-[50vh] overflow-y-auto">
            {state.cart.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart className="w-12 h-12 text-pos-text-muted mx-auto mb-4" />
                <p className="text-pos-text-secondary">Your cart is empty</p>
              </div>
            ) : (
              state.cart.map(item => (
                <Card key={item.product.id} className="bg-card border-border">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-pos-text-primary">{item.product.name}</h4>
                        <p className="text-sm text-pos-text-secondary">{item.product.brand}</p>
                        <p className="text-lg font-bold text-primary">₱{item.product.price.toLocaleString()}</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-pos-text-primary">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <span className="font-bold text-pos-text-primary">
                        ₱{(item.product.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Cart Summary */}
          {state.cart.length > 0 && (
            <>
              <Separator className="my-4" />
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span className="text-pos-text-primary">Total:</span>
                  <span className="text-primary">₱{cartTotal.toLocaleString()}</span>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="text-sm font-medium text-pos-text-primary mb-2 block">
                    Payment Method
                  </label>
                  <Select value={paymentMethod} onValueChange={(value: 'cash' | 'gcash') => setPaymentMethod(value)}>
                    <SelectTrigger className="bg-input border-border text-pos-text-primary">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 mr-2" />
                          Cash
                        </div>
                      </SelectItem>
                      <SelectItem value="gcash">
                        <div className="flex items-center">
                          <CreditCard className="w-4 h-4 mr-2" />
                          GCash
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={processTransaction}
                  className="w-full bg-gradient-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg font-medium"
                >
                  Process Payment
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}