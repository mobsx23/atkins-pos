import { Music, Package, ShoppingCart, BarChart3, LogOut, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { usePOS } from '../../contexts/POSContext';
import { useNavigate, useLocation } from 'react-router-dom';

interface SidebarProps {
  currentPage: string;
}

export default function Sidebar({ currentPage }: SidebarProps) {
  const { state, dispatch } = usePOS();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };

  const menuItems = [
    {
      id: 'pos',
      label: 'Point of Sale',
      icon: ShoppingCart,
      path: '/pos',
      badge: state.cart.length > 0 ? state.cart.length : null,
    },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: Package,
      path: '/inventory',
      badge: state.lowStockAlerts.length > 0 ? state.lowStockAlerts.length : null,
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: BarChart3,
      path: '/reports',
    },
  ];

  return (
    <div className="w-64 bg-gradient-surface border-r border-border flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
            <Music className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-pos-text-primary">Atkins Guitar</h1>
            <p className="text-sm text-pos-text-secondary">POS System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              className={`w-full justify-start h-12 ${
                isActive 
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                  : 'text-pos-text-secondary hover:text-pos-text-primary hover:bg-secondary'
              }`}
              onClick={() => navigate(item.path)}
            >
              <Icon className="w-5 h-5 mr-3" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <Badge 
                  variant={item.id === 'inventory' && state.lowStockAlerts.length > 0 ? "destructive" : "secondary"}
                  className="ml-2"
                >
                  {item.badge}
                </Badge>
              )}
            </Button>
          );
        })}
      </nav>

      {/* Low Stock Alerts */}
      {state.lowStockAlerts.length > 0 && (
        <div className="p-4 border-t border-border">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">Low Stock Alert</span>
            </div>
            <p className="text-xs text-pos-text-secondary">
              {state.lowStockAlerts.length} item{state.lowStockAlerts.length > 1 ? 's' : ''} running low
            </p>
          </div>
        </div>
      )}

      {/* User Info & Logout */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-pos-text-primary">
              {state.user?.username || 'Admin'}
            </p>
            <p className="text-xs text-pos-text-secondary">Administrator</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-pos-text-secondary hover:text-destructive"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}