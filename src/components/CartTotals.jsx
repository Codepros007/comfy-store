import { useSelector } from "react-redux";
import { formatPrice } from "../utils";

const CartTotals = () => {
  const { cartTotal, shipping, tax, orderTotal } = useSelector(
    (state) => state.cartState,
  );

  const rows = [
    ["Subtotal", cartTotal],
    ["Shipping", shipping],
    ["Tax", tax],
  ];

  return (
    <div className="card bg-base-200">
      <div className="card-body">
        {rows.map(([label, value]) => (
          <p
            key={label}
            className="flex justify-between text-xs border-b border-base-300 pb-2"
          >
            <span>{label}</span>
            <span className="font-medium">{formatPrice(value)}</span>
          </p>
        ))}
        <p className="mt-4 flex justify-between text-sm pb-2">
          <span>Order Total</span>
          <span className="font-medium">{formatPrice(orderTotal)}</span>
        </p>
      </div>
    </div>
  );
};

export default CartTotals;
