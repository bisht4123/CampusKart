import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteProduct, fetchProductById, markProductAvailable, markProductSold } from "../services/productService";
import { cancelBuyRequest, fetchMyRequests, sendBuyRequest } from "../services/requestService";
import { useAuth } from "../context/AuthContext";
import { getImageUrl } from "../utils/formatting";

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("");
  const [myRequest, setMyRequest] = useState(null);
  const [activeImage, setActiveImage] = useState(0);

  const load = async () => {
    const res = await fetchProductById(id);
    setData(res.data);
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    const loadMyRequest = async () => {
      if (!user) return;
      const { data: requestData } = await fetchMyRequests();
      const found = requestData.sent.find((r) => r.product?._id === id) || null;
      setMyRequest(found);
    };
    loadMyRequest();
  }, [id, user]);


  if (!data) return <p className="p-6">Loading...</p>;
  const { product, requests } = data;
  const isSeller = user?.id === product.seller?._id;
  const images = product.images?.length ? product.images : [null];
  const currentImage = images[Math.min(activeImage, images.length - 1)];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded shadow p-4">
        <img src={getImageUrl(currentImage)} className="w-full h-72 object-contain rounded border bg-slate-50" />
        {images.length > 1 && (
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-3">
            {images.map((img, index) => (
              <button
                key={`${img}-${index}`}
                className={`border rounded overflow-hidden ${index === activeImage ? "ring-2 ring-blue-500 border-blue-400" : "border-slate-200"}`}
                onClick={() => setActiveImage(index)}
              >
                <img src={getImageUrl(img)} className="w-full h-16 object-cover" />
              </button>
            ))}
          </div>
        )}
        <h1 className="text-2xl font-bold mt-3">{product.title}</h1>
        <p>{product.description}</p>
        <p className="font-semibold mt-2">Price: Rs {product.price}</p>
        <p>Category: {product.category} | Used: {product.usedDuration}</p>
        <p>
          Seller:{" "}
          <Link to={`/users/${product.seller?._id}`} className="text-blue-700 underline">
            {product.seller?.name}
          </Link>
        </p>
        <p>Status: {product.status}</p>

        {!isSeller && product.status === "available" && (
          <div className="mt-3 flex items-center gap-2">
            {!myRequest ? (
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded"
                onClick={async () => {
                  await sendBuyRequest(product._id);
                  const { data: requestData } = await fetchMyRequests();
                  const found = requestData.sent.find((r) => r.product?._id === id) || null;
                  setMyRequest(found);
                  setMessage("Request sent.");
                  load();
                }}
              >
                Request to Buy
              </button>
            ) : myRequest.status === "pending" ? (
              <>
                <span className="text-sm px-3 py-2 rounded bg-emerald-600 text-white font-medium">Requested</span>
                <button
                  className="text-sm px-3 py-2 rounded bg-slate-200 border border-slate-300 text-slate-800"
                  onClick={async () => {
                    await cancelBuyRequest(myRequest._id);
                    setMyRequest(null);
                    setMessage("Request canceled.");
                    load();
                  }}
                >
                  Cancel Request
                </button>
              </>
            ) : myRequest.status === "accepted" ? (
              <span className="text-sm px-3 py-2 rounded bg-emerald-100 border border-emerald-200 text-emerald-700 font-medium">
                Accepted
              </span>
            ) : myRequest.status === "cancelled" ? (
              <span className="text-sm px-3 py-2 rounded bg-slate-200 border border-slate-300 text-slate-700 font-medium">
                Cancelled
              </span>
            ) : (
              <span className="text-sm px-3 py-2 rounded bg-rose-100 border border-rose-200 text-rose-700 font-medium">
                Rejected
              </span>
            )}
          </div>
        )}

        {isSeller && (
          <div className="mt-3 flex flex-wrap gap-2">
            {product.status !== "sold" ? (
              <button className="bg-green-600 text-white px-4 py-2 rounded" onClick={async () => {
                await markProductSold(product._id);
                setMessage("Marked as sold.");
                load();
              }}>Mark Sold</button>
            ) : (
              <button className="bg-amber-500 text-white px-4 py-2 rounded" onClick={async () => {
                await markProductAvailable(product._id);
                setMessage("Marked as available again.");
                load();
              }}>Undo Sold</button>
            )}
            <button
              className="bg-red-600 text-white px-4 py-2 rounded"
              onClick={async () => {
                const isConfirmed = window.confirm("Delete this product permanently?");
                if (!isConfirmed) return;
                await deleteProduct(product._id);
                navigate("/");
              }}
            >
              Delete Product
            </button>
          </div>
        )}
        {message && <p className="mt-2 text-sm text-green-600">{message}</p>}
      </div>

      {isSeller && (
        <div className="bg-white rounded shadow p-4 mt-4">
          <h2 className="font-semibold mb-2">Requests (FCFS)</h2>
          {requests.map((r) => (
            <div key={r._id} className="border p-2 rounded mb-2 text-sm">
              <p>{r.buyer?.name} - {r.status}</p>
              <p>{new Date(r.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductDetailsPage;
