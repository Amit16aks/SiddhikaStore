"use client";

import { useState, useEffect, Suspense } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Package,
  MapPin,
  Heart,
  Shield,
  LogOut,
  Plus,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  registerUser,
  getUserAddresses,
  saveUserAddress,
  deleteUserAddress,
} from "@/app/actions/auth";
import { getUserOrders, cancelCustomerOrder } from "@/app/actions/order";
import { useWishlistStore } from "@/store/useWishlistStore";
import { formatCurrency } from "@/lib/utils";
import BrandLoader from "@/components/BrandLoader";

function AccountContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const adminRequired = searchParams.get("adminRequired") === "1";

  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const { items: wishlistItems, removeItem: removeWishlist } = useWishlistStore();

  const loadAccountData = async () => {
    const [ords, addrs] = await Promise.all([getUserOrders(), getUserAddresses()]);
    setOrders(ords);
    setAddresses(addrs);
  };

  useEffect(() => {
    if (session?.user) {
      loadAccountData();
    }
  }, [session]);

  if (status === "loading") return <BrandLoader />;

  if (session) {
    // @ts-ignore
    const isAdmin = session.user?.role === "ADMIN";
    return (
      <div className="container mx-auto px-4 py-10 sm:px-6 lg:px-8 max-w-5xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border bg-card p-6 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B8925A]">
              Namaskaram
            </p>
            <h1 className="font-serif text-3xl font-bold">{session.user?.name || "Devotee"}</h1>
            <p className="text-sm text-muted-foreground">{session.user?.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isAdmin && (
              <Link href="/admin">
                <Button variant="gold" className="gap-2">
                  <Shield className="h-4 w-4" /> Open Store Admin CMS
                </Button>
              </Link>
            )}
            <Button variant="outline" onClick={() => signOut()} className="gap-2">
              <LogOut className="h-4 w-4" /> Sign Out
            </Button>
          </div>
        </div>

        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders" className="gap-1.5">
              <Package className="h-4 w-4" /> My Orders ({orders.length})
            </TabsTrigger>
            <TabsTrigger value="addresses" className="gap-1.5">
              <MapPin className="h-4 w-4" /> Saved Addresses ({addresses.length})
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="gap-1.5">
              <Heart className="h-4 w-4" /> Wishlist ({wishlistItems.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-4">
            {orders.length === 0 ? (
              <Card>
                <CardContent className="p-10 text-center space-y-3">
                  <Package className="h-10 w-10 mx-auto text-muted-foreground/40" />
                  <p className="text-muted-foreground">You haven&apos;t placed any orders yet.</p>
                  <Link href="/products">
                    <Button>Start Shopping</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              orders.map((ord) => (
                <Card key={ord.id}>
                  <CardContent className="p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-bold text-base">{ord.orderNumber}</span>
                        <span className="text-xs text-muted-foreground ml-3">
                          {new Date(ord.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="gold">{ord.status}</Badge>
                        <span className="font-bold text-primary">
                          {formatCurrency(ord.totalAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      {ord.items.map((it: any) => (
                        <span key={it.id} className="bg-secondary px-2.5 py-1 rounded-full">
                          {it.quantity}× {it.productName}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link href={`/orders/${ord.orderNumber}`}>
                        <Button variant="outline" size="sm" className="gap-1.5">
                          <ExternalLink className="h-3.5 w-3.5" /> Track &amp; Invoice
                        </Button>
                      </Link>
                      {["PENDING", "CONFIRMED"].includes(ord.status) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={async () => {
                            const res = await cancelCustomerOrder(ord.id);
                            if (res.success) {
                              toast.success("Order cancelled");
                              loadAccountData();
                            } else {
                              toast.error(res.error);
                            }
                          }}
                        >
                          Cancel Order
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="addresses" className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 space-y-4">
              {addresses.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-sm text-muted-foreground">
                    No saved addresses yet. Add one on the right.
                  </CardContent>
                </Card>
              ) : (
                addresses.map((addr) => (
                  <Card key={addr.id}>
                    <CardContent className="p-4 flex items-start justify-between gap-4">
                      <div className="text-sm">
                        <Badge variant="secondary" className="mb-1">
                          {addr.label || "Home"}
                        </Badge>
                        <p className="font-semibold">{addr.fullName}</p>
                        <p className="text-muted-foreground">
                          {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Phone: {addr.phone}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={async () => {
                          await deleteUserAddress(addr.id);
                          loadAccountData();
                          toast.success("Address deleted");
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <Card className="md:col-span-5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Add New Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  className="space-y-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await saveUserAddress(newAddr);
                    if (res.success) {
                      toast.success("Address saved");
                      setNewAddr({
                        label: "Home",
                        fullName: "",
                        phone: "",
                        street: "",
                        city: "",
                        state: "",
                        postalCode: "",
                      });
                      loadAccountData();
                    } else {
                      toast.error(res.error || "Could not save address");
                    }
                  }}
                >
                  <Input
                    placeholder="Label (Home / Temple / Office)"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                  />
                  <Input
                    placeholder="Full Name"
                    value={newAddr.fullName}
                    onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="10-Digit Phone"
                    maxLength={10}
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Street Address"
                    value={newAddr.street}
                    onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="City"
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      required
                    />
                    <Input
                      placeholder="State"
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                      required
                    />
                  </div>
                  <Input
                    placeholder="6-Digit Pincode"
                    maxLength={6}
                    value={newAddr.postalCode}
                    onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                    required
                  />
                  <Button type="submit" className="w-full">
                    Save Address
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="wishlist">
            {wishlistItems.length === 0 ? (
              <Card>
                <CardContent className="p-10 text-center text-muted-foreground">
                  No items saved in your wishlist yet.
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {wishlistItems.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-4 flex items-center justify-between gap-3">
                      <Link href={`/products/${item.id}`} className="min-w-0">
                        <p className="font-semibold text-sm truncate hover:text-primary">
                          {item.name}
                        </p>
                        <p className="text-sm font-bold text-primary mt-0.5">
                          {formatCurrency(item.price)}
                        </p>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeWishlist(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (isLogin) {
      const res = await signIn("credentials", { redirect: false, email, password });
      if (res?.error) {
        toast.error("Invalid email or password");
      } else {
        toast.success("Welcome back to Siddhika Store!");
      }
    } else {
      const res = await registerUser(formData);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Account created! Signing in...");
        await signIn("credentials", { redirect: false, email, password });
      }
    }
    setIsLoading(false);
  }

  return (
    <div className="container mx-auto px-4 py-14 max-w-md">
      <Card>
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="text-center">
            {adminRequired && (
              <Badge variant="destructive" className="mb-3">
                Admin Access Required
              </Badge>
            )}
            <h1 className="font-serif text-3xl font-bold">
              {isLogin ? "Sign In" : "Create Account"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isLogin
                ? "Track your orders, manage saved addresses & wishlist."
                : "Join Siddhika Store for faster sacred checkouts."}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" name="name" placeholder="Arjun Subramanian" required />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="you@example.com" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required />
            </div>
            <Button type="submit" size="lg" className="w-full rounded-full" disabled={isLoading}>
              {isLoading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
            </Button>
          </form>

          <div className="rounded-xl bg-secondary/70 p-3.5 text-xs space-y-1.5 border">
            <p className="font-bold text-primary">Quick Store Owner / Demo Access:</p>
            <p className="text-muted-foreground">
              Admin: <span className="font-mono">admin@siddhikastore.com</span> /{" "}
              <span className="font-mono">SiddhikaAdmin@2026</span>
            </p>
            <p className="text-muted-foreground">
              Customer: <span className="font-mono">devotee@siddhikastore.com</span> /{" "}
              <span className="font-mono">Siddhika@2026</span>
            </p>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            {isLogin ? "New to Siddhika Store? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary font-semibold hover:underline cursor-pointer"
            >
              {isLogin ? "Create Account" : "Sign In"}
            </button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<BrandLoader />}>
      <AccountContent />
    </Suspense>
  );
}
