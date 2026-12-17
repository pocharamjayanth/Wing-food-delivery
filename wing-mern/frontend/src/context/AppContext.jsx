import { createContext, useContext, useState } from "react";
import { INITIAL_ORDERS, ORDER_STEPS } from "../data/mockData";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]); // [{ id, name, price, qty, veg, restaurantId, restaurantName }]
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  const addToCart = (item, restaurant) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          ...item,
          qty: 1,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
        },
      ];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const clearCart = () => setCart([]);

  const placeOrder = ({ address, paymentMethod }) => {
    if (cart.length === 0) return null;
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const newOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      restaurantName: cart[0].restaurantName,
      customer: user?.name || "Guest User",
      address,
      paymentMethod,
      items: cart,
      total: subtotal + 35,
      status: "Placed",
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const advanceOrderStatus = (orderId) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = ORDER_STEPS.indexOf(o.status);
        return idx < ORDER_STEPS.length - 1 ? { ...o, status: ORDER_STEPS[idx + 1] } : o;
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        cart,
        addToCart,
        updateQty,
        clearCart,
        orders,
        placeOrder,
        advanceOrderStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);