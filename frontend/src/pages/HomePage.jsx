import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProducts } from "../services/productService";
import { cancelBuyRequest, fetchMyRequests, sendBuyRequest } from "../services/requestService";
import campusHero from "../assets/campus-hero.png";
import { useAuth } from "../context/AuthContext";
import { PRODUCT_CATEGORIES } from "../constants/categories";
import { getImageUrl } from "../utils/formatting";

const HomePage = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ category: "", minPrice: "", maxPrice: "", search: "" });
  const [myRequestsByProductId, setMyRequestsByProductId] = useState({});

  const loadProducts = async () => {
    const { data } = await fetchProducts(filters);
    setProducts(data);
  };

  const loadMyRequests = async () => {
    const { data } = await fetchMyRequests();
    const byProductId = {};
    data.sent.forEach((request) => {
      const productId = request.product?._id;
      if (productId) {
        byProductId[productId] = request;
      }
    });
    setMyRequestsByProductId(byProductId);
  };

  useEffect(() => {
    if (!user) {
      setProducts([]);
      setMyRequestsByProductId({});
      return;
    }
    loadProducts();
    loadMyRequests();
  }, [user]);

  const handleRequest = async (productId) => {
    try {
      const { data } = await sendBuyRequest(productId);
      setMyRequestsByProductId((prev) => ({ ...prev, [productId]: data }));
    } catch (error) {
      // Error handling through UI feedback
    }
  };

  const handleCancelRequest = async (productId, requestId) => {
    try {
      await cancelBuyRequest(requestId);
      setMyRequestsByProductId((prev) => {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      });
    } catch (error) {
      // Error handling through UI feedback
    }
  };

  return (
    <div className="space-y-8">
      {!user && (
        <section className="relative min-h-[82vh] overflow-hidden">
          <img src={campusHero} alt="Graphic Era Hill University campus" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/55 to-black/75" />
          <div className="relative max-w-5xl mx-auto px-6 py-16 md:py-24 text-white text-center flex min-h-[82vh] items-center justify-center">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-4 py-2 backdrop-blur">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-sm font-extrabold text-white shadow">
                  CK
                </div>
                <div className="text-left leading-tight">
                  <p className="text-sm font-bold tracking-wide">CampusKart</p>
                  <p className="text-[11px] text-slate-100">Student Resale Marketplace</p>
                </div>
              </div>
              <h1 className="mt-5 text-4xl md:text-7xl font-extrabold leading-tight">
                Buy smarter.
                <br />
                Sell faster.
                <br />
                Inside your campus.
              </h1>
              <p className="mt-4 text-base md:text-xl text-slate-100 max-w-3xl mx-auto leading-relaxed">
                A trusted marketplace for college students to list pre-owned items, send buying requests,
                chat directly, and complete deals with confidence.
              </p>
              <div className="mt-7">
                <p className="text-sm md:text-base text-slate-200">
                  Continue with <span className="font-semibold text-white">Login</span> or <span className="font-semibold text-white">Signup</span> from top-right.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {!user ? null : (
        <>
          <section className="max-w-6xl mx-auto px-4">
            <div className="bg-white p-4 rounded-xl shadow">
              <h2 className="text-lg font-semibold mb-3">Marketplace Feed</h2>
              <div className="grid md:grid-cols-4 gap-3">
                <input className="border p-2 rounded" placeholder="Search title" onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
                <select
                  className="border p-2 rounded bg-white"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <option value="">All Categories</option>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <input className="border p-2 rounded" type="number" placeholder="Min Price" onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
                <div className="flex gap-2">
                  <input className="border p-2 rounded w-full" type="number" placeholder="Max Price" onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
                  <button className="bg-blue-600 text-white px-3 rounded" onClick={loadProducts}>Go</button>
                </div>
              </div>
            </div>
          </section>

          <div className="max-w-6xl mx-auto px-4 pb-8">
            <div className="bg-white rounded-xl shadow border border-slate-300 divide-y divide-slate-300">
              {products.length === 0 ? (
                <div className="p-6 text-slate-600">No products found for selected filters.</div>
              ) : (
                products.map((p) => (
                  <div key={p._id} className="grid grid-cols-[160px_1fr] md:grid-cols-[180px_1fr] min-h-[170px]">
                    <div className="border-r border-slate-300 p-3 space-y-2">
                      <img
                        src={p.images?.[0] ? getImageUrl(p.images[0]) : "https://via.placeholder.com/500x300"}
                        className="w-full h-[120px] object-cover rounded border"
                        alt={p.title}
                      />
                      {p.images?.length > 1 && (
                        <p className="text-[11px] text-slate-600">{p.images.length} images uploaded</p>
                      )}
                      <Link to={`/products/${p._id}`} className="inline-block text-sm text-blue-700 font-medium hover:underline">
                        View Product
                      </Link>
                      {p.seller?._id && (
                        <Link to={`/users/${p.seller._id}`} className="block text-sm text-slate-700 font-medium hover:text-blue-700 hover:underline">
                          View profile
                        </Link>
                      )}
                    </div>
                    <div className="p-4 flex flex-col justify-center">
                      {(() => {
                        const existingRequest = myRequestsByProductId[p._id];
                        const isOwnListing = user?.id === p.seller?._id;
                        const isPending = existingRequest?.status === "pending";
                        const isAccepted = existingRequest?.status === "accepted";
                        const isRejected = existingRequest?.status === "rejected";
                        const isCancelled = existingRequest?.status === "cancelled";
                        return (
                          <>
                      <h3 className="text-xl font-bold text-slate-900 leading-8">{p.title}</h3>
                      <p className="text-base text-slate-700 leading-7">
                        <span className="font-semibold text-slate-800">Description:</span> {p.description}
                      </p>
                      <p className="text-base text-slate-700 leading-7">
                        <span className="font-semibold text-slate-800">Price:</span> Rs {p.price}
                      </p>
                      <p className="text-base text-slate-700 leading-7">
                        <span className="font-semibold text-slate-800">Used Duration:</span> {p.usedDuration}
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        {isOwnListing ? (
                          <button className="bg-slate-400 text-white px-6 py-1.5 rounded-md font-semibold cursor-not-allowed" disabled>
                            Your Listing
                          </button>
                        ) : isPending ? (
                          <>
                            <button className="bg-emerald-600 text-white px-6 py-1.5 rounded-md font-semibold" disabled>
                              Requested
                            </button>
                            <button
                              className="bg-slate-200 text-slate-800 px-4 py-1.5 rounded-md font-semibold border border-slate-300 hover:bg-slate-300 transition-colors"
                              onClick={() => handleCancelRequest(p._id, existingRequest._id)}
                            >
                              Cancel Request
                            </button>
                          </>
                        ) : isAccepted ? (
                          <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 font-medium">
                            Accepted
                          </span>
                        ) : (
                          <button
                            className="bg-blue-600 text-white px-6 py-1.5 rounded-md font-semibold hover:bg-blue-700 transition-colors"
                            onClick={() => handleRequest(p._id)}
                          >
                            Request to Buy
                          </button>
                        )}
                        {isRejected && (
                          <span className="text-xs px-2 py-1 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                            Rejected
                          </span>
                        )}
                        {isCancelled && (
                          <span className="text-xs px-2 py-1 rounded-full bg-slate-200 text-slate-700 border border-slate-300">
                            Cancelled
                          </span>
                        )}
                      </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default HomePage;
