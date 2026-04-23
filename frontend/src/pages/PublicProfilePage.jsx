import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchPublicProfile } from "../services/userService";
import { getImageUrl } from "../utils/formatting";

const PublicProfilePage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setError("");
        const res = await fetchPublicProfile(id);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load profile");
      }
    })();
  }, [id]);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!data) return <p className="p-6">Loading profile...</p>;

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <div className="bg-white rounded shadow p-5">
        <h1 className="text-2xl font-bold mb-4">{data.user.name}'s Profile</h1>
        <div className="flex flex-col sm:flex-row items-start gap-4">
          <img
            src={getImageUrl(data.user.profilePicture) || "https://via.placeholder.com/120"}
            alt={data.user.name}
            className="h-24 w-24 rounded-full object-cover border"
          />
          <div className="space-y-1 text-slate-700">
            <p><span className="font-semibold">Student ID:</span> {data.user.studentId}</p>
            <p><span className="font-semibold">Course:</span> {data.user.course}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded shadow p-5">
        <h2 className="text-lg font-semibold mb-3">Current Items for Sale</h2>
        {data.currentListings.length === 0 ? (
          <p className="text-slate-500 text-sm">No active listings currently.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.currentListings.map((item) => (
              <Link key={item._id} to={`/products/${item._id}`} className="border rounded-lg overflow-hidden hover:shadow">
                <img
                  src={getImageUrl(item.images?.[0]) || "https://via.placeholder.com/400x220"}
                  alt={item.title}
                  className="h-36 w-full object-cover"
                />
                <div className="p-3">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-blue-700 font-bold">Rs {item.price}</p>
                  <p className="text-xs text-slate-500">{item.category}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicProfilePage;
