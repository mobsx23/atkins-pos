import { useState } from 'react';
import { BarChart3, DollarSign, ShoppingCart, TrendingUp, Calendar, Receipt } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../src/components/ui/card';
import { Button } from '../../src/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../src/components/ui/select';
import { Badge } from '../../src/components/ui/badge';
import { Separator } from '../../src/components/ui/separator';
import { usePOS } from '../../src/contexts/POSContext';
import  Sidebar  from '../../src/components/Layout/Sidebar';

export default function Reports() {
  const { state } = usePOS();
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month' | 'all'>('today');

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

  const filteredTransactions = state.transactions.filter(transaction => {
    const transactionDate = new Date(transaction.timestamp);
    switch (timeFilter) {
      case 'today':
        return transactionDate >= today;
      case 'week':
        return transactionDate >= weekAgo;
      case 'month':
        return transactionDate >= monthAgo;
      case 'all':
      default:
        return true;
    }
  });

  // Calculate metrics
  const totalSales = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
  const totalTransactions = filteredTransactions.length;
  const averageTransactionValue = totalTransactions > 0 ? totalSales / totalTransactions : 0;

  // Calculate total items sold
  const totalItemsSold = filteredTransactions.reduce((sum, transaction) => {
    return sum + transaction.products.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);

  // Payment method breakdown
  const paymentMethodStats = {
    cash: filteredTransactions.filter(t => t.paymentMethod === 'cash').length,
    gcash: filteredTransactions.filter(t => t.paymentMethod === 'gcash').length,
  };

  // Top selling products
  const productSales = new Map<string, { product: any; quantity: number; revenue: number }>();
  
  filteredTransactions.forEach(transaction => {
    transaction.products.forEach(item => {
      const existing = productSales.get(item.product.id);
      if (existing) {
        existing.quantity += item.quantity;
        existing.revenue += item.subtotal;
      } else {
        productSales.set(item.product.id, {
          product: item.product,
          quantity: item.quantity,
          revenue: item.subtotal,
        });
      }
    });
  });

  const topProducts = Array.from(productSales.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  // Category breakdown
  const categoryStats = new Map<string, { quantity: number; revenue: number }>();
  
  filteredTransactions.forEach(transaction => {
    transaction.products.forEach(item => {
      const category = item.product.category;
      const existing = categoryStats.get(category);
      if (existing) {
        existing.quantity += item.quantity;
        existing.revenue += item.subtotal;
      } else {
        categoryStats.set(category, {
          quantity: item.quantity,
          revenue: item.subtotal,
        });
      }
    });
  });

  const timeFilterOptions = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'Last 7 Days' },
    { value: 'month', label: 'Last 30 Days' },
    { value: 'all', label: 'All Time' },
  ];

  const formatCurrency = (amount: number) => `₱${amount.toLocaleString()}`;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPage="reports" />
      
      <div className="flex-1 p-6 overflow-auto">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-pos-text-primary">Sales Reports</h1>
            
            <Select value={timeFilter} onValueChange={(value: any) => setTimeFilter(value)}>
              <SelectTrigger className="w-[180px] bg-input border-border text-pos-text-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timeFilterOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <DollarSign className="w-8 h-8 text-success mr-3" />
                  <div>
                    <p className="text-sm text-pos-text-secondary">Total Sales</p>
                    <p className="text-2xl font-bold text-success">{formatCurrency(totalSales)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <ShoppingCart className="w-8 h-8 text-primary mr-3" />
                  <div>
                    <p className="text-sm text-pos-text-secondary">Transactions</p>
                    <p className="text-2xl font-bold text-pos-text-primary">{totalTransactions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <TrendingUp className="w-8 h-8 text-warning mr-3" />
                  <div>
                    <p className="text-sm text-pos-text-secondary">Avg. Transaction</p>
                    <p className="text-2xl font-bold text-warning">{formatCurrency(averageTransactionValue)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <BarChart3 className="w-8 h-8 text-accent mr-3" />
                  <div>
                    <p className="text-sm text-pos-text-secondary">Items Sold</p>
                    <p className="text-2xl font-bold text-accent">{totalItemsSold}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Payment Methods */}
            <Card className="bg-gradient-card border-border">
              <CardHeader>
                <CardTitle className="text-pos-text-primary flex items-center">
                  <Receipt className="w-5 h-5 mr-2" />
                  Payment Methods
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-pos-text-secondary">Cash</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-secondary rounded-full h-2">
                        <div 
                          className="bg-success h-2 rounded-full" 
                          style={{ 
                            width: `${totalTransactions > 0 ? (paymentMethodStats.cash / totalTransactions) * 100 : 0}%` 
                          }}
                        ></div>
                      </div>
                      <span className="text-pos-text-primary font-medium">
                        {paymentMethodStats.cash}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-pos-text-secondary">GCash</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-secondary rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ 
                            width: `${totalTransactions > 0 ? (paymentMethodStats.gcash / totalTransactions) * 100 : 0}%` 
                          }}
                        ></div>
                      </div>
                      <span className="text-pos-text-primary font-medium">
                        {paymentMethodStats.gcash}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Category Performance */}
            <Card className="bg-gradient-card border-border">
              <CardHeader>
                <CardTitle className="text-pos-text-primary">Category Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.from(categoryStats.entries()).map(([category, stats]) => (
                    <div key={category} className="flex justify-between items-center">
                      <div>
                        <span className="capitalize text-pos-text-primary font-medium">{category}</span>
                        <p className="text-sm text-pos-text-secondary">{stats.quantity} units</p>
                      </div>
                      <span className="text-pos-text-primary font-bold">
                        {formatCurrency(stats.revenue)}
                      </span>
                    </div>
                  ))}
                  
                  {categoryStats.size === 0 && (
                    <p className="text-center text-pos-text-secondary py-4">
                      No sales data available for selected period
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Products */}
          <Card className="bg-gradient-card border-border mb-8">
            <CardHeader>
              <CardTitle className="text-pos-text-primary">Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.length > 0 ? (
                  topProducts.map((item, index) => (
                    <div key={item.product.id} className="flex items-center justify-between p-4 bg-pos-surface rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-primary-foreground font-bold text-sm">#{index + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-medium text-pos-text-primary">{item.product.name}</h4>
                          <p className="text-sm text-pos-text-secondary">{item.product.brand}</p>
                        </div>
                        <Badge variant="secondary" className="capitalize">
                          {item.product.category}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-pos-text-primary">{item.quantity} sold</p>
                        <p className="text-sm text-success">{formatCurrency(item.revenue)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-pos-text-secondary py-4">
                    No sales data available for selected period
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <CardTitle className="text-pos-text-primary">Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredTransactions.slice(0, 10).map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 bg-pos-surface rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium text-pos-text-primary">
                            Receipt #{transaction.receiptNumber}
                          </p>
                          <p className="text-sm text-pos-text-secondary">
                            {new Date(transaction.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <Badge 
                          variant={transaction.paymentMethod === 'cash' ? 'secondary' : 'outline'}
                          className="capitalize"
                        >
                          {transaction.paymentMethod}
                        </Badge>
                      </div>
                      <div className="mt-2">
                        <p className="text-sm text-pos-text-muted">
                          {transaction.products.length} item{transaction.products.length > 1 ? 's' : ''} • {' '}
                          {transaction.products.reduce((sum, p) => sum + p.quantity, 0)} units
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-success">
                        {formatCurrency(transaction.total)}
                      </p>
                    </div>
                  </div>
                ))}
                
                {filteredTransactions.length === 0 && (
                  <p className="text-center text-pos-text-secondary py-8">
                    No transactions found for selected period
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}