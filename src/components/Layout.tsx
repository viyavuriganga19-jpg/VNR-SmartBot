import { ReactNode } from "react";
import { Menu, ShoppingCart, Mic, Settings, Receipt } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";

interface LayoutProps {
  children: ReactNode;
  cartCount?: number;
}

export const Layout = ({ children, cartCount = 0 }: LayoutProps) => {
  const location = useLocation();

  const navItems = [
    {
      path: "/",
      label: "మాన్యువల్ బిల్లింగ్",
      icon: ShoppingCart,
      highlight: true,
    },
    {
      path: "/voice",
      label: "వాయిస్ బిల్లింగ్",
      icon: Mic,
    },
    {
      path: "/bill",
      label: "బిల్లు చూడండి",
      icon: Receipt,
    },
    {
      path: "/rates",
      label: "ధరలు మార్చండి",
      icon: Settings,
    },
  ];

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className={`flex ${mobile ? "flex-col" : "flex-row"} gap-2`}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <Link key={item.path} to={item.path}>
            <Button
              variant={isActive ? "default" : "ghost"}
              className={`w-full justify-start gap-3 ${
                item.highlight && !isActive
                  ? "bg-gradient-to-r from-primary/10 to-success/10 hover:from-primary/20 hover:to-success/20 border-2 border-primary/30"
                  : ""
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="font-semibold">{item.label}</span>
              {item.path === "/" && cartCount > 0 && (
                <Badge className="ml-auto bg-accent">{cartCount}</Badge>
              )}
            </Button>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 shadow-sm">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <div className="py-6">
                  <h2 className="mb-6 text-xl font-bold bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
                    విఎన్‌ఆర్ స్మార్ట్ వెజీస్
                  </h2>
                  <NavLinks mobile />
                </div>
              </SheetContent>
            </Sheet>
            
            <div>
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
                విఎన్‌ఆర్ స్మార్ట్ వెజీస్
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                నూజివాడు, ఏలూరు జిల్లా • 8008609714
              </p>
            </div>
          </div>

          <div className="hidden md:block">
            <NavLinks />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">{children}</main>
    </div>
  );
};
