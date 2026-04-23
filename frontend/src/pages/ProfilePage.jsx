import { useEffect, useState } from "react";
import { fetchProfile, updateProfile, deleteProfile } from "../services/userService";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getImageUrl, getInitials, getStatusClass } from "../utils/formatting";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user: authUser, updateUser, logout } = useAuth();
  const [data, setData] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    studentId: "",
    course: "",
    profilePicture: null,
    currentPassword: ""
  });
  const [deletePassword, setDeletePassword] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadProfile = async () => {
    const { data } = await fetchProfile();
    setData(data);
    setEditForm({
      name: data.user.name || "",
      studentId: data.user.studentId || "",
      course: data.user.course || "",
      profilePicture: null,
      currentPassword: ""
    });
  };

  useEffect(() => {
    (async () => {
      await loadProfile();
    })();
  }, []);

  if (!data) return <p className="p-6">Loading profile...</p>;

  const initials = getInitials(data.user.name);

  const handleOpenEdit = () => {
    setActionError("");
    setActionMessage("");
    setEditForm({
      name: data.user.name || "",
      studentId: data.user.studentId || "",
      course: data.user.course || "",
      profilePicture: null,
      currentPassword: ""
    });
    setShowEditModal(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setActionError("");
      const fd = new FormData();
      fd.append("name", editForm.name);
      fd.append("studentId", editForm.studentId);
      fd.append("course", editForm.course);
      fd.append("currentPassword", editForm.currentPassword);
      if (editForm.profilePicture) {
        fd.append("profilePicture", editForm.profilePicture);
      }
      const { data: updated } = await updateProfile(fd);
      const mergedUser = {
        ...(authUser || {}),
        id: updated.user.id || authUser?.id,
        name: updated.user.name,
        email: updated.user.email,
        studentId: updated.user.studentId,
        course: updated.user.course,
        profilePicture: updated.user.profilePicture
      };
      updateUser(mergedUser);
      await loadProfile();
      setActionMessage("Profile updated successfully.");
      setShowEditModal(false);
    } catch (error) {
      setActionError(error.response?.data?.message || "Could not update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProfile = async () => {
    try {
      setActionError("");
      if (!deletePassword) {
        setActionError("Password is required to delete profile");
        return;
      }
      await deleteProfile({ currentPassword: deletePassword, confirmDeletion: false });
      const isConfirmed = window.confirm("Are you sure you want to delete your account?");
      if (!isConfirmed) return;
      await deleteProfile({ currentPassword: deletePassword, confirmDeletion: true });
      setShowDeleteConfirm(false);
      setDeletePassword("");
      logout();
      navigate("/signup");
    } catch (error) {
      setActionError(error.response?.data?.message || "Could not delete profile");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-5">
      <section className="bg-white rounded-2xl shadow border border-slate-200 p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {data.user.profilePicture ? (
              <img
                src={getImageUrl(data.user.profilePicture)}
                alt={data.user.name}
                className="h-24 w-24 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="h-24 w-24 rounded-full bg-blue-100 text-blue-700 font-bold text-2xl flex items-center justify-center border border-blue-200">
                {initials || "U"}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
              <p className="text-lg font-semibold text-slate-800 mt-1">{data.user.name}</p>
              <p className="text-sm text-slate-600">{data.user.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-center">
              <p className="text-xs text-slate-500">Listings</p>
              <p className="text-xl font-bold text-slate-900">{data.myListings.length}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-center">
              <p className="text-xs text-slate-500">Sold</p>
              <p className="text-xl font-bold text-slate-900">{data.soldItems.length}</p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
            onClick={handleOpenEdit}
          >
            Edit Profile
          </button>
          <button
            className="bg-rose-50 text-rose-700 border border-rose-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-100"
            onClick={() => {
              setActionError("");
              setDeletePassword("");
              setShowDeleteConfirm(true);
            }}
          >
            Delete Profile
          </button>
        </div>
        {actionMessage && <p className="mt-3 text-sm text-emerald-700">{actionMessage}</p>}
        {actionError && <p className="mt-3 text-sm text-rose-700">{actionError}</p>}
        <div className="mt-4 grid sm:grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <p className="text-xs text-slate-500">Student ID</p>
            <p className="text-sm font-semibold text-slate-800">{data.user.studentId}</p>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <p className="text-xs text-slate-500">Course</p>
            <p className="text-sm font-semibold text-slate-800">{data.user.course}</p>
          </div>
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl shadow border border-slate-200">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">My Listings</h2>
            <p className="text-xs text-slate-500">Products listed by you</p>
          </div>
          <div className="max-h-[340px] overflow-y-auto">
            {data.myListings.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">No listings yet.</p>
            ) : (
              data.myListings.map((p) => (
                <Link key={p._id} to={`/products/${p._id}`} className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 hover:bg-slate-50">
                  <span className="text-sm font-medium text-slate-800 truncate">{p.title}</span>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize shrink-0 ${getStatusClass(p.status)}`}>
                    {p.status}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow border border-slate-200">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">Sold Items</h2>
            <p className="text-xs text-slate-500">Completed transactions</p>
          </div>
          <div className="max-h-[340px] overflow-y-auto">
            {data.soldItems.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">No sold items yet.</p>
            ) : (
              data.soldItems.map((s) => (
                <div key={s._id} className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-medium text-slate-800 truncate">{s.title}</p>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusClass("sold")}`}>sold</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl shadow border border-slate-200">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">Requests I Sent</h2>
            <p className="text-xs text-slate-500">Your outgoing requests</p>
          </div>
          <div className="max-h-[320px] overflow-y-auto">
            {data.sentRequests.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">No sent requests yet.</p>
            ) : (
              data.sentRequests.map((r) => (
                <div key={r._id} className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100">
                  <p className="text-sm text-slate-800 truncate">{r.product?.title || "Product"}</p>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize shrink-0 ${getStatusClass(r.status)}`}>
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow border border-slate-200">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">Requests I Received</h2>
            <p className="text-xs text-slate-500">Incoming requests on your listings</p>
          </div>
          <div className="max-h-[320px] overflow-y-auto">
            {data.receivedRequests.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">No received requests yet.</p>
            ) : (
              data.receivedRequests.map((r) => (
                <div key={r._id} className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100">
                  <p className="text-sm text-slate-800 truncate">{r.product?.title || "Product"}</p>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize shrink-0 ${getStatusClass(r.status)}`}>
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl shadow-lg border border-slate-200 p-5">
            <h3 className="text-lg font-semibold text-slate-900">Edit Profile</h3>
            <form className="mt-4 space-y-3" onSubmit={handleSaveProfile}>
              <input
                className="w-full border border-slate-300 p-2 rounded"
                placeholder="Name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                required
              />
              <input
                className="w-full border border-slate-300 p-2 rounded"
                placeholder="Student ID"
                value={editForm.studentId}
                onChange={(e) => setEditForm({ ...editForm, studentId: e.target.value })}
                required
              />
              <input
                className="w-full border border-slate-300 p-2 rounded"
                placeholder="Course"
                value={editForm.course}
                onChange={(e) => setEditForm({ ...editForm, course: e.target.value })}
                required
              />
              <input
                className="w-full border border-slate-300 p-2 rounded"
                type="file"
                accept="image/*"
                onChange={(e) => setEditForm({ ...editForm, profilePicture: e.target.files?.[0] || null })}
              />
              <input
                className="w-full border border-slate-300 p-2 rounded"
                type="password"
                placeholder="Enter password to confirm changes"
                value={editForm.currentPassword}
                onChange={(e) => setEditForm({ ...editForm, currentPassword: e.target.value })}
                required
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  className="px-4 py-2 rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl shadow-lg border border-slate-200 p-5">
            <h3 className="text-lg font-semibold text-slate-900">Delete Profile?</h3>
            <p className="mt-2 text-sm text-slate-600">
              This action is permanent. Your listings, requests, and chats will be removed.
            </p>
            <input
              className="mt-3 w-full border border-slate-300 p-2 rounded"
              type="password"
              placeholder="Enter password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="px-4 py-2 rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-rose-600 text-white hover:bg-rose-700"
                onClick={handleDeleteProfile}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
