import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Music, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../src/components/ui/button';
import { Input } from '../../src/components/ui/input';
import { Label } from '../../src/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../src/components/ui/card';
import { toast } from '../../src/hooks/use-toast';
import { usePOS } from '../../src/contexts/POSContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { dispatch } = usePOS();
  const navigate = useNavigate();

  // Demo credentials
  const DEMO_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));

    if (username === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password) {
      dispatch({
        type: 'LOGIN',
        payload: {
          id: '1',
          username: username,
          role: 'admin'
        }
      });
      
      toast({
        title: "Login Successful",
        description: "Welcome to Atkins Guitar POS System",
      });
      
      navigate('/pos');
    } else {
      toast({
        title: "Login Failed",
        description: "Invalid username or password",
        variant: "destructive",
      });
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-pos-glow">
            <Music className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-pos-text-primary">Atkins Guitar Store</h1>
          <p className="text-pos-text-secondary mt-2">Point of Sale System</p>
        </div>

        {/* Login Form */}
        <Card className="bg-gradient-card border-border shadow-pos-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl text-pos-text-primary">Admin Login</CardTitle>
            <CardDescription className="text-pos-text-secondary">
              Enter your credentials to access the POS system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-pos-text-primary">Username</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="bg-input border-border text-pos-text-primary placeholder:text-pos-text-muted"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-pos-text-primary">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="bg-input border-border text-pos-text-primary placeholder:text-pos-text-muted pr-10"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 text-pos-text-muted hover:text-pos-text-primary"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-primary hover:bg-primary/90 text-primary-foreground"
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            {/* Demo Credentials Info */}
            <div className="mt-6 p-4 bg-secondary/50 rounded-lg border border-border">
              <h4 className="text-sm font-medium text-pos-text-primary mb-2">Demo Credentials:</h4>
              <div className="text-xs text-pos-text-secondary space-y-1">
                <p>Username: <span className="font-mono text-pos-text-primary">admin</span></p>
                <p>Password: <span className="font-mono text-pos-text-primary">admin123</span></p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-pos-text-muted">
            © 2024 Atkins Guitar Store. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}