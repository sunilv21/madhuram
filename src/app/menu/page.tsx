
'use client';

import { useMemo, useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { MenuItem } from '@/lib/types';
import { Header } from '@/components/header';
import {
  Card,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    CookingPot, 
    ShoppingCart, 
    Soup, 
    Pizza, 
    Sandwich, 
    Cookie, 
    UtensilsCrossed, 
    CupSoda, 
    CakeSlice, 
    Beef,
    Utensils
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { CartSheet, type CartItem } from '@/components/cart-sheet';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';


export default function MenuPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isMenuNavOpen, setIsMenuNavOpen] = useState(false);

  const menuItemsQuery = useMemoFirebase(
    () =>
      firestore
        ? query(
            collection(firestore, 'menuItems'),
            orderBy('category')
          )
        : null,
    [firestore]
  );

  const { data: menuItems, isLoading } = useCollection<MenuItem>(menuItemsQuery);

  const categorizedMenu = useMemo(() => {
    if (!menuItems) return {};
    // Show all items, do not filter by availability
    return menuItems.reduce((acc, item) => {
      const { category } = item;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    }, {} as Record<string, MenuItem[]>);
  }, [menuItems]);

  const handleAddToCart = (item: MenuItem) => {
    if (!item.available) return;
    setCartItems(prevItems => {
        const existingItem = prevItems.find(cartItem => cartItem.id === item.id);
        if (existingItem) {
            return prevItems.map(cartItem => 
                cartItem.id === item.id 
                    ? { ...cartItem, quantity: cartItem.quantity + 1 } 
                    : cartItem
            );
        }
        return [...prevItems, { ...item, quantity: 1 }];
    });
    toast({
      title: 'Added to Cart',
      description: `${item.name} has been added to your order.`,
    });
  };

  const totalCartItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  const categoryIcons: { [key: string]: React.ReactNode } = {
    'Burger': <Beef className="h-6 w-6" />,
    'Pizza': <Pizza className="h-6 w-6" />,
    'Pasta': <Utensils className="h-6 w-6" />,
    'Sandwich': <Sandwich className="h-6 w-6" />,
    'Snacks': <Cookie className="h-6 w-6" />,
    'Soup': <Soup className="h-6 w-6" />,
    'Chinese Platter': <UtensilsCrossed className="h-6 w-6" />,
    'South Indian': <CookingPot className="h-6 w-6" />,
    'Chaat': <Utensils className="h-6 w-6" />,
    'Shakes': <CupSoda className="h-6 w-6" />,
    'Continental': <Utensils className="h-6 w-6" />,
    'Indian Main Course': <CookingPot className="h-6 w-6" />,
    'Dessert': <CakeSlice className="h-6 w-6" />,
  };

  const getCategoryId = (category: string) => `category-${category.replace(/\s+/g, '-')}`;

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-8 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="flex w-full items-center justify-center relative">
                    <div className="space-y-2">
                        <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Menu</h1>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        Explore our delicious offerings, crafted with the freshest ingredients.
                        </p>
                    </div>
                </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-24">
                <Image src="/loader.png" alt="Loading..." width={32} height={32} className="animate-pulse" />
              </div>
            ) : (
              <div className="mx-auto grid max-w-7xl gap-12 py-12">
                {Object.entries(categorizedMenu).map(([category, items]) => (
                  <div key={category} id={getCategoryId(category)} className="scroll-mt-24">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary md:h-12 md:w-12">
                        {categoryIcons[category] || <CookingPot className="h-6 w-6" />}
                      </div>
                      <h2 className="font-headline text-xl font-bold md:text-3xl">{category}</h2>
                    </div>
                    <div className="mt-8 grid gap-6 md:gap-8 md:grid-cols-2">
                      {items.map((item) => (
                        <Card key={item.id} className="relative overflow-hidden">
                            {!item.available && (
                                <Badge variant="destructive" className="absolute top-3 right-3 z-10 md:top-4 md:right-4">Unavailable</Badge>
                            )}
                            <CardContent className="p-3 md:p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <h3 className="text-base font-semibold md:text-lg">{item.name}</h3>
                                        <p className="text-base font-bold text-primary md:text-lg">
                                            ₹{item.price.toFixed(2)}
                                        </p>
                                        
                                        {item.description && (
                                          <Collapsible className="mt-1 md:mt-2">
                                            <CollapsibleContent>
                                                <CardDescription className="text-sm">{item.description}</CardDescription>
                                            </CollapsibleContent>
                                            <CollapsibleTrigger asChild>
                                                <Button variant="link" className="p-0 h-auto text-xs md:text-sm">
                                                    Read more
                                                    <ChevronDown className="h-4 w-4 ml-1" />
                                                </Button>
                                            </CollapsibleTrigger>
                                        </Collapsible>
                                        )}
                                    </div>
                                    <div className="flex-shrink-0">
                                        <Button 
                                            onClick={() => handleAddToCart(item)} 
                                            disabled={!item.available} 
                                            size="sm"
                                        >
                                            {item.available ? 'Add' : 'Unavailable'}
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {Object.keys(categorizedMenu).length === 0 && !isLoading && (
              <div className="py-24 text-center text-muted-foreground">
                <p>No menu items are currently available. Please check back later.</p>
              </div>
            )}
          </div>
        </section>
        <div className="fixed bottom-16 right-4 z-50 md:bottom-8 md:right-8">
          <Button variant="outline" size="icon" className="relative h-10 w-10 rounded-full shadow-lg" onClick={() => setIsCartOpen(true)}>
              <ShoppingCart className="h-4 w-4"/>
              {totalCartItems > 0 && <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{totalCartItems}</span>}
              <span className="sr-only">Open Cart</span>
          </Button>
        </div>
        
        <Popover open={isMenuNavOpen} onOpenChange={setIsMenuNavOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="fixed bottom-16 left-4 z-50 h-10 rounded-full shadow-lg px-4 md:hidden">
                <span className="font-semibold text-sm">Menu</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" className="w-auto p-2 mb-2">
            <nav className="flex flex-col gap-1">
                {Object.keys(categorizedMenu).map(category => (
                    <a
                        key={category}
                        href={`#${getCategoryId(category)}`}
                        className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                        onClick={() => setIsMenuNavOpen(false)}
                    >
                        {category}
                    </a>
                ))}
            </nav>
          </PopoverContent>
        </Popover>
      </main>
      <CartSheet open={isCartOpen} onOpenChange={setIsCartOpen} cartItems={cartItems} setCartItems={setCartItems} />
    </div>
  );
}
