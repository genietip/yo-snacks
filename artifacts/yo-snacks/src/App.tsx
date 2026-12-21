import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import EmailPopup from "@/components/EmailPopup";
import Flavors from "@/pages/Flavors";
import WhyUs from "@/pages/WhyUs";
import Story from "@/pages/Story";
import Contact from "@/pages/Contact";
import WhereToBuy from "@/pages/WhereToBuy";
import Shop from "@/pages/Shop";
import Cart from "@/pages/Cart";
import { ShopifyCartProvider } from "@/context/ShopifyCartContext";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/flavors" component={Flavors} />
      <Route path="/why-us" component={WhyUs} />
      <Route path="/story" component={Story} />
      <Route path="/contact" component={Contact} />
      <Route path="/where-to-buy" component={WhereToBuy} />
      <Route path="/shop" component={Shop} />
      <Route path="/cart" component={Cart} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ShopifyCartProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
            <EmailPopup />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ShopifyCartProvider>
    </QueryClientProvider>
  );
}

export default App;
