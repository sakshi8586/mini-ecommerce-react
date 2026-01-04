import { useEffect, useMemo, useState } from "react";

const PRODUCTS_URL = "https://fakestoreapi.com/products";

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [sort, setSort] = useState("");

  useEffect(() => {
    fetch(PRODUCTS_URL)
      .then(res => res.json())
      .then(data =>
        setProducts(
          data.slice(0, 20).map(p => ({
            ...p,
            stock: Math.floor(Math.random() * 6)
          }))
        )
      );
  }, []);

  const categories = useMemo(
    () => ["ALL", ...new Set(products.map(p => p.category))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (search) {
      list = list.filter(p =>
        p.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category !== "ALL") {
      list = list.filter(p => p.category === category);
    }

    if (sort === "LOW") list.sort((a, b) => a.price - b.price);
    if (sort === "HIGH") list.sort((a, b) => b.price - a.price);

    return list;
  }, [products, search, category, sort]);

  const addToCart = product => {
    if (product.stock === 0) return;

    setCart(c => ({
      ...c,
      [product.id]: Math.min((c[product.id] || 0) + 1, product.stock)
    }));
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) {
      const c = { ...cart };
      delete c[id];
      setCart(c);
    } else {
      setCart({ ...cart, [id]: qty });
    }
  };

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);

  const totalPrice = Object.entries(cart).reduce((sum, [id, qty]) => {
    const product = products.find(p => p.id === Number(id));
    return sum + (product ? product.price * qty : 0);
  }, 0);

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h2>Mini E-Commerce</h2>

      <input
        placeholder="Search product"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <select value={category} onChange={e => setCategory(e.target.value)}>
        {categories.map(c => (
          <option key={c}>{c}</option>
        ))}
      </select>

      <select value={sort} onChange={e => setSort(e.target.value)}>
        <option value="">Sort</option>
        <option value="LOW">Low → High</option>
        <option value="HIGH">High → Low</option>
      </select>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 10,
          marginTop: 20
        }}
      >
        {filteredProducts.length === 0 && <p>No products found</p>}

        {filteredProducts.map(p => (
          <div key={p.id} style={{ border: "1px solid #ccc", padding: 10 }}>
            <h4>{p.title}</h4>
            <p>₹{p.price}</p>
            <p>{p.category}</p>
            <p>{p.stock > 0 ? "In Stock" : "Out of Stock"}</p>
            <button disabled={p.stock === 0} onClick={() => addToCart(p)}>
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      <h3>Cart</h3>
      {totalItems === 0 && <p>Empty cart</p>}

      {Object.entries(cart).map(([id, qty]) => {
        const p = products.find(x => x.id === Number(id));
        return (
          <div key={id}>
            {p?.title}
            <button onClick={() => updateQty(id, qty - 1)}>-</button>
            {qty}
            <button onClick={() => updateQty(id, qty + 1)}>+</button>
          </div>
        );
      })}

      <p>Total Items: {totalItems}</p>
      <p>Total Price: ₹{totalPrice.toFixed(2)}</p>
    </div>
  );
}
